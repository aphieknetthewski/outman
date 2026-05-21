import fs from "fs";
import path from "path";

export type CrawledCompetitor = {
  id: string;
  platform: string;
  name: string;
  profileUrl: string;
  redId?: string;
  followers: number;
  followersDisplay: string;
  engagementRate: number;
  engagement: string;
  tags: string[];
  categories: string[];
  crawlStatus?: string;
  crawledAt?: string;
  searchHint?: string;
};

export type CompetitorReport = {
  accounts: CrawledCompetitor[];
  summary: {
    count: number;
    avgFollowers: string;
    avgEngagement: string;
    growthHint: string;
    categoryLabel: string;
    dataSource: string;
    crawledAt: string;
  };
};

type CrawledFile = {
  accounts: CrawledCompetitor[];
  crawledAt?: string;
  source?: string;
  note?: string;
};

const CATEGORY_MAP: Record<string, string[]> = {
  beauty: ["beauty"],
  fashion: ["fashion", "luxury"],
  home: ["home"],
  luxury: ["luxury", "fashion"],
  general: ["general", "beauty", "fashion", "home"],
};

let cached: CrawledFile | null = null;

function loadCrawledFile(): CrawledFile {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), "data", "competitors-crawled.json");
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    cached = JSON.parse(raw) as CrawledFile;
    return cached;
  } catch {
    cached = { accounts: [] };
    return cached;
  }
}

function formatFollowers(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, "")}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function categoryLabel(primary?: string): string {
  const map: Record<string, string> = {
    beauty: "美妆护肤",
    fashion: "服饰穿搭",
    home: "家居生活",
    luxury: "奢品配饰",
    general: "综合好物",
  };
  return map[primary ?? ""] ?? "综合好物";
}

export function getCompetitorsForStep1(step1?: Record<string, unknown>): CompetitorReport {
  const file = loadCrawledFile();
  const primary = typeof step1?.primary === "string" ? step1.primary : "beauty";
  const allowed = CATEGORY_MAP[primary] ?? CATEGORY_MAP.general;

  const accounts = (file.accounts ?? [])
    .filter((a) => a.crawlStatus !== "failed")
    .filter((a) => a.categories.some((c) => allowed.includes(c)))
    .sort((a, b) => b.followers - a.followers)
    .slice(0, 10)
    .map((a) => ({
      ...a,
      followersDisplay: a.followersDisplay || formatFollowers(a.followers),
      engagement: a.engagement || `${a.engagementRate}%`,
    }));

  const avgF =
    accounts.length > 0
      ? accounts.reduce((s, a) => s + a.followers, 0) / accounts.length
      : 0;
  const avgE =
    accounts.length > 0
      ? accounts.reduce((s, a) => s + a.engagementRate, 0) / accounts.length
      : 0;

  return {
    accounts,
    summary: {
      count: accounts.length,
      avgFollowers: formatFollowers(Math.round(avgF)),
      avgEngagement: `${avgE.toFixed(1)}%`,
      growthHint: "+18%",
      categoryLabel: categoryLabel(primary),
      dataSource: file.source ?? "xiaohongshu_public_profile",
      crawledAt: file.crawledAt ?? new Date().toISOString(),
    },
  };
}

export const STEP3_COMPETITORS_STORAGE_KEY = "outman_step3_competitors";
