/** 从 chat.completions 的 message.content 中解析首张图片 URL（markdown / 纯链接 / image_url 部件） */
export function extractFirstImageUrlFromMessageContent(content: unknown): {
  url: string | null;
  hint?: string;
} {
  if (content == null || content === "") {
    return { url: null, hint: "empty" };
  }
  if (typeof content === "string") {
    const md = content.match(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/);
    if (md?.[1]) return { url: md[1].trim() };
    const bare = content.match(/https?:\/\/[^\s\)\"\'<>]+/);
    if (bare?.[0]) {
      return { url: bare[0].replace(/[.,;:!?]+$/, "").trim() };
    }
    return { url: null, hint: content.slice(0, 280) };
  }
  if (Array.isArray(content)) {
    for (const part of content) {
      if (!part || typeof part !== "object") continue;
      const p = part as { type?: string; image_url?: { url?: string } };
      if (p.type === "image_url" && typeof p.image_url?.url === "string") {
        return { url: p.image_url.url };
      }
    }
    return { url: null, hint: JSON.stringify(content).slice(0, 280) };
  }
  return { url: null, hint: String(content).slice(0, 120) };
}
