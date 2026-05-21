"use client";

import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { dashboardStats, recentPersonas } from "@/lib/data";
import { Sparkles, ArrowRight, Plus, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar
          title="工作台"
          description="欢迎回来,今天创建一个新人设?"
          action={
            <Link href="/step1">
              <button className="btn-press flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-900 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors">
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>新建人设</span>
              </button>
            </Link>
          }
        />

        <div className="flex-1 p-8 space-y-8 max-w-6xl mx-auto w-full">
          {/* 数据统计 - 极简表格风 */}
          <div className="grid grid-cols-4 gap-6">
            {dashboardStats.map((stat, i) => (
              <div key={i} className="border-l-2 border-zinc-200 pl-4 hover:border-zinc-900 transition-colors">
                <div className="text-[12px] text-zinc-500 mb-2">{stat.label}</div>
                <div className="text-[32px] font-bold text-zinc-900 mb-1 tracking-tight font-numeric">{stat.value}</div>
                <div className="text-[11px] text-emerald-600 font-medium">{stat.trend}</div>
              </div>
            ))}
          </div>

          {/* CTA 大卡 - 极简渐变 */}
          <Link href="/step1">
            <div className="relative rounded-2xl bg-zinc-900 p-8 text-white overflow-hidden cursor-pointer group hover:bg-zinc-800 transition-colors">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"></div>

              <div className="relative flex items-center justify-between">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 mb-4">
                    <Sparkles className="w-3 h-3" strokeWidth={2.5} />
                    <span className="text-[11px] font-medium tracking-wide">AI 引擎已就绪</span>
                  </div>
                  <h2 className="text-[28px] font-bold mb-3 tracking-tight">创建新的 AI Sales 人设</h2>
                  <p className="text-[14px] text-zinc-300 mb-6 leading-relaxed">
                    5 分钟内,从品类到内容,生成专属于你的卖货账号矩阵方案
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-[14px] font-medium group-hover:gap-3 transition-all">
                    <span>立即开始</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                  </div>
                </div>
                <div className="hidden md:flex items-center justify-center w-28 h-28 rounded-2xl bg-white/5">
                  <Sparkles className="w-14 h-14 text-white/40" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </Link>

          {/* 主内容区 */}
          <div className="grid grid-cols-3 gap-8">
            {/* 左侧 - 我的人设 */}
            <div className="col-span-2">
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-zinc-900 tracking-tight">我的人设</h3>
                  <p className="text-[12px] text-zinc-500 mt-0.5">最近创建的销售人设方案</p>
                </div>
                <button className="text-[12px] text-zinc-600 hover:text-zinc-900 flex items-center gap-0.5 transition-colors">
                  <span>查看全部</span>
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>

              <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                {recentPersonas.map((persona, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 transition-colors cursor-pointer",
                      i !== recentPersonas.length - 1 && "border-b border-zinc-100"
                    )}
                  >
                    <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-[15px] font-semibold text-zinc-700">
                      {persona.name.slice(0, 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[14px] font-semibold text-zinc-900">{persona.name}</span>
                        <span className="text-[10px] font-mono text-zinc-400">{persona.code}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[12px] text-zinc-500">
                        <span>{persona.category}</span>
                        <span className="text-zinc-300">·</span>
                        <span>{persona.createdAt}</span>
                      </div>
                    </div>
                    <span className={cn(
                      "text-[11px] px-2 py-0.5 rounded font-medium",
                      persona.status === "active" && "bg-emerald-50 text-emerald-700",
                      persona.status === "draft" && "bg-zinc-100 text-zinc-500"
                    )}>
                      {persona.status === "active" ? "运营中" : "草稿"}
                    </span>
                    <button className="w-7 h-7 rounded-md hover:bg-zinc-100 flex items-center justify-center">
                      <MoreHorizontal className="w-4 h-4 text-zinc-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 右侧 - 辅助信息 */}
            <div className="space-y-6">
              <div>
                <h3 className="text-[15px] font-semibold text-zinc-900 mb-3 tracking-tight">快速开始</h3>
                <div className="space-y-1">
                  {[
                    "查看人设算法说明",
                    "了解合规边界",
                    "下载使用手册",
                    "提交问题反馈",
                  ].map((item, i) => (
                    <button
                      key={i}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-zinc-100 transition-colors text-left group"
                    >
                      <span className="text-[13px] text-zinc-700">{item}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600 transition-colors" strokeWidth={2} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[15px] font-semibold text-zinc-900 tracking-tight">本周热销</h3>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 font-semibold font-mono">HOT</span>
                </div>
                <div className="space-y-3">
                  {[
                    { name: "美妆 · 护肤", trend: "+32%" },
                    { name: "服饰 · 秋装", trend: "+28%" },
                    { name: "家居 · 厨电", trend: "+19%" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded bg-zinc-900 text-white flex items-center justify-center text-[11px] font-semibold font-numeric">
                          {i + 1}
                        </div>
                        <span className="text-[13px] text-zinc-700">{item.name}</span>
                      </div>
                      <span className="text-[12px] font-semibold text-emerald-600 font-numeric">{item.trend}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
