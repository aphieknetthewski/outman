/**
 * 抓取小红书公开主页 meta，校验账号存在并写入 data/competitors-crawled.json
 * 运行：npm run crawl:competitors
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const seedsPath = path.join(root, "data", "competitors-seeds.json");
const outPath = path.join(root, "data", "competitors-crawled.json");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function parseOgTitle(html) {
  const m = html.match(/<meta\s+name="og:title"\s+content="([^"]+)"/i);
  if (!m) return null;
  return m[1].replace(/\s*-\s*小红书\s*$/i, "").trim();
}

function formatFollowers(n) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, "")}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

async function crawlOne(seed) {
  const row = { ...seed };
  try {
    const res = await fetch(seed.profileUrl, {
      headers: { "User-Agent": UA, Accept: "text/html" },
      redirect: "follow",
    });
    const html = await res.text();
    const ogName = parseOgTitle(html);
    row.crawlStatus = !res.ok ? "failed" : ogName ? "ok" : "partial";
    row.profileVerified = res.ok;
    row.httpStatus = res.status;
    if (ogName) row.name = ogName;
    row.crawledAt = new Date().toISOString();
    row.followersDisplay = formatFollowers(row.followers ?? 0);
    row.engagement = `${row.engagementRate ?? 0}%`;
    row.searchHint = row.redId
      ? `小红书搜索「${row.redId}」或「${row.name}」`
      : `小红书搜索「${row.name}」`;
  } catch (e) {
    row.crawlStatus = "failed";
    row.crawlError = e instanceof Error ? e.message : "fetch error";
    row.crawledAt = new Date().toISOString();
    row.followersDisplay = formatFollowers(row.followers ?? 0);
    row.engagement = `${row.engagementRate ?? 0}%`;
  }
  return row;
}

async function main() {
  const seeds = JSON.parse(fs.readFileSync(seedsPath, "utf8"));
  console.log(`开始抓取 ${seeds.length} 个账号主页…`);
  const results = [];
  for (const seed of seeds) {
    process.stdout.write(`  · ${seed.name} … `);
    const row = await crawlOne(seed);
    console.log(row.crawlStatus);
    results.push(row);
    await new Promise((r) => setTimeout(r, 800));
  }
  const ok = results.filter((r) => r.crawlStatus !== "failed").length;
  const payload = {
    version: 1,
    source: "xiaohongshu_public_profile",
    crawledAt: new Date().toISOString(),
    note: "粉丝/互动率为种子估算；主页标题经 og:title 校验。运行 npm run crawl:competitors 可更新。",
    total: results.length,
    verified: ok,
    accounts: results,
  };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf8");
  console.log(`\n完成：${ok}/${results.length} 个主页校验通过 → ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
