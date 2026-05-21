/** 小红书笔记封面图 —— 发给图像模型的英文主 prompt（合规 + 商品/文案气质） */

export function buildXiaohongshuCoverImagePrompt(input: {
  productName: string;
  title: string;
  body: string;
  extra?: string;
}): string {
  const compliance = [
    "Global compliance: No QR codes, phone numbers, messaging handles, URLs, or watermark text in the image.",
    "No celebrity likeness; no readable exaggerated medical claims as text.",
    "Do not render the full post as legible text in the image; at most minimal neutral props.",
  ].join(" ");

  const bodyShort = input.body.replace(/\s+/g, " ").trim().slice(0, 650);

  const main = [
    "Generate ONE high-quality cover image for a Chinese Xiaohongshu (Little Red Book) skincare / lifestyle note.",
    "Visual style: bright, clean, premium beauty flatlay or soft bathroom vanity natural daylight; calm pastel accents; highly detailed commercial photography.",
    `The scene should clearly relate to this product theme: ${input.productName} (serum bottle, droplet motif, or gentle skincare props—avoid fake unreadable brand logos).`,
    "Composition: vertical portrait framing suitable for a 3:4 note cover (taller than wide), elegant negative space, not cluttered.",
    "Mood: trustworthy, friendly ingredient-lover vibe—not clinical hospital lighting.",
    `Note headline for creative direction only (do not render verbatim as large text): ${input.title.trim().slice(0, 160)}`,
    `Note body context for mood only (do not render verbatim): ${bodyShort}`,
  ].join("\n\n");

  const parts = [compliance, main];
  const ex = input.extra?.trim();
  if (ex) parts.push("Additional art direction from user: " + ex.slice(0, 500));
  return parts.join("\n\n");
}
