import { sampleContent, sampleProducts } from "@/lib/data";
import type { SelectedProduct } from "@/lib/selected-product";

const BASE = sampleProducts[0];

/** 将演示文案中的默认商品信息替换为 Step4 所选商品 */
export function getContentForProduct(product: SelectedProduct) {
  const short = productShortLabel(product.id);
  const hook = productHook(product.id);

  const rep = (s: string) =>
    s
      .replaceAll(BASE.name, product.name)
      .replaceAll("XX 烟酰胺精华", `${product.brand} ${short}`)
      .replaceAll("烟酰胺精华", short)
      .replaceAll("烟酰胺", ingredientKeyword(product.id))
      .replaceAll("XX", product.brand)
      .replaceAll(`¥${BASE.originalPrice}`, `¥${product.originalPrice}`)
      .replaceAll(`¥${BASE.outletsPrice}`, `¥${product.outletsPrice}`)
      .replaceAll("5% 烟酰胺浓度", productSpec(product.id))
      .replaceAll("5% 浓度", productSpec(product.id));

  return {
    xiaohongshu: {
      title: rep(productXhsTitle(product)),
      coverGlyph: product.glyph,
      body: rep(sampleContent.xiaohongshu.body),
      tags: sampleContent.xiaohongshu.tags.map((t) => rep(t)),
    },
    douyin: {
      duration: sampleContent.douyin.duration,
      hook: rep(hook),
      scenes: sampleContent.douyin.scenes.map((s) => rep(s)),
      bgm: sampleContent.douyin.bgm,
    },
    wechat: {
      style1: {
        tag: sampleContent.wechat.style1.tag,
        text: rep(sampleContent.wechat.style1.text),
      },
      style2: {
        tag: sampleContent.wechat.style2.tag,
        text: rep(sampleContent.wechat.style2.text),
      },
      style3: {
        tag: sampleContent.wechat.style3.tag,
        text: rep(sampleContent.wechat.style3.text),
      },
    },
    shipinhao: {
      text: rep(sampleContent.shipinhao.text),
    },
  };
}

function productShortLabel(id: string): string {
  const map: Record<string, string> = {
    P001: "烟酰胺精华",
    P002: "视黄醇晚霜",
    P003: "玻尿酸面膜",
    P004: "维C精华",
    P005: "氨基酸洁面",
  };
  return map[id] ?? "这款好物";
}

function ingredientKeyword(id: string): string {
  const map: Record<string, string> = {
    P001: "烟酰胺",
    P002: "视黄醇",
    P003: "玻尿酸",
    P004: "维C",
    P005: "氨基酸",
  };
  return map[id] ?? "护肤";
}

function productSpec(id: string): string {
  const map: Record<string, string> = {
    P001: "5% 烟酰胺浓度",
    P002: "温和视黄醇配方",
    P003: "高保湿面膜配方",
    P004: "稳定维C配方",
    P005: "温和氨基酸表活",
  };
  return map[id] ?? "核心成分浓度";
}

function productHook(id: string): string {
  const map: Record<string, string> = {
    P001: "这瓶精华我盲买都不亏",
    P002: "晚霜选对真的省很多事",
    P003: "敷完面膜气色不一样",
    P004: "提亮精华值得试试",
    P005: "洁面温和才是第一步",
  };
  return map[id] ?? sampleContent.douyin.hook;
}

function productXhsTitle(product: SelectedProduct): string {
  const map: Record<string, string> = {
    P001: "成分党必入!这瓶烟酰胺让我重新爱上肌肤",
    P002: "熬夜脸救星｜这瓶视黄醇晚霜我锁了",
    P003: "干皮姐妹看过来｜玻尿酸面膜太能打",
    P004: "提亮不踩雷｜维C精华使用记录",
    P005: "敏感肌也能用的洁面｜氨基酸款",
  };
  return map[product.id] ?? `值得入手｜${productShortLabel(product.id)}`;
}
