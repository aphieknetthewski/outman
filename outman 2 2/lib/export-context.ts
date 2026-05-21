import { categories, priceRanges, audiences } from "@/lib/data";

import type { CompetitorReport } from "@/lib/competitors";
import {
  readSelectedProduct,
  type SelectedProduct,
} from "@/lib/selected-product";

export type ExportPackInput = {
  step1?: Record<string, unknown>;
  avatar?: { preset?: string; apiType?: string; url?: string };
  xhsCoverUrl?: string | null;
  competitors?: CompetitorReport | null;
  selectedProduct?: SelectedProduct | null;
};

export function labelFrom(
  list: { id: string; name?: string; label?: string }[],
  id: unknown
): string {
  if (typeof id !== "string") return "—";
  return list.find((x) => x.id === id)?.name ?? list.find((x) => x.id === id)?.label ?? id;
}

export function readExportInput(xhsCoverUrl?: string | null): ExportPackInput {
  if (typeof window === "undefined") return { xhsCoverUrl };
  try {
    let step1: Record<string, unknown> | undefined;
    let avatar: ExportPackInput["avatar"];
    const raw1 = sessionStorage.getItem("outman_step1");
    if (raw1) step1 = JSON.parse(raw1) as Record<string, unknown>;
    const raw2 = sessionStorage.getItem("outman_step2_avatar");
    if (raw2) avatar = JSON.parse(raw2) as ExportPackInput["avatar"];
    let competitors: ExportPackInput["competitors"];
    try {
      const raw3 = sessionStorage.getItem("outman_step3_competitors");
      if (raw3) competitors = JSON.parse(raw3) as CompetitorReport;
    } catch {
      /* ignore */
    }
    const selectedProduct = readSelectedProduct();
    return { step1, avatar, xhsCoverUrl, competitors, selectedProduct };
  } catch {
    return { xhsCoverUrl };
  }
}

export function buildStep1Lines(step1?: Record<string, unknown>): string[] {
  if (!step1 || Object.keys(step1).length === 0) {
    return ["（演示模式：未检测到 Step1 缓存，展示默认美妆画像）"];
  }
  return [
    `主品类 · ${labelFrom(categories, step1.primary)}`,
    `副品类 · ${Array.isArray(step1.secondary) ? (step1.secondary as string[]).join("、") : "—"}`,
    `价格带 · ${labelFrom(priceRanges, step1.priceRange)}`,
    `目标人群 · ${labelFrom(audiences, step1.audience)}`,
    `性别 · ${String(step1.gender ?? "—")}`,
    `年龄段 · ${String(step1.ageGroup ?? "—")}`,
    `城市 · ${String(step1.city ?? "—")}`,
  ];
}

export function buildStep1Section(step1?: Record<string, unknown>): string {
  return buildStep1Lines(step1).join("\n") + "\n";
}
