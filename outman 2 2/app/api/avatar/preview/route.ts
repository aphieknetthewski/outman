import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  API_TYPE_TO_PRESET,
  PRESET_TO_API_TYPE,
  buildAvatarImagePrompt,
  type AvatarApiType,
  type AvatarPreviewPreset,
} from "@/lib/avatar-preview-prompts";

import { extractFirstImageUrlFromMessageContent } from "@/lib/extract-openai-image-url";

export const dynamic = "force-dynamic";

const ALL_PRESETS: AvatarPreviewPreset[] = ["photo", "abstract", "scene"];

function isAvatarApiType(v: unknown): v is AvatarApiType {
  return v === "portrait_side" || v === "abstract_art" || v === "nature_scene";
}

export async function POST(req: Request) {
  const apiKey = process.env.AIHUBMIX_API_KEY?.trim();
  const baseURL = (process.env.AIHUBMIX_BASE_URL || "https://aihubmix.com/v1").replace(/\/$/, "");
  const model = process.env.AIHUBMIX_IMAGE_MODEL?.trim() || "web-gpt-image-2-vip";

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "服务端读不到 AIHUBMIX_API_KEY。请把密钥写在项目根目录的 .env.local（不是 .env.example），变量名须为 AIHUBMIX_API_KEY，保存后重启 npm run dev。",
      },
      { status: 500 }
    );
  }

  let ctx: { name?: string; positioning?: string } = {};
  let extra: string | undefined;
  let only: AvatarApiType | undefined;
  try {
    const body = (await req.json()) as {
      name?: unknown;
      positioning?: unknown;
      extra?: unknown;
      only?: unknown;
    };
    if (typeof body.name === "string") ctx.name = body.name;
    if (typeof body.positioning === "string") ctx.positioning = body.positioning;
    if (typeof body.extra === "string") extra = body.extra;
    if (body.only != null && body.only !== "") {
      if (!isAvatarApiType(body.only)) {
        return NextResponse.json(
          { error: "only 须为 portrait_side | abstract_art | nature_scene 之一" },
          { status: 400 }
        );
      }
      only = body.only;
    }
  } catch {
    /* 空 body */
  }

  const presetsToRun: AvatarPreviewPreset[] = only
    ? [API_TYPE_TO_PRESET[only]]
    : ALL_PRESETS;

  const client = new OpenAI({ apiKey, baseURL });

  const settled = await Promise.all(
    presetsToRun.map(async (preset) => {
      const type = PRESET_TO_API_TYPE[preset];
      const prompt = buildAvatarImagePrompt(preset, ctx, extra);
      try {
        const completion = await client.chat.completions.create({
          model,
          messages: [{ role: "user", content: prompt }],
        });
        const raw = completion.choices[0]?.message?.content;
        const { url, hint } = extractFirstImageUrlFromMessageContent(raw);
        return { preset, type, url, hint: url ? undefined : hint };
      } catch (e) {
        const msg = e instanceof Error ? e.message : "请求失败";
        return { preset, type, url: null as string | null, error: msg };
      }
    })
  );

  const images: Partial<Record<AvatarPreviewPreset, string | null>> = {};
  const errors: Partial<Record<AvatarPreviewPreset, string>> = {};
  const byType: Partial<Record<AvatarApiType, string | null>> = {};

  for (const row of settled) {
    images[row.preset] = row.url;
    byType[row.type] = row.url;
    if (!row.url) {
      const detail = "error" in row && row.error ? row.error : row.hint || "未解析到图片 URL";
      errors[row.preset] = detail;
    }
  }

  const ok = settled.filter((r) => r.url).length;
  if (ok === 0) {
    return NextResponse.json(
      {
        error: only ? "该方向未成功生成或解析" : "三张参考图均未成功生成或解析",
        images,
        byType,
        errors,
        typeMap: PRESET_TO_API_TYPE,
        only: only ?? null,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    images,
    byType,
    typeMap: PRESET_TO_API_TYPE,
    only: only ?? null,
    ...(Object.keys(errors).length ? { errors } : {}),
  });
}
