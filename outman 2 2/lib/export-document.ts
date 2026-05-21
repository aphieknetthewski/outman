import {
  samplePersona,
  sampleProducts,
  sampleContent,
  aiDisclosureText,
} from "@/lib/data";
import { getCompetitorsForStep1 } from "@/lib/competitors";
import { getContentForProduct } from "@/lib/content-for-product";
import { buildStep1Lines, type ExportPackInput } from "@/lib/export-context";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nl2br(s: string): string {
  return esc(s).replace(/\n/g, "<br />");
}

const AVATAR_PRESET_ZH: Record<string, string> = {
  photo: "真人侧脸",
  abstract: "抽象艺术",
  scene: "自然场景",
};

export function buildUnifiedDocumentHtml(input: ExportPackInput): string {
  const p = samplePersona;
  const exportedAt = new Date().toLocaleString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const step1Lines = buildStep1Lines(input.step1);
  const avatarUrl = input.avatar?.url?.trim();
  const coverUrl = input.xhsCoverUrl?.trim();
  const content = input.selectedProduct
    ? getContentForProduct(input.selectedProduct)
    : sampleContent;
  const xhs = content.xiaohongshu;
  const selectedId = input.selectedProduct?.id;
  const avatarPreset = input.avatar?.preset
    ? AVATAR_PRESET_ZH[input.avatar.preset] ?? input.avatar.preset
    : "—";

  const step1Rows = step1Lines
    .map(
      (line) =>
        `<div class="kv-row"><span class="kv-dot"></span><span>${esc(line)}</span></div>`
    )
    .join("");

  const dimensionCards = p.dimensions
    .map(
      (d) =>
        `<div class="card card-dim"><div class="card-label">${esc(d.label)}</div><div class="card-value">${esc(d.value)}</div></div>`
    )
    .join("");

  const nicknamesHtml = p.nicknames
    .map(
      (n) =>
        `<li style="padding:6px 0;border-bottom:1px solid #f4f4f5"><strong>${esc(n.text)}</strong> — ${esc(n.reason)}</li>`
    )
    .join("");

  const competitorList =
    input.competitors?.accounts?.length
      ? input.competitors.accounts
      : getCompetitorsForStep1(input.step1).accounts;

  const competitorsRows = competitorList
    .map(
      (c) =>
        `<tr><td>${esc(c.platform)}</td><td><a href="${esc(c.profileUrl)}" target="_blank" rel="noopener">${esc(c.name)}</a></td><td>${esc(c.followersDisplay)}</td><td>${esc(c.engagement)}</td><td>${esc(c.tags.join(" · "))}</td></tr>`
    )
    .join("");

  const productRows = sampleProducts
    .map(
      (row) => {
        const pick = row.id === selectedId;
        const name = pick ? `★ ${row.name}` : row.name;
        return `<tr class="product-row"${pick ? ' style="background:#f0fdf4"' : ""}><td>${esc(name)}</td><td>${esc(row.brand)}</td><td>¥${row.outletsPrice}</td><td>¥${row.originalPrice}</td><td class="score">${row.matchScore}</td><td style="font-size:12px;color:#71717a">${esc(row.reasons.join("；"))}</td></tr>`;
      }
    )
    .join("");

  const douyinScenes = content.douyin.scenes
    .map((s) => `<li>${esc(s)}</li>`)
    .join("");

  const wechatBlocks = [
    content.wechat.style1,
    content.wechat.style2,
    content.wechat.style3,
  ]
    .map(
      (s, i) =>
        `<p style="margin-bottom:${i < 2 ? "16px" : "0"}"><span style="font-size:11px;font-weight:600;color:#71717a">${esc(s.tag)}</span><br />${nl2br(s.text)}</p>`
    )
    .join("");

  const coverHtml = coverUrl
    ? `<div class="img-frame"><img src="${esc(coverUrl)}" alt="封面" referrerpolicy="no-referrer" /></div>`
    : `<div class="img-placeholder">封面未生成 · 可在 Step5 生成配图后重新导出</div>`;

  const avatarInsight = avatarUrl
    ? `<br /><span style="word-break:break-all;font-size:12px;">参考图：${esc(avatarUrl)}</span>`
    : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Outman · 人设全案文档 · ${esc(p.name)}</title>
  <style>
    :root { --ink:#0a0a0a; --muted:#52525b; --line:#e4e4e7; --paper:#fafafa; --accent:#18181b; --glow:rgba(24,24,27,.06); }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif; background:var(--paper); color:var(--ink); line-height:1.65; -webkit-font-smoothing:antialiased; }
    .page { max-width:820px; margin:0 auto; padding:48px 40px 80px; }
    .cover { padding:56px 48px; margin-bottom:48px; border-radius:20px; background:linear-gradient(145deg,#18181b 0%,#3f3f46 55%,#18181b 100%); color:#fafafa; position:relative; overflow:hidden; }
    .cover::after { content:""; position:absolute; inset:0; background:radial-gradient(circle at 80% 20%,rgba(255,255,255,.08),transparent 50%); pointer-events:none; }
    .cover-inner { position:relative; z-index:1; }
    .brand { font-size:11px; letter-spacing:.35em; text-transform:uppercase; opacity:.65; margin-bottom:20px; }
    .cover h1 { font-size:32px; font-weight:700; letter-spacing:-.02em; line-height:1.2; margin-bottom:12px; }
    .cover .tagline { font-size:15px; opacity:.85; max-width:28em; }
    .cover-meta { display:flex; flex-wrap:wrap; gap:24px; margin-top:32px; padding-top:24px; border-top:1px solid rgba(255,255,255,.15); font-size:12px; opacity:.75; }
    .cover-meta span { font-variant-numeric:tabular-nums; }
    .toc { padding:28px 32px; margin-bottom:40px; border-radius:16px; border:1px solid var(--line); background:#fff; }
    .toc h2 { font-size:13px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); margin-bottom:16px; }
    .toc ol { list-style:none; counter-reset:toc; }
    .toc li { counter-increment:toc; display:flex; align-items:baseline; gap:12px; padding:10px 0; border-bottom:1px solid #f4f4f5; font-size:14px; }
    .toc li:last-child { border-bottom:none; }
    .toc li::before { content:counter(toc,decimal-leading-zero); font-size:11px; font-weight:600; color:var(--muted); font-variant-numeric:tabular-nums; min-width:1.5em; }
    .chapter { margin-bottom:48px; padding-bottom:48px; border-bottom:1px solid var(--line); }
    .chapter:last-of-type { border-bottom:none; }
    .chapter-head { display:flex; align-items:flex-start; gap:20px; margin-bottom:28px; }
    .chapter-num { font-size:48px; font-weight:200; line-height:1; color:#d4d4d8; font-variant-numeric:tabular-nums; letter-spacing:-.04em; }
    .chapter-title { font-size:22px; font-weight:700; letter-spacing:-.02em; }
    .chapter-sub { font-size:13px; color:var(--muted); margin-top:4px; }
    .kv-row { display:flex; align-items:center; gap:12px; padding:12px 16px; background:#fff; border:1px solid var(--line); border-radius:10px; margin-bottom:8px; font-size:14px; }
    .kv-dot { width:6px; height:6px; border-radius:50%; background:var(--accent); flex-shrink:0; }
    .grid-2 { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; }
    @media (max-width:600px) { .grid-2 { grid-template-columns:1fr; } }
    .card { padding:16px 18px; background:#fff; border:1px solid var(--line); border-radius:12px; }
    .card-dim .card-label { font-size:11px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.06em; margin-bottom:6px; }
    .card-dim .card-value { font-size:14px; font-weight:500; }
    .hero-persona { padding:28px 32px; border-radius:16px; background:#fff; border:1px solid var(--line); margin-bottom:20px; }
    .hero-persona .name { font-size:26px; font-weight:700; letter-spacing:-.02em; }
    .hero-persona .bio { font-size:14px; color:var(--muted); margin-top:8px; }
    .hero-persona .code { font-size:11px; font-family:ui-monospace,monospace; color:#a1a1aa; margin-top:12px; }
    table.data { width:100%; border-collapse:collapse; font-size:13px; background:#fff; border-radius:12px; overflow:hidden; border:1px solid var(--line); }
    table.data th, table.data td { padding:12px 14px; text-align:left; border-bottom:1px solid #f4f4f5; }
    table.data th { font-size:11px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; background:#fafafa; }
    table.data tr:last-child td { border-bottom:none; }
    .product-row td:first-child { font-weight:600; }
    .score { color:#059669; font-weight:700; font-variant-numeric:tabular-nums; }
    .content-block { padding:24px 28px; background:#fff; border:1px solid var(--line); border-radius:14px; margin-bottom:16px; }
    .content-block h4 { font-size:12px; font-weight:600; color:var(--muted); letter-spacing:.06em; text-transform:uppercase; margin-bottom:12px; }
    .content-block .title { font-size:18px; font-weight:700; margin-bottom:12px; line-height:1.4; }
    .content-block .body { font-size:14px; color:#3f3f46; white-space:pre-wrap; }
    .tags { margin-top:12px; font-size:12px; color:#e11d48; }
    .scene-list { list-style:none; }
    .scene-list li { padding:8px 0; border-bottom:1px solid #f4f4f5; font-size:13px; }
    .scene-list li:last-child { border-bottom:none; }
    .img-frame { margin-top:16px; border-radius:12px; overflow:hidden; border:1px solid var(--line); max-width:280px; }
    .img-frame img { display:block; width:100%; height:auto; }
    .img-placeholder { margin-top:16px; padding:32px; text-align:center; font-size:12px; color:var(--muted); background:#f4f4f5; border-radius:12px; }
    .insight { margin-top:16px; padding:16px 20px; border-left:3px solid var(--accent); background:var(--glow); border-radius:0 10px 10px 0; font-size:13px; color:var(--muted); }
    .footer { margin-top:56px; padding-top:24px; border-top:1px solid var(--line); font-size:11px; color:#a1a1aa; text-align:center; }
    @media print { body { background:#fff; } .page { padding:24px; max-width:none; } .cover { break-after:page; } .chapter { break-inside:avoid; } }
  </style>
</head>
<body>
  <div class="page">
    <header class="cover">
      <div class="cover-inner">
        <div class="brand">Outman · AI Sales Workspace</div>
        <h1>人设全案交付文档</h1>
        <p class="tagline">选品类 → 造人设 → 对竞品 → AI 选品 → 出内容 · 五步合一</p>
        <div class="cover-meta">
          <span>人设 · ${esc(p.name)}</span>
          <span>编码 · ${esc(p.code)}</span>
          <span>导出 · ${esc(exportedAt)}</span>
        </div>
      </div>
    </header>
    <nav class="toc">
      <h2>目录 Contents</h2>
      <ol>
        <li>选品类 · 画像与品类定位</li>
        <li>造人设 · 档案与账号装修</li>
        <li>对竞品 · 对标与差异化</li>
        <li>AI 选品 · 商品推荐矩阵</li>
        <li>出内容 · 多平台素材</li>
      </ol>
    </nav>
    <section class="chapter" id="step1">
      <div class="chapter-head">
        <span class="chapter-num">01</span>
        <div><h2 class="chapter-title">选品类</h2><p class="chapter-sub">画像输入 · 品类与人群定位</p></div>
      </div>
      ${step1Rows}
    </section>
    <section class="chapter" id="step2">
      <div class="chapter-head">
        <span class="chapter-num">02</span>
        <div><h2 class="chapter-title">造人设</h2><p class="chapter-sub">六维档案 · 昵称简介 · 头像方向</p></div>
      </div>
      <div class="hero-persona">
        <div class="name">${esc(p.name)}</div>
        <div class="bio">${esc(p.positioning)}</div>
        <div class="code">${esc(p.code)}</div>
      </div>
      <div class="grid-2">${dimensionCards}</div>
      <div class="insight"><strong>头像方向</strong> · ${esc(avatarPreset)}${avatarInsight}</div>
      <div class="content-block" style="margin-top:16px">
        <h4>昵称候选</h4>
        <ul style="list-style:none;font-size:13px">${nicknamesHtml}</ul>
      </div>
    </section>
    <section class="chapter" id="step3">
      <div class="chapter-head">
        <span class="chapter-num">03</span>
        <div><h2 class="chapter-title">对竞品</h2><p class="chapter-sub">TOP 账号对标 · 差异化空间</p></div>
      </div>
      <table class="data">
        <thead><tr><th>平台</th><th>账号</th><th>粉丝</th><th>互动</th><th>标签</th></tr></thead>
        <tbody>${competitorsRows}</tbody>
      </table>
      <div class="insight">建议强化「成分解析 + 真实试用」表达，小红书重图文、抖音重短分镜，避免硬广话术。</div>
    </section>
    <section class="chapter" id="step4">
      <div class="chapter-head">
        <span class="chapter-num">04</span>
        <div><h2 class="chapter-title">AI 选品</h2><p class="chapter-sub">匹配度排序 · 主推商品矩阵</p></div>
      </div>
      <table class="data">
        <thead><tr><th>商品</th><th>品牌</th><th>奥莱价</th><th>原价</th><th>匹配</th><th>理由</th></tr></thead>
        <tbody>${productRows}</tbody>
      </table>
    </section>
    <section class="chapter" id="step5">
      <div class="chapter-head">
        <span class="chapter-num">05</span>
        <div><h2 class="chapter-title">出内容</h2><p class="chapter-sub">小红书 · 抖音 · 朋友圈 · 视频号</p></div>
      </div>
      <div class="content-block">
        <h4>小红书</h4>
        <div class="title">${esc(xhs.title)}</div>
        <div class="body">${nl2br(xhs.body)}</div>
        <div class="tags">${esc(xhs.tags.join(" "))}</div>
        ${coverHtml}
      </div>
      <div class="content-block">
        <h4>抖音 · ${esc(content.douyin.duration)}</h4>
        <p style="font-size:14px;font-weight:600;margin-bottom:12px">${esc(content.douyin.hook)}</p>
        <ul class="scene-list">${douyinScenes}</ul>
        <p style="font-size:12px;color:#71717a;margin-top:12px">BGM · ${esc(content.douyin.bgm)}</p>
      </div>
      <div class="content-block"><h4>朋友圈</h4>${wechatBlocks}</div>
      <div class="content-block"><h4>视频号</h4><div class="body">${nl2br(content.shipinhao.text)}</div></div>
    </section>
    <footer class="footer">${esc(aiDisclosureText)}<br />本文档由 Outman 自动生成 · 仅供内部运营参考</footer>
  </div>
</body>
</html>`;
}

export function downloadExportDocument(input: ExportPackInput): void {
  const html = buildUnifiedDocumentHtml(input);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `outman-人设全案文档-${stamp}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
