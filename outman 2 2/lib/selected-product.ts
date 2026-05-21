import { sampleProducts } from "@/lib/data";

export const STEP4_PRODUCT_STORAGE_KEY = "outman_step4_product";

export type SelectedProduct = (typeof sampleProducts)[number];

export function saveSelectedProduct(product: SelectedProduct): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STEP4_PRODUCT_STORAGE_KEY, JSON.stringify(product));
  } catch {
    /* ignore */
  }
}

export function readSelectedProduct(): SelectedProduct {
  if (typeof window === "undefined") return sampleProducts[0];
  try {
    const raw = sessionStorage.getItem(STEP4_PRODUCT_STORAGE_KEY);
    if (!raw) return sampleProducts[0];
    const parsed = JSON.parse(raw) as SelectedProduct;
    const found = sampleProducts.find((p) => p.id === parsed.id);
    return found ?? sampleProducts[0];
  } catch {
    return sampleProducts[0];
  }
}
