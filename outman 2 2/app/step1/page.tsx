"use client";

import { useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Stepper } from "@/components/layout/stepper";
import { categories, priceRanges, audiences, cities, ageGroups } from "@/lib/data";
import { CategoryGlyph, AudienceGlyph } from "@/components/persona-glyphs";
import { cn } from "@/lib/utils";
import { Check, ArrowRight } from "lucide-react";

const steps = [
  { id: 1, label: "选品类" },
  { id: 2, label: "造人设" },
  { id: 3, label: "对竞品" },
  { id: 4, label: "AI 选品" },
  { id: 5, label: "出内容" },
];

export default function Step1Page() {
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [audience, setAudience] = useState("");
  const [gender, setGender] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [city, setCity] = useState("");

  const canSubmit = primary && priceRange && audience && gender && ageGroup && city;

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar title="创建人设" description="第 1 步 / 共 5 步" />
        <Stepper steps={steps} current={1} />

        <div className="flex-1 px-8 py-10 max-w-4xl mx-auto w-full">
          <div className="space-y-10 animate-slide-up">
            {/* 主品类 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">主品类</h2>
                <p className="text-[13px] text-zinc-500 mt-1">人设将围绕这个品类构建</p>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setPrimary(cat.id);
                      if (secondary === cat.id) setSecondary("");
                    }}
                    className={cn(
                      "relative rounded-xl p-4 text-left transition-all border bg-white btn-press",
                      primary === cat.id
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="mb-2.5">
                      <CategoryGlyph
                        id={cat.id}
                        className={cn("w-7 h-7", primary === cat.id ? "text-zinc-900" : "text-zinc-500")}
                      />
                    </div>
                    <div className="text-[14px] font-semibold text-zinc-900">{cat.name}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5 leading-tight">{cat.desc}</div>
                    {primary === cat.id && (
                      <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* 副品类 - 可选 */}
            {primary && (
              <section className="animate-fade-in">
                <div className="mb-4">
                  <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">副品类</h2>
                  <p className="text-[13px] text-zinc-500 mt-1">可选 · 加权 30%</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.filter(c => c.id !== primary).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSecondary(secondary === cat.id ? "" : cat.id)}
                      className={cn(
                        "btn-press px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all border",
                        secondary === cat.id
                          ? "bg-zinc-900 border-zinc-900 text-white"
                          : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300"
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <CategoryGlyph
                          id={cat.id}
                          className={cn("w-3.5 h-3.5", secondary === cat.id ? "text-white" : "text-zinc-500")}
                        />
                        <span>{cat.name}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* 客单价 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">目标客单价</h2>
                <p className="text-[13px] text-zinc-500 mt-1">你推荐商品的价格档位</p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {priceRanges.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPriceRange(p.id)}
                    className={cn(
                      "rounded-xl p-4 text-left transition-all border bg-white btn-press",
                      priceRange === p.id
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="text-[15px] font-semibold text-zinc-900 font-numeric">{p.label}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{p.desc}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* 目标人群 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">目标人群</h2>
                <p className="text-[13px] text-zinc-500 mt-1">潜在客户画像</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {audiences.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAudience(a.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl p-4 text-left transition-all border bg-white btn-press",
                      audience === a.id
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-zinc-50">
                      <AudienceGlyph
                        id={a.id}
                        className={cn("w-5 h-5", audience === a.id ? "text-zinc-900" : "text-zinc-500")}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="text-[14px] font-semibold text-zinc-900">{a.label}</div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{a.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 个人信息 - 全下拉/选择 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">你的信息</h2>
                <p className="text-[13px] text-zinc-500 mt-1">用于个性化调整人设方案</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* 性别 */}
                <div>
                  <label className="text-[12px] font-medium text-zinc-700 mb-2 block">性别</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "female", label: "女" },
                      { id: "male", label: "男" },
                    ].map((g) => (
                      <button
                        key={g.id}
                        onClick={() => setGender(g.id)}
                        className={cn(
                          "btn-press h-10 rounded-md text-[13px] font-medium transition-all border",
                          gender === g.id
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                        )}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 年龄段 - 下拉 */}
                <div>
                  <label className="text-[12px] font-medium text-zinc-700 mb-2 block">年龄段</label>
                  <select
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className={cn(
                      "w-full h-10 px-3 rounded-md border text-[13px] outline-none transition-all bg-white cursor-pointer",
                      ageGroup
                        ? "border-zinc-900 text-zinc-900"
                        : "border-zinc-200 text-zinc-400 hover:border-zinc-300"
                    )}
                  >
                    <option value="">请选择</option>
                    {ageGroups.map((a) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                </div>

                {/* 城市 - 下拉 */}
                <div>
                  <label className="text-[12px] font-medium text-zinc-700 mb-2 block">所在城市</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={cn(
                      "w-full h-10 px-3 rounded-md border text-[13px] outline-none transition-all bg-white cursor-pointer",
                      city
                        ? "border-zinc-900 text-zinc-900"
                        : "border-zinc-200 text-zinc-400 hover:border-zinc-300"
                    )}
                  >
                    <option value="">请选择</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* 提交区 */}
            <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
              <Link href="/dashboard">
                <button className="text-[13px] text-zinc-500 hover:text-zinc-900 transition-colors">
                  取消
                </button>
              </Link>
              <Link
                href={canSubmit ? "/step2" : "#"}
                onClick={(e) => {
                  if (!canSubmit) {
                    e.preventDefault();
                    return;
                  }
                  try {
                    sessionStorage.setItem(
                      "outman_step1",
                      JSON.stringify({
                        primary,
                        secondary,
                        priceRange,
                        audience,
                        gender,
                        ageGroup,
                        city,
                      })
                    );
                  } catch {
                    /* ignore quota / private mode */
                  }
                }}
              >
                <button
                  disabled={!canSubmit}
                  className={cn(
                    "btn-press flex items-center gap-2 px-5 py-2.5 rounded-md text-[13px] font-medium transition-all",
                    canSubmit
                      ? "bg-zinc-900 text-white hover:bg-zinc-800"
                      : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                  )}
                >
                  <span>生成人设方案</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
