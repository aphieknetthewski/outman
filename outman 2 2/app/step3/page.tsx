"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Stepper } from "@/components/layout/stepper";
import type { CompetitorReport } from "@/lib/competitors";
import { STEP3_COMPETITORS_STORAGE_KEY } from "@/lib/competitors";
import { cn } from "@/lib/utils";
import { TrendingUp, ExternalLink, ArrowRight, ArrowLeft, RefreshCw } from "lucide-react";

const steps = [
  { id: 1, label: "选品类" },
  { id: 2, label: "造人设" },
  { id: 3, label: "对竞品" },
  { id: 4, label: "AI 选品" },
  { id: 5, label: "出内容" },
];

export default function Step3Page() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<CompetitorReport | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadCompetitors = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setFetchError(null);
    try {
      let step1: Record<string, unknown> | undefined;
      try {
        const raw = sessionStorage.getItem("outman_step1");
        if (raw) step1 = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        /* ignore */
      }
      const res = await fetch("/api/persona/competitors", {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ step1 }),
      });
      const data = (await res.json().catch(() => ({}))) as CompetitorReport & {
        error?: string;
      };
      if (!res.ok) {
        setFetchError(data.error || "加载竞品数据失败");
        setReport(null);
        return;
      }
      setReport(data);
      setFetchError(null);
      try {
        sessionStorage.setItem(STEP3_COMPETITORS_STORAGE_KEY, JSON.stringify(data));
      } catch {
        /* ignore */
      }
    } catch {
      setFetchError("网络异常，请稍后重试");
      setReport(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadCompetitors();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-transparent">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <TopBar title="竞品对标" description="第 3 步 / 共 5 步" />
          <Stepper steps={steps} current={3} />
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6">
              <TrendingUp className="w-7 h-7 text-white animate-pulse" />
            </div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">扫描竞品账号</h2>
            <p className="text-[13px] text-zinc-500 mt-2">正在加载小红书真实主页数据…</p>
          </div>
        </main>
      </div>
    );
  }

  const accounts = report?.accounts ?? [];
  const summary = report?.summary;

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar title="竞品对标" description="第 3 步 / 共 5 步" />
        <Stepper steps={steps} current={3} />

        <div className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">
          <div className="mb-10 animate-fade-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-2">
                  验证报告 · {summary?.categoryLabel ?? "同类账号"}
                </div>
                <h1 className="text-[36px] font-bold text-zinc-900 tracking-tight mb-2">
                  找到 <span className="font-numeric">{summary?.count ?? 0}</span> 个同类成功账号
                </h1>
                <p className="text-[14px] text-zinc-500 leading-relaxed">
                  数据来自小红书公开主页抓取（可点击跳转验证），按你的 Step1 品类筛选
                </p>
                {summary?.crawledAt && (
                  <p className="text-[11px] text-zinc-400 mt-2 font-mono">
                    数据更新：{new Date(summary.crawledAt).toLocaleString("zh-CN")}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={refreshing}
                onClick={() => void loadCompetitors(true)}
                className={cn(
                  "btn-press shrink-0 px-3 py-2 rounded-md border border-zinc-200 bg-white text-[12px] font-medium text-zinc-700 hover:border-zinc-300 flex items-center gap-1.5",
                  refreshing && "opacity-70 cursor-wait"
                )}
              >
                <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
                刷新数据
              </button>
            </div>

            {fetchError && (
              <p className="text-[13px] text-red-600 mt-4">{fetchError}</p>
            )}

            {summary && accounts.length > 0 && (
              <div className="grid grid-cols-3 gap-12 mt-8 pt-8 border-t border-zinc-200">
                <div>
                  <div className="text-[11px] text-zinc-500 mb-2">平均粉丝</div>
                  <div className="text-[28px] font-bold text-zinc-900 tracking-tight font-numeric">
                    {summary.avgFollowers}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500 mb-2">平均互动率</div>
                  <div className="text-[28px] font-bold text-zinc-900 tracking-tight font-numeric">
                    {summary.avgEngagement}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500 mb-2">月度增长</div>
                  <div className="text-[28px] font-bold text-emerald-600 tracking-tight font-numeric">
                    {summary.growthHint}
                  </div>
                </div>
              </div>
            )}
          </div>

          <section className="mb-10">
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">同类账号 TOP</h2>
              <span className="text-[12px] text-zinc-500">按粉丝量排序 · 真实主页</span>
            </div>

            <div className="rounded-xl bg-white border border-zinc-200 overflow-hidden">
              {accounts.length === 0 ? (
                <div className="px-5 py-12 text-center text-[13px] text-zinc-500">
                  暂无数据，请运行 <code className="text-[12px] bg-zinc-100 px-1 rounded">npm run crawl:competitors</code> 后刷新
                </div>
              ) : (
                accounts.map((c, i) => (
                  <div
                    key={c.id}
                    className={cn(
                      "flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 transition-colors",
                      i !== accounts.length - 1 && "border-b border-zinc-100"
                    )}
                  >
                    <div className="text-[11px] font-mono text-zinc-400 w-7 font-numeric">
                      {String(i + 1).padStart(2, "0")}
                    </div>

                    <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center text-[14px] font-semibold text-zinc-700">
                      {c.name.slice(0, 1)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-[14px] font-semibold text-zinc-900">{c.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                          {c.platform}
                        </span>
                        {c.redId && (
                          <span className="text-[10px] font-mono text-zinc-400">号 {c.redId}</span>
                        )}
                        {c.crawlStatus === "ok" && (
                          <span className="text-[10px] text-emerald-600">已校验</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {c.tags.map((t, j) => (
                          <span key={j} className="text-[11px] text-zinc-500">
                            #{t}
                          </span>
                        ))}
                      </div>
                      {c.searchHint && (
                        <p className="text-[10px] text-zinc-400 mt-1">{c.searchHint}</p>
                      )}
                    </div>

                    <div className="text-right">
                      <div className="text-[13px] font-semibold text-zinc-900 font-numeric">
                        {c.followersDisplay}
                      </div>
                      <div className="text-[10px] text-zinc-400">粉丝</div>
                    </div>

                    <div className="text-right">
                      <div className="text-[13px] font-semibold text-emerald-600 font-numeric">
                        {c.engagement}
                      </div>
                      <div className="text-[10px] text-zinc-400">互动率</div>
                    </div>

                    <a
                      href={c.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="打开小红书主页"
                      className="w-7 h-7 rounded-md hover:bg-zinc-100 flex items-center justify-center btn-press"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-500" strokeWidth={2} />
                    </a>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="mb-10">
            <div className="mb-5">
              <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">你的差异化优势</h2>
              <p className="text-[13px] text-zinc-500 mt-1">相比同类账号的核心竞争力</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { title: "线下逛出来的真实感", desc: "常拍门店光线与陈列细节,比纯网图更有生活温度" },
                { title: "会算也会挑", desc: "习惯把成分、批次和到手价讲清楚,不喊口号" },
                { title: "品类扎得深", desc: "护肤精华一条线聊透,容易记住你是谁" },
              ].map((item, i) => (
                <div key={i} className="rounded-xl bg-white border border-zinc-200 p-5">
                  <div className="text-[11px] font-mono text-zinc-400 mb-2 font-numeric">0{i + 1}</div>
                  <h3 className="text-[14px] font-semibold text-zinc-900 mb-2">{item.title}</h3>
                  <p className="text-[12px] text-zinc-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
            <Link href="/step2">
              <button className="flex items-center gap-1.5 px-3 py-2 text-[13px] text-zinc-500 hover:text-zinc-900 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>上一步</span>
              </button>
            </Link>
            <Link href={accounts.length > 0 ? "/step4" : "#"}>
              <button
                disabled={accounts.length === 0}
                className={cn(
                  "btn-press flex items-center gap-2 px-5 py-2.5 rounded-md text-[13px] font-medium transition-all",
                  accounts.length > 0
                    ? "bg-zinc-900 text-white hover:bg-zinc-800"
                    : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                )}
              >
                <span>下一步 · AI 选品</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
