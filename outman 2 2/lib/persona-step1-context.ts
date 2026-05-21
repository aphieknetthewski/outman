import { audiences, categories, priceRanges } from "@/lib/data";

/** 将第 1 步选项整理为模型可读、强调「主品类 → 人设方向」的说明 */
export function buildStep1PersonaContext(step1: Record<string, unknown> | undefined): string {
  if (!step1 || typeof step1 !== "object") {
    return "（用户未提交第 1 步表单，主品类未指定。请按「生活化兴趣账号」写人设名与签名，像朋友安利好物，不要硬广腔。）";
  }

  const primaryId = typeof step1.primary === "string" ? step1.primary : "";
  const primary = categories.find((c) => c.id === primaryId);
  const secondaryId = typeof step1.secondary === "string" ? step1.secondary : "";
  const secondary = secondaryId ? categories.find((c) => c.id === secondaryId) : null;
  const priceId = typeof step1.priceRange === "string" ? step1.priceRange : "";
  const price = priceRanges.find((p) => p.id === priceId);
  const audienceId = typeof step1.audience === "string" ? step1.audience : "";
  const audience = audiences.find((a) => a.id === audienceId);
  const gender = typeof step1.gender === "string" ? step1.gender : "";
  const ageGroup = typeof step1.ageGroup === "string" ? step1.ageGroup : "";
  const city = typeof step1.city === "string" ? step1.city : "";

  const lines: string[] = [];

  if (primary) {
    lines.push(
      `【主品类】${primary.name} — ${primary.desc}（人设名与签名要贴合该品类的日常表达与内容气质；**不要**写成广告或卖场话术。）`
    );
  } else {
    lines.push("【主品类】未选择，请用偏综合的好物/生活方式分享方向生成。");
  }

  if (secondary) {
    lines.push(`【副品类（加权参考）】${secondary.name} — ${secondary.desc}`);
  }
  if (price) {
    lines.push(`【目标客单价】${price.label} — ${price.desc}`);
  }
  if (audience) {
    lines.push(`【目标人群】${audience.label} — ${audience.desc}`);
  }
  if (gender) {
    lines.push(`【你的性别】${gender === "female" ? "女" : gender === "male" ? "男" : gender}`);
  }
  if (ageGroup) {
    lines.push(`【你的年龄段】${ageGroup}`);
  }
  if (city) {
    lines.push(`【所在城市】${city}`);
  }

  return lines.join("\n");
}
