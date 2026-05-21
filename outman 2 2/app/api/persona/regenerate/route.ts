import { NextResponse } from "next/server";
import { mergePersonaFromApi } from "@/lib/persona-merge";

export const dynamic = "force-dynamic";

const ANTHROPIC_VERSION = "2023-06-01";

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  const inner = fence ? fence[1].trim() : trimmed;
  const start = inner.indexOf("{");
  const end = inner.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("响应中未找到 JSON");
  return JSON.parse(inner.slice(start, end + 1)) as unknown;
}

export async function POST(req: Request) {
  const base = process.env.ANTHROPIC_BASE_URL?.replace(/\/$/, "");
  const token = process.env.ANTHROPIC_AUTH_TOKEN;
  const model =
    process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-20241022";

  if (!base || !token) {
    return NextResponse.json(
      { error: "服务端未配置 ANTHROPIC_BASE_URL 或 ANTHROPIC_AUTH_TOKEN" },
      { status: 500 }
    );
  }

  let step1Context: Record<string, unknown> = {};
  try {
    const body = (await req.json()) as { step1?: Record<string, unknown> };
    if (body?.step1 && typeof body.step1 === "object") step1Context = body.step1;
  } catch {
    /* 忽略无效 body */
  }

  const userBlock = `用户在第 1 步提交的选项（JSON，可能为空对象）：
${JSON.stringify(step1Context, null, 2)}

请基于以上信息，生成一版**生活化、像真实兴趣博主**的人设方案（背景可理解为「会挑好价、爱分享」的账号，但**全文禁止**卖场/硬广腔）。
只输出一个 JSON 对象，不要 markdown 代码块，不要任何前缀或后缀说明。

风格硬约束（所有字符串字段均需遵守）：
- 不要出现或谐音替代：导购、店员、销售、奥特莱斯、奥莱、专柜、内购、员工价、卖场、扫码、私信我下单、限时秒杀等。
- name、positioning、dimensions 的 value、nicknames.text、bios.text 都要口语自然，像朋友写简介；**允许纯中文、纯英文或中英混排**，英文单词小写或首字母大写均可，不要全大写标语。

JSON 结构（键名必须一致）：
{
  "code": "字符串，格式类似 AB-CD-EF，仅大写字母与数字，连字符两段或三段，总长不超过 14 字符",
  "name": "人设展示名：纯中文、纯英文或中英混排，2-18 个字位，生活化昵称感",
  "positioning": "一句话定位：中文、英文或中英混排，可有轻量英文词，不要促销信息，总长建议不超过 120 个字符",
  "dimensions": [
    { "label": "内容方向", "value": "…", "iconKey": "content" },
    { "label": "视觉风格", "value": "…", "iconKey": "visual" },
    { "label": "话术语气", "value": "…", "iconKey": "tone" },
    { "label": "更新频率", "value": "…", "iconKey": "schedule" }
  ],
  "platformWeight": [
    { "name": "小红书", "weight": 数字 },
    { "name": "抖音", "weight": 数字 },
    { "name": "视频号", "weight": 数字 },
    { "name": "微信", "weight": 数字 }
  ],
  "nicknames": [
    { "text": "昵称文案", "reason": "推荐理由，20 字内" },
    { "text": "…", "reason": "…" },
    { "text": "…", "reason": "…" }
  ],
  "bios": [
    { "text": "简介，生活化两三句内说完：爱好+常发什么+语气，不出现任何店名/导购/促销词", "reason": "推荐理由，20 字内" },
    { "text": "…", "reason": "…" },
    { "text": "…", "reason": "…" }
  ]
}

要求：platformWeight 四项 weight 之和必须等于 100；dimensions 必须恰好 4 条且 iconKey 与示例一致；nicknames 与 bios 各恰好 3 条；nicknames.text 允许中英混排；禁止硬广词。`;

  const url = `${base}/v1/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "anthropic-version": ANTHROPIC_VERSION,
      "x-api-key": token,
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      temperature: 0.85,
      messages: [{ role: "user", content: userBlock }],
    }),
  });

  const rawText = await res.text();
  if (!res.ok) {
    return NextResponse.json(
      { error: "上游接口错误", detail: rawText.slice(0, 500), status: res.status },
      { status: 502 }
    );
  }

  let data: { content?: Array<{ type?: string; text?: string }> };
  try {
    data = JSON.parse(rawText) as typeof data;
  } catch {
    return NextResponse.json({ error: "上游返回非 JSON" }, { status: 502 });
  }

  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  if (!text) {
    return NextResponse.json({ error: "模型未返回文本内容" }, { status: 502 });
  }

  try {
    const parsed = extractJsonObject(text);
    const persona = mergePersonaFromApi(parsed);
    return NextResponse.json({ persona });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "解析失败";
    return NextResponse.json(
      { error: "解析模型 JSON 失败", detail: msg, snippet: text.slice(0, 800) },
      { status: 502 }
    );
  }
}
