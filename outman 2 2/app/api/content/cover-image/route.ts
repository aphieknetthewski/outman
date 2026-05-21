import { NextResponse } from "next/server";
import OpenAI from "openai";
import { buildXiaohongshuCoverImagePrompt } from "@/lib/content-cover-prompt";
import { extractFirstImageUrlFromMessageContent } from "@/lib/extract-openai-image-url";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const apiKey = process.env.AIHUBMIX_API_KEY?.trim();
  const baseURL = (process.env.AIHUBMIX_BASE_URL || "https://aihubmix.com/v1").replace(/\/$/, "");
  const model = process.env.AIHUBMIX_IMAGE_MODEL?.trim() || "web-gpt-image-2-vip";

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "服务端未配置 AIHUBMIX_API_KEY。请在项目根目录 .env.local 中配置后重启 npm run dev。",
      },
      { status: 500 }
    );
  }

  let platform = "xiaohongshu";
  let productName = "";
  let title = "";
  let body = "";
  let extra: string | undefined;
  try {
    const b = (await req.json()) as {
      platform?: unknown;
      productName?: unknown;
      title?: unknown;
      body?: unknown;
      extra?: unknown;
    };
    if (typeof b.platform === "string" && b.platform.trim()) platform = b.platform.trim();
    if (typeof b.productName === "string") productName = b.productName.trim();
    if (typeof b.title === "string") title = b.title.trim();
    if (typeof b.body === "string") body = b.body.trim();
    if (typeof b.extra === "string") extra = b.extra;
  } catch {
    return NextResponse.json({ error: "请求体须为 JSON" }, { status: 400 });
  }

  if (platform !== "xiaohongshu") {
    return NextResponse.json(
      { error: "当前仅支持 platform: xiaohongshu" },
      { status: 400 }
    );
  }

  if (!productName || !title) {
    return NextResponse.json(
      { error: "缺少 productName 或 title" },
      { status: 400 }
    );
  }

  const userPrompt = buildXiaohongshuCoverImagePrompt({
    productName,
    title,
    body: body || "",
    extra,
  });

  const client = new OpenAI({ apiKey, baseURL });

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: userPrompt }],
    });
    const raw = completion.choices[0]?.message?.content;
    const { url, hint } = extractFirstImageUrlFromMessageContent(raw);
    if (!url) {
      return NextResponse.json(
        { error: "未解析到图片 URL", hint: hint ?? undefined },
        { status: 502 }
      );
    }
    return NextResponse.json({ url, platform });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "上游请求失败";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
