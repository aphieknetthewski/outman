"use client";

import Link from "next/link";
import { BrandHomeLink } from "@/components/layout/brand-home-link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-transparent relative overflow-hidden">
      {/* 极简装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-100 via-purple-50 to-transparent rounded-full filter blur-3xl opacity-50"></div>
      </div>

      {/* 顶部导航 */}
      <header className="relative z-10 h-16 px-8 flex items-center justify-between max-w-7xl mx-auto">
        <BrandHomeLink />

        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="text-[13px] text-zinc-600 hover:text-zinc-900 transition-colors px-4 py-2">
            进入工作台
          </Link>
          <Link href="/step1">
            <button className="btn-press px-4 py-2 rounded-md bg-zinc-900 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors">
              立即体验
            </button>
          </Link>
        </div>
      </header>

      <div className="relative z-10 px-8 pt-24 pb-32 max-w-5xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-20 animate-slide-up">
          <h1 className="text-[72px] leading-[1.05] font-bold text-zinc-900 mb-6 tracking-[-0.04em] text-display">
            Outlets Sales Agent
            <br />
            <span className="gradient-text">奥特莱斯AI销售部</span>
          </h1>

          <p className="text-[17px] text-zinc-500 leading-relaxed max-w-xl mx-auto mb-10 font-light">
            AI 人设打造 · AI 选品匹配 · 多平台内容生成
            <br />
            为每位销售员工打造专属的私域销售矩阵
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link href="/step1">
              <button className="btn-press px-6 py-3 rounded-md bg-zinc-900 text-white text-[14px] font-medium hover:bg-zinc-800 transition-colors flex items-center gap-2">
                <span>开始创建人设</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="btn-press px-6 py-3 rounded-md bg-white border border-zinc-200 text-zinc-700 text-[14px] font-medium hover:bg-zinc-50 transition-colors">
                查看工作台
              </button>
            </Link>
          </div>

          <p className="text-[12px] text-zinc-400 mt-5">完整体验约 5-8 分钟 · 无需注册</p>
        </div>

        {/* 三大能力 - 极简版 */}
        <div className="grid grid-cols-3 gap-12 mb-24">
          {[
            { num: "01", title: "人设算法", desc: "60 套预置规则 · 5 大品类 × 4 客单价 × 3 人群" },
            { num: "02", title: "智能选品", desc: "直连奥特莱斯商城 · 5 维匹配度评分" },
            { num: "03", title: "多平台内容", desc: "小红书 · 抖音 · 视频号 · 朋友圈" },
          ].map((item, i) => (
            <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="text-[12px] font-mono text-zinc-400 mb-2 font-numeric">{item.num}</div>
              <h3 className="text-[16px] font-semibold text-zinc-900 mb-2 tracking-tight">{item.title}</h3>
              <p className="text-[13px] text-zinc-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* 五步流程 - 极简版 */}
        <div className="mb-20">
          <div className="text-center mb-10">
            <div className="text-[11px] font-mono text-zinc-400 mb-2 uppercase tracking-wider">how it works</div>
            <h2 className="text-[28px] font-bold text-zinc-900 tracking-tight">五步打造专属销售账号</h2>
          </div>

          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {[
              { num: 1, label: "选品类" },
              { num: 2, label: "造人设" },
              { num: 3, label: "对竞品" },
              { num: 4, label: "AI 选品" },
              { num: 5, label: "出内容" },
            ].map((step, i, arr) => (
              <div key={step.num} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[14px] font-semibold font-numeric">
                    {step.num}
                  </div>
                  <div className="text-[13px] font-medium text-zinc-900">{step.label}</div>
                </div>
                {i < arr.length - 1 && (
                  <div className="flex-1 h-px mx-2 bg-zinc-200"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 数据 */}
        <div className="grid grid-cols-4 gap-8 py-10 border-t border-zinc-200">
          {[
            { value: "1000+", label: "实名销售员工" },
            { value: "1w+", label: "套人设分身" },
            { value: "4", label: "大社交平台" },
            { value: "5 min", label: "完成账号搭建" },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className="text-[36px] font-bold text-zinc-900 mb-1 tracking-tight font-numeric">{item.value}</div>
              <div className="text-[12px] text-zinc-500">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-200 py-6 text-center">
        <div className="text-[11px] text-zinc-400">
          © 2026 Outman · Powered by Onekey AI
        </div>
      </footer>
    </div>
  );
}
