/**
 * 头像三方向：接口 type、英文生图 prompt、中文说明（产品/运营侧）。
 * 合规：三方向均禁止虚拟可辨真人正脸（英文 prompt 内已写清）。
 */

export type AvatarPreviewPreset = "photo" | "abstract" | "scene";

/** 图像接口 / 业务侧 type 参数 */
export type AvatarApiType = "portrait_side" | "abstract_art" | "nature_scene";

export const PRESET_TO_API_TYPE: Record<AvatarPreviewPreset, AvatarApiType> = {
  photo: "portrait_side",
  abstract: "abstract_art",
  scene: "nature_scene",
};

export const API_TYPE_TO_PRESET: Record<AvatarApiType, AvatarPreviewPreset> = {
  portrait_side: "photo",
  abstract_art: "abstract",
  nature_scene: "scene",
};

const GLOBAL_COMPLIANCE_EN = [
  "Global compliance (must follow):",
  "Do not generate an identifiable synthetic frontal human face or any celebrity likeness.",
  "No QR codes, phone numbers, messaging handles, URLs, or watermark text in the image.",
].join(" ");

/** 方向一：真人（侧脸）— 中文说明（文档/产品） */
export const AVATAR_ZH_NOTE_PORTRAIT =
  "展示人物侧脸轮廓，光线柔和自然，突出颈部、下颌线和发型细节，背景虚化，具有高级感，不正面暴露五官，保护用户隐私。";

/** 方向一 — 英文生图基础 prompt */
const EN_PORTRAIT_SIDE = [
  "side profile portrait of a person, natural soft lighting, shallow depth of field,",
  "elegant neck and jaw silhouette, hair detail visible, warm skin tones,",
  "bokeh background, no full frontal face, lifestyle photography style,",
  "high resolution, 85mm lens effect, golden hour or studio lighting",
].join(" ");

/** 方向二：抽象（艺术画） */
export const AVATAR_ZH_NOTE_ABSTRACT =
  "以水彩、油画、插画、几何艺术等风格呈现，强调艺术感和个性表达，不追求写实，色彩丰富鲜明，适合喜欢个性化头像的用户，完全规避生成真实人脸。";

const EN_ABSTRACT_ART = [
  "abstract artistic portrait, watercolor painting style or oil painting aesthetic,",
  "loose brushstrokes, impressionist color palette, vivid and expressive tones,",
  "artistic interpretation of human form, no realistic face,",
  "could be ink wash painting / flat illustration / geometric art / surrealist composition,",
  "gallery-worthy aesthetic, creative and unique",
].join(" ");

/** 方向三：场景（自然风景） */
export const AVATAR_ZH_NOTE_NATURE =
  "以壮阔的自然风景为主角，包含大海日落、辽阔草原、晨雾山川、阳光森林、沙漠金沙等场景，画面震撼大气，无需人物出现，适合喜欢自然风光的用户作为个人头像背景或头像主体。";

const EN_NATURE_SCENE = [
  "breathtaking natural landscape, choose from:",
  "vast ocean at sunset with golden reflections on water /",
  "endless green grassland with wildflowers under blue sky /",
  "misty mountain range at dawn with layered peaks /",
  "dense forest with rays of sunlight filtering through trees /",
  "desert dunes at golden hour with dramatic shadows,",
  "cinematic wide-angle composition, high dynamic range,",
  "no people, peaceful and immersive atmosphere,",
  "national geographic photography style, ultra detailed",
].join(" ");

const EN_BY_PRESET: Record<AvatarPreviewPreset, string> = {
  photo: EN_PORTRAIT_SIDE,
  abstract: EN_ABSTRACT_ART,
  scene: EN_NATURE_SCENE,
};

function accountMoodLineEn(ctx: { name?: string; positioning?: string }): string | null {
  const line = [ctx.name?.trim(), ctx.positioning?.trim()].filter(Boolean).join(" · ");
  return line
    ? `Account mood context only (do not render as text in the image): ${line}`
    : null;
}

/**
 * 传给图像模型的完整 user 文本：合规 + 该方向英文基础 prompt + 用户追加 + 人设气质（英文一句）
 */
export function buildAvatarImagePrompt(
  preset: AvatarPreviewPreset,
  ctx: { name?: string; positioning?: string },
  userExtra?: string | null
): string {
  const base = EN_BY_PRESET[preset];
  const parts = [GLOBAL_COMPLIANCE_EN, base];
  const extra = typeof userExtra === "string" ? userExtra.trim() : "";
  if (extra) {
    parts.push("Additional user instructions (apply if compatible with compliance above):");
    parts.push(extra.slice(0, 800));
  }
  const mood = accountMoodLineEn(ctx);
  if (mood) parts.push(mood);
  return parts.join("\n\n");
}
