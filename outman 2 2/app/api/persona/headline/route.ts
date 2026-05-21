import { NextResponse } from "next/server";
import { samplePersona } from "@/lib/data";
import { buildStep1PersonaContext } from "@/lib/persona-step1-context";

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

function mergeHeadline(
  raw: unknown,
  fallback: { name: string; positioning: string }
): { name: string; positioning: string } {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const name =
    typeof o.name === "string" && o.name.trim()
      ? o.name.trim().replace(/[""「」]/g, "").slice(0, 36)
      : fallback.name;
  const positioning =
    typeof o.positioning === "string" && o.positioning.trim()
      ? o.positioning.trim().slice(0, 160)
      : fallback.positioning;
  return { name, positioning };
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

  let step1: Record<string, unknown> | undefined;
  let variant = "initial";
  try {
    const body = (await req.json()) as {
      step1?: Record<string, unknown>;
      variant?: string;
    };
    if (body?.step1 && typeof body.step1 === "object") step1 = body.step1;
    if (body?.variant === "swap") variant = "swap";
  } catch {
    /* ignore */
  }

  const contextBlock = buildStep1PersonaContext(step1);

  const swapHint =
    variant === "swap"
      ? "\n\n（用户点击了「换一个」：在仍贴合主品类气质的前提下，换一套**更日常、更不像广告**的名称与签名，措辞与上一版明显不同。）"
      : "";

  const userBlock = `你是擅长「生活化社交账号」的文案助手：人设名和签名要像真实用户在写简介——有爱好、有语气、偶尔提到自己会研究什么，**不要**写成广告、招聘或卖场话术。

下面是从用户第 1 步收集的画像与**品类气质**（主品类为最高优先级；仅作写作背景，**不要**在输出里复述店名、业态词）：

${contextBlock}
${swapHint}

请**只**输出一个 JSON 对象（不要 markdown 代码块，不要其它说明），格式严格为：
{"name":"……","positioning":"……"}

字段要求：
1) name：**纯中文、纯英文或中英混排**均可（如「Mia 阿敏」「成分党 Luna」「skincare_mia」）；像昵称/网名，2–18 个字位（总长度不超过 32 个字符）；不要书名号；不要前缀「我是」；**禁止**出现或谐音替代：导购、店员、销售、奥特莱斯、奥莱、专柜、内购、折扣村、卖场、扫码、私信下单等。
2) positioning：个性签名，**中文、英文或中英混排**均可；可用「·」、空格、逗号或 / 串联场景与态度；像 Instagram / 小红书英文混排 bio；总长度不超过 140 个字符；**禁止**同上硬广词，不要写价格、促销、限时、加我。

若主品类为美妆：可穿插 ingredient / routine 等轻量英文词；奢品：可点缀 aesthetic / edit 等；服饰：outfit / commute 等；家居：cozy / home 等；综合：保持自然不堆砌。`;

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
      max_tokens: 480,
      temperature: 0.82,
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
    const headline = mergeHeadline(parsed, {
      name: samplePersona.name,
      positioning: samplePersona.positioning,
    });
    return NextResponse.json(headline);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "解析失败";
    return NextResponse.json(
      { error: "解析模型 JSON 失败", detail: msg, snippet: text.slice(0, 600) },
      { status: 502 }
    );
  }
}
