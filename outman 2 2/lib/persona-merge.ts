import { samplePersona } from "@/lib/data";

export type PersonaDimension = {
  label: string;
  value: string;
  iconKey: "content" | "visual" | "tone" | "schedule";
};

export type PersonaNickname = { text: string; reason: string };
export type PersonaBio = { text: string; reason: string };
export type PersonaPlatformWeight = { name: string; weight: number };

export type PersonaPayload = {
  code: string;
  name: string;
  positioning: string;
  dimensions: PersonaDimension[];
  platformWeight: PersonaPlatformWeight[];
  nicknames: PersonaNickname[];
  bios: PersonaBio[];
};

const DIM_TEMPLATE = samplePersona.dimensions as PersonaDimension[];

function randomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${seg(2)}-${seg(2)}-${seg(2)}`;
}

function fixPlatformSum(rows: PersonaPlatformWeight[]): PersonaPlatformWeight[] {
  const weights = rows.map((r) => Math.max(1, Math.round(r.weight)));
  let sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return samplePersona.platformWeight.map((p) => ({ ...p }));
  const scaled = weights.map((w) => Math.max(1, Math.round((w / sum) * 100)));
  sum = scaled.reduce((a, b) => a + b, 0);
  let diff = 100 - sum;
  let guard = 0;
  while (diff !== 0 && guard < 40) {
    const i = guard % scaled.length;
    if (diff > 0) {
      scaled[i] += 1;
      diff -= 1;
    } else if (scaled[i] > 1) {
      scaled[i] -= 1;
      diff += 1;
    }
    guard++;
  }
  return rows.map((r, i) => ({ name: r.name, weight: scaled[i] ?? r.weight }));
}

/** 将模型返回的 JSON 规整为页面可用结构，缺项用本地模板补齐 */
export function mergePersonaFromApi(raw: unknown): PersonaPayload {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const name =
    typeof o.name === "string" && o.name.trim()
      ? o.name.trim().replace(/[""「」]/g, "").slice(0, 36)
      : samplePersona.name;
  const positioning =
    typeof o.positioning === "string" && o.positioning.trim()
      ? o.positioning.trim().slice(0, 160)
      : samplePersona.positioning;
  const code =
    typeof o.code === "string" && o.code.trim() ? o.code.trim().slice(0, 14) : randomCode();

  const dimsIn = Array.isArray(o.dimensions) ? o.dimensions : [];
  const dimensions: PersonaDimension[] = DIM_TEMPLATE.map((tpl, i) => {
    const row = dimsIn[i] as Record<string, unknown> | undefined;
    const iconKeyRaw = row?.iconKey;
    const iconKey =
      iconKeyRaw === "content" ||
      iconKeyRaw === "visual" ||
      iconKeyRaw === "tone" ||
      iconKeyRaw === "schedule"
        ? iconKeyRaw
        : tpl.iconKey;
    const label = typeof row?.label === "string" && row.label.trim() ? row.label.trim() : tpl.label;
    const value =
      typeof row?.value === "string" && row.value.trim() ? row.value.trim() : tpl.value;
    return { label, value, iconKey };
  });

  const pwIn = Array.isArray(o.platformWeight) ? o.platformWeight : [];
  const basePw = samplePersona.platformWeight;
  const extracted: PersonaPlatformWeight[] = basePw.map((b, i) => {
    const r = pwIn[i] as Record<string, unknown> | undefined;
    const w = typeof r?.weight === "number" && !Number.isNaN(r.weight) ? r.weight : b.weight;
    return { name: b.name, weight: w };
  });
  const platformWeight = fixPlatformSum(extracted);

  const nickIn = Array.isArray(o.nicknames) ? o.nicknames : [];
  const nicknames: PersonaNickname[] = [0, 1, 2].map((i) => {
    const row = nickIn[i] as Record<string, unknown> | undefined;
    const base = samplePersona.nicknames[i];
    const text =
      typeof row?.text === "string" && row.text.trim() ? row.text.trim() : base.text;
    const reason =
      typeof row?.reason === "string" && row.reason.trim() ? row.reason.trim() : base.reason;
    return { text, reason };
  });

  const bioIn = Array.isArray(o.bios) ? o.bios : [];
  const bios: PersonaBio[] = [0, 1, 2].map((i) => {
    const row = bioIn[i] as Record<string, unknown> | undefined;
    const base = samplePersona.bios[i];
    const text =
      typeof row?.text === "string" && row.text.trim() ? row.text.trim() : base.text;
    const reason =
      typeof row?.reason === "string" && row.reason.trim() ? row.reason.trim() : base.reason;
    return { text, reason };
  });

  return {
    code,
    name,
    positioning,
    dimensions,
    platformWeight,
    nicknames,
    bios,
  };
}
