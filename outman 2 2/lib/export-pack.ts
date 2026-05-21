import {
  samplePersona,
  sampleProducts,
  sampleContent,
  aiDisclosureText,
} from "@/lib/data";
import { getCompetitorsForStep1 } from "@/lib/competitors";
import { getContentForProduct } from "@/lib/content-for-product";
import {
  buildStep1Section,
  type ExportPackInput,
} from "@/lib/export-context";

export type { ExportPackInput } from "@/lib/export-context";
export { readExportInput } from "@/lib/export-context";

export function buildExportPackFiles(input: ExportPackInput): Record<string, string> {
  const p = samplePersona;
  const step1Block = buildStep1Section(input.step1);

  const personaMd = `# 人设档案 · ${p.name}

> 编码 ${p.code} · 由 Outman 导出生成

## Step1 画像输入

${step1Block}

## 人设概要

- **昵称**：${p.name}
- **签名**：${p.positioning}

## 六维档案（演示）

${p.dimensions.map((d) => `- **${d.label}**：${d.value}`).join("\n")}

## 昵称候选

${p.nicknames.map((n, i) => `${i + 1}. ${n.text} — ${n.reason}`).join("\n")}

## 简介候选

${p.bios.map((b, i) => `${i + 1}. ${b.text} — ${b.reason}`).join("\n")}

## 平台权重

${p.platformWeight.map((w) => `- ${w.name}：${w.weight}%`).join("\n")}

---
${aiDisclosureText}
`;

  const avatarUrl = input.avatar?.url?.trim() || "（未选择或未缓存头像 URL）";
  const decorMd = `# 装修素材包

- **头像方向**：${input.avatar?.preset ?? "—"} / ${input.avatar?.apiType ?? "—"}
- **头像参考**：${avatarUrl}
- **昵称**：${p.name}
- **简介**：${p.positioning}

请将头像保存为 \`头像参考.jpg\`（若链接失效，请在 Step2 重新生成后再次导出）。
`;

  const competitorList =
    input.competitors?.accounts?.length
      ? input.competitors.accounts
      : getCompetitorsForStep1(input.step1).accounts;

  const competitorsMd = `# 竞品对标报告

| 平台 | 账号 | 粉丝 | 互动 | 标签 | 主页 |
|------|------|------|------|------|------|
${competitorList
  .map(
    (c) =>
      `| ${c.platform} | ${c.name} | ${c.followersDisplay} | ${c.engagement} | ${c.tags.join("、")} | ${c.profileUrl} |`
  )
  .join("\n")}

## 差异化建议（演示）

- 强化「成分解析 + 真实试用」人设，避免硬广话术
- 小红书侧重图文笔记，抖音侧重 30s 分镜脚本
`;

  const selectedId = input.selectedProduct?.id;
  const productHeader =
    "SKU,商品名,品牌,奥莱价,原价,折扣%,匹配度,推荐理由,是否主推\n";
  const productRows = sampleProducts
    .map(
      (row) =>
        `${row.id},"${row.name}",${row.brand},${row.outletsPrice},${row.originalPrice},${row.discount},${row.matchScore},"${row.reasons.join("；")}",${row.id === selectedId ? "是" : ""}`
    )
    .join("\n");
  const productsCsv = "\uFEFF" + productHeader + productRows;

  const content = input.selectedProduct
    ? getContentForProduct(input.selectedProduct)
    : sampleContent;
  const xhs = content.xiaohongshu;
  const contentMd = `# 内容素材包

${input.selectedProduct ? `**Step4 主推商品**：${input.selectedProduct.name}（${input.selectedProduct.brand}）\n\n` : ""}

## 小红书

**标题**：${xhs.title}

**正文**：

${xhs.body}

**标签**：${xhs.tags.join(" ")}

**封面**：${input.xhsCoverUrl?.trim() || "（未生成，可在 Step5 点击「生成配图」）"}

## 抖音 · ${content.douyin.duration}

**钩子**：${content.douyin.hook}

**分镜**：
${content.douyin.scenes.map((s, i) => `${i + 1}. ${s}`).join("\n")}

**BGM**：${content.douyin.bgm}

## 朋友圈

${[content.wechat.style1, content.wechat.style2, content.wechat.style3]
  .map((s, i) => `### ${i + 1}. ${s.tag}\n\n${s.text}`)
  .join("\n\n")}

## 视频号

${content.shipinhao.text}

---
${aiDisclosureText}
`;

  const readme = `Outman 人设完整包
导出时间：${new Date().toLocaleString("zh-CN")}

目录说明：
- 01-人设档案.md
- 02-装修素材包/README.md
- 03-竞品对标报告.md
- 04-商品推荐表.csv（可用 Excel 打开）
- 05-内容素材包.md

说明：当前为演示导出，正式版将对接 PDF/ZIP 生成服务。
`;

  return {
    "README.txt": readme,
    "01-人设档案/人设档案.md": personaMd,
    "02-装修素材包/README.md": decorMd,
    "03-竞品对标报告/竞品对标报告.md": competitorsMd,
    "04-商品推荐表/商品推荐表.csv": productsCsv,
    "05-内容素材包/内容素材包.md": contentMd,
  };
}

export async function downloadExportPack(input: ExportPackInput): Promise<void> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const files = buildExportPackFiles(input);

  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content);
  }

  const cover = input.xhsCoverUrl?.trim();
  if (cover && (cover.startsWith("data:") || cover.startsWith("http"))) {
    try {
      const res = await fetch(cover);
      if (res.ok) {
        const buf = await res.arrayBuffer();
        zip.file("05-内容素材包/小红书封面.jpg", buf);
      }
    } catch {
      /* 跨域或网络失败时仅保留文案中的 URL */
    }
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `outman-人设完整包-${stamp}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
