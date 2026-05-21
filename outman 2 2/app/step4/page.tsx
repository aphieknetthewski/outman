"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Stepper } from "@/components/layout/stepper";
import { sampleProducts } from "@/lib/data";
import { readSelectedProduct, saveSelectedProduct } from "@/lib/selected-product";
import { ProductGlyph } from "@/components/persona-glyphs";
import { cn } from "@/lib/utils";
import { Check, RefreshCw, ShoppingBag, ArrowRight, ArrowLeft, Info } from "lucide-react";

const steps = [
  { id: 1, label: "选品类" },
  { id: 2, label: "造人设" },
  { id: 3, label: "对竞品" },
  { id: 4, label: "AI 选品" },
  { id: 5, label: "出内容" },
];

export default function Step4Page() {
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAlgo, setShowAlgo] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (loading) return;
    const saved = readSelectedProduct();
    setSelectedId(saved.id);
  }, [loading]);

  const persistAndGoStep5 = () => {
    const p = sampleProducts.find((x) => x.id === selectedId);
    if (p) saveSelectedProduct(p);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-transparent">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <TopBar title="AI 选品" description="第 4 步 / 共 5 步" />
          <Stepper steps={steps} current={4} />
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6">
              <ShoppingBag className="w-7 h-7 text-white animate-pulse" />
            </div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">AI 选品中</h2>
            <p className="text-[13px] text-zinc-500 mt-2">从好物池里按你的人设标签做匹配</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar title="AI 选品" description="第 4 步 / 共 5 步" />
        <Stepper steps={steps} current={4} />

        <div className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">
          {/* 头部 */}
          <div className="mb-8 flex items-end justify-between animate-fade-in">
            <div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-2">今日推荐</div>
              <h1 className="text-[28px] font-bold text-zinc-900 tracking-tight">
                为「成分顾问」推荐 <span className="font-numeric">5</span> 款主推商品
              </h1>
              <p className="text-[13px] text-zinc-500 mt-2">基于人设标签 × 商品标签智能匹配 · 选择 1 款生成内容</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAlgo(!showAlgo)}
                className="btn-press px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-zinc-700 text-[12px] font-medium hover:border-zinc-300 transition-colors flex items-center gap-1.5"
              >
                <Info className="w-3 h-3" />
                <span>算法说明</span>
              </button>
              <button className="btn-press px-3 py-1.5 rounded-md bg-white border border-zinc-200 text-zinc-700 text-[12px] font-medium hover:border-zinc-300 transition-colors flex items-center gap-1.5">
                <RefreshCw className="w-3 h-3" />
                <span>换一批</span>
              </button>
            </div>
          </div>

          {/* 算法说明 - 折叠 */}
          {showAlgo && (
            <div className="mb-6 rounded-xl bg-white border border-zinc-200 p-5 animate-fade-in">
              <h3 className="text-[13px] font-semibold text-zinc-900 mb-3">匹配度算法权重</h3>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { label: "品类", value: 30 },
                  { label: "价格", value: 25 },
                  { label: "人群", value: 20 },
                  { label: "热度", value: 15 },
                  { label: "折扣", value: 10 },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-[12px] text-zinc-600">{item.label}</span>
                      <span className="text-[12px] font-semibold text-zinc-900 font-numeric">{item.value}%</span>
                    </div>
                    <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
                      <div className="h-full bg-zinc-900 rounded-full" style={{ width: `${item.value * 3}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 商品列表 - 极简表格风 */}
          <div className="rounded-xl bg-white border border-zinc-200 overflow-hidden mb-8">
            {sampleProducts.map((p, i) => (
              <div
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={cn(
                  "relative flex items-center gap-5 px-5 py-4 cursor-pointer transition-colors group",
                  i !== sampleProducts.length - 1 && "border-b border-zinc-100",
                  selectedId === p.id ? "bg-zinc-50" : "hover:bg-zinc-50/50"
                )}
              >
                {/* 序号 */}
                <div className="text-[11px] font-mono text-zinc-400 w-7 font-numeric">{String(i + 1).padStart(2, '0')}</div>

                {/* 图片 */}
                <div className="w-14 h-14 rounded-lg bg-zinc-100 flex items-center justify-center flex-shrink-0">
                  <ProductGlyph glyph={p.glyph} className="w-6 h-6 text-zinc-500" />
                </div>

                {/* 信息 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-[11px] text-zinc-400">{p.brand}</span>
                  </div>
                  <div className="text-[14px] font-semibold text-zinc-900 leading-snug mb-1.5">{p.name}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.reasons.map((r, j) => (
                      <span key={j} className="text-[11px] text-zinc-500">· {r}</span>
                    ))}
                  </div>
                </div>

                {/* 价格 */}
                <div className="text-right flex-shrink-0">
                  <div className="text-[16px] font-bold text-zinc-900 font-numeric">¥{p.outletsPrice}</div>
                  <div className="text-[11px] text-zinc-400 line-through font-numeric">¥{p.originalPrice}</div>
                </div>

                {/* 折扣 */}
                <div className="text-[11px] text-rose-600 font-semibold font-numeric flex-shrink-0 w-12 text-right">
                  -{p.discount}%
                </div>

                {/* 匹配度 */}
                <div className="flex-shrink-0 w-14">
                  <div className="flex items-baseline gap-0.5">
                    <span className={cn(
                      "text-[16px] font-bold font-numeric",
                      p.matchScore >= 90 ? "text-emerald-600" :
                      p.matchScore >= 85 ? "text-blue-600" :
                      "text-amber-600"
                    )}>
                      {p.matchScore}
                    </span>
                    <span className="text-[10px] text-zinc-400">/100</span>
                  </div>
                  <div className="text-[10px] text-zinc-400">匹配度</div>
                </div>

                {/* 选中标识 */}
                <div className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all",
                  selectedId === p.id
                    ? "bg-zinc-900"
                    : "bg-zinc-100 group-hover:bg-zinc-200"
                )}>
                  {selectedId === p.id && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
              </div>
            ))}
          </div>

          {/* 按钮组 */}
          <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
            <Link href="/step3">
              <button className="flex items-center gap-1.5 px-3 py-2 text-[13px] text-zinc-500 hover:text-zinc-900 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>上一步</span>
              </button>
            </Link>
            <Link
              href={selectedId ? "/step5" : "#"}
              onClick={(e) => {
                if (!selectedId) {
                  e.preventDefault();
                  return;
                }
                persistAndGoStep5();
              }}
            >
              <button
                disabled={!selectedId}
                className={cn(
                  "btn-press flex items-center gap-2 px-5 py-2.5 rounded-md text-[13px] font-medium transition-all",
                  selectedId
                    ? "bg-zinc-900 text-white hover:bg-zinc-800"
                    : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                )}
              >
                <span>{selectedId ? "下一步 · 生成内容" : "请选择 1 款商品"}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
