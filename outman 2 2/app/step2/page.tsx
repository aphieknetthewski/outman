"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Stepper } from "@/components/layout/stepper";
import { samplePersona } from "@/lib/data";
import type { PersonaPayload } from "@/lib/persona-merge";
import { DimensionGlyph, AvatarPresetGlyph } from "@/components/persona-glyphs";
import { cn } from "@/lib/utils";
import { Check, RefreshCw, Info, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";

const steps = [
  { id: 1, label: "选品类" },
  { id: 2, label: "造人设" },
  { id: 3, label: "对竞品" },
  { id: 4, label: "AI 选品" },
  { id: 5, label: "出内容" },
];

const AVATAR_OPTIONS = [
  { type: "真人", desc: "侧脸 / 轮廓", preset: "photo" as const, apiType: "portrait_side" as const },
  { type: "抽象", desc: "插画 / 艺术风格", preset: "abstract" as const, apiType: "abstract_art" as const },
  { type: "场景", desc: "大海 / 草原 / 山川", preset: "scene" as const, apiType: "nature_scene" as const },
];

export default function Step2Page() {
  const [loading, setLoading] = useState(true);
  const [persona, setPersona] = useState<PersonaPayload>(() =>
    JSON.parse(JSON.stringify(samplePersona)) as PersonaPayload
  );
  const [swapLoading, setSwapLoading] = useState(false);
  const [swapError, setSwapError] = useState<string | null>(null);
  const [selectedNickname, setSelectedNickname] = useState<number | null>(null);
  const [selectedBio, setSelectedBio] = useState<number | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<number | null>(null);
  const [avatarUrls, setAvatarUrls] = useState<
    Partial<Record<(typeof AVATAR_OPTIONS)[number]["preset"], string>>
  >({});
  const [avatarGenLoading, setAvatarGenLoading] = useState(false);
  const [avatarGenError, setAvatarGenError] = useState<string | null>(null);
  const [avatarSlotErrors, setAvatarSlotErrors] = useState<
    Partial<Record<(typeof AVATAR_OPTIONS)[number]["preset"], string>>
  >({});
  const [showReasoning, setShowReasoning] = useState(false);
  /** 只应用「最新发起」的人设 headline 请求结果，避免 initial 慢请求覆盖用户多次「换一个」 */
  const headlineGenRef = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(t);
  }, []);

  const handleSwapHeadline = async () => {
    const gen = ++headlineGenRef.current;
    setSwapLoading(true);
    setSwapError(null);
    try {
      let step1: Record<string, unknown> | undefined;
      try {
        const raw = typeof window !== "undefined" ? sessionStorage.getItem("outman_step1") : null;
        if (raw) step1 = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        /* ignore */
      }
      const res = await fetch("/api/persona/headline", {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ step1, variant: "swap", nonce: Date.now() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        detail?: string;
        name?: string;
        positioning?: string;
      };
      if (gen !== headlineGenRef.current) return;
      if (!res.ok) {
        const msg = [data.error, data.detail].filter(Boolean).join(" · ") || "请求失败";
        setSwapError(msg);
        return;
      }
      if (typeof data.name === "string" && typeof data.positioning === "string") {
        const name = data.name;
        const positioning = data.positioning;
        setPersona((p) => ({ ...p, name, positioning }));
      } else {
        setSwapError("未返回名称或定位");
      }
    } catch {
      if (gen === headlineGenRef.current) {
        setSwapError("网络异常，请稍后重试");
      }
    } finally {
      if (gen === headlineGenRef.current) {
        setSwapLoading(false);
      }
    }
  };

  const handleAvatarPreview = async () => {
    setAvatarGenLoading(true);
    setAvatarGenError(null);
    setAvatarSlotErrors({});
    setAvatarUrls({});
    try {
      const res = await fetch("/api/avatar/preview", {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: persona.name,
          positioning: persona.positioning,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        images?: Partial<Record<"photo" | "abstract" | "scene", string | null>>;
        errors?: Partial<Record<"photo" | "abstract" | "scene", string>>;
      };
      const next: Partial<Record<"photo" | "abstract" | "scene", string>> = {};
      if (data.images) {
        for (const k of ["photo", "abstract", "scene"] as const) {
          const u = data.images[k];
          if (typeof u === "string" && u.trim()) next[k] = u.trim();
        }
      }
      setAvatarUrls(next);
      if (data.errors && typeof data.errors === "object") {
        setAvatarSlotErrors(data.errors);
      }
      if (!res.ok) {
        setAvatarGenError(data.error || "生成失败，请查看各格提示或稍后重试");
        return;
      }
    } catch {
      setAvatarGenError("网络异常，请稍后重试");
    } finally {
      setAvatarGenLoading(false);
    }
  };

  const persistChosenAvatar = (
    preset: (typeof AVATAR_OPTIONS)[number]["preset"],
    apiType: (typeof AVATAR_OPTIONS)[number]["apiType"],
    url: string
  ) => {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem(
        "outman_step2_avatar",
        JSON.stringify({ preset, apiType, url, at: Date.now() })
      );
    } catch {
      /* ignore */
    }
  };

  const handleSelectGeneratedAvatar = (slotIdx: number) => {
    const opt = AVATAR_OPTIONS[slotIdx];
    const url = avatarUrls[opt.preset];
    if (!url) return;
    setSelectedAvatar(slotIdx);
    persistChosenAvatar(opt.preset, opt.apiType, url);
  };

  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    const gen = ++headlineGenRef.current;
    void (async () => {
      try {
        let step1: Record<string, unknown> | undefined;
        try {
          const raw =
            typeof window !== "undefined" ? sessionStorage.getItem("outman_step1") : null;
          if (raw) step1 = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          /* ignore */
        }
        const res = await fetch("/api/persona/headline", {
          method: "POST",
          cache: "no-store",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ step1, variant: "initial", nonce: Date.now() }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          name?: string;
          positioning?: string;
        };
        if (cancelled || gen !== headlineGenRef.current) return;
        if (!res.ok) return;
        if (typeof data.name === "string" && typeof data.positioning === "string") {
          const name = data.name;
          const positioning = data.positioning;
          setPersona((p) => ({ ...p, name, positioning }));
        }
      } catch {
        /* 保留本地默认人设文案 */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading]);

  const canNext = selectedNickname !== null && selectedBio !== null && selectedAvatar !== null;

  if (loading) {
    return (
      <div className="flex min-h-screen bg-transparent">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <TopBar title="生成人设方案" description="第 2 步 / 共 5 步" />
          <Stepper steps={steps} current={2} />
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6">
              <Sparkles className="w-7 h-7 text-white animate-pulse" />
            </div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">AI 正在打造人设</h2>
            <p className="text-[13px] text-zinc-500 mt-2">基于 60 套规则库微调</p>
            <div className="mt-8 space-y-2.5 text-[13px] text-zinc-500 min-w-[280px]">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={3} />
                <span>分析品类与人群匹配度</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-900 border-t-transparent animate-spin"></div>
                <span>生成 6 维人设档案</span>
              </div>
              <div className="flex items-center gap-2 opacity-40">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-300"></div>
                <span>合成装修候选包</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar title="选择装修方案" description="第 2 步 / 共 5 步" />
        <Stepper steps={steps} current={2} />

        <div className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">
          {/* 人设大卡 - 极简版 */}
          <div className="rounded-2xl bg-zinc-900 p-8 text-white relative overflow-hidden mb-10 animate-fade-in">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-blue-500/15 to-purple-500/15 rounded-full blur-3xl"></div>

            <div className="relative flex items-end justify-between">
              <div>
                <div className="text-[11px] text-zinc-400 mb-2 font-mono uppercase tracking-wider">你的人设</div>
                <h1 className="text-[40px] font-bold mb-2 tracking-tight">{persona.name}</h1>
                <p className="text-[14px] text-zinc-300 leading-relaxed">{persona.positioning}</p>

                <div className="mt-4 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10">
                  <span className="text-[11px] font-mono text-zinc-300">{persona.code}</span>
                </div>
              </div>
              <button
                type="button"
                disabled={swapLoading}
                onClick={handleSwapHeadline}
                className={cn(
                  "px-3.5 py-1.5 rounded-md bg-white/10 hover:bg-white/15 transition-colors text-[12px] font-medium flex items-center gap-1.5",
                  swapLoading && "opacity-70 cursor-wait"
                )}
              >
                <RefreshCw className={cn("w-3 h-3", swapLoading && "animate-spin")} strokeWidth={2.5} />
                <span>{swapLoading ? "生成中…" : "换一个"}</span>
              </button>
            </div>
          </div>

          {swapError && (
            <p className="text-[13px] text-red-600 mb-6 -mt-4">{swapError}</p>
          )}

          <div className="space-y-10">
            {/* 6 维档案 */}
            <section>
              <div className="flex items-baseline justify-between mb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">人设档案</h2>
                  <p className="text-[13px] text-zinc-500 mt-1">6 个维度的人设方向</p>
                </div>
                <button
                  onClick={() => setShowReasoning(!showReasoning)}
                  className="text-[12px] text-zinc-600 hover:text-zinc-900 flex items-center gap-1 font-medium transition-colors"
                >
                  <Info className="w-3 h-3" />
                  {showReasoning ? "收起" : "查看"}算法依据
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {persona.dimensions.map((d, i) => (
                  <div key={i} className="rounded-xl bg-white border border-zinc-200 p-4">
                    <DimensionGlyph iconKey={d.iconKey} className="mb-2 h-5 w-5 text-zinc-500" />
                    <div className="text-[11px] text-zinc-500 mb-1">{d.label}</div>
                    <div className="text-[13px] font-semibold text-zinc-900 leading-snug">{d.value}</div>
                  </div>
                ))}
              </div>

              {/* 平台权重 */}
              <div className="mt-3 rounded-xl bg-white border border-zinc-200 p-5">
                <div className="text-[11px] text-zinc-500 mb-3 font-medium uppercase tracking-wider">平台权重</div>
                <div className="space-y-2.5">
                  {persona.platformWeight.map((p, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-[13px] text-zinc-700 w-16">{p.name}</span>
                      <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-zinc-900 rounded-full transition-all"
                          style={{ width: `${p.weight}%` }}
                        />
                      </div>
                      <span className="text-[12px] font-semibold text-zinc-900 w-10 text-right font-numeric">{p.weight}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {showReasoning && (
                <div className="mt-3 rounded-xl bg-amber-50 border border-amber-100 p-4 animate-fade-in">
                  <h4 className="text-[12px] font-semibold text-amber-900 mb-2">算法推理依据</h4>
                  <div className="space-y-2 text-[12px] text-amber-800 leading-relaxed">
                    <p>
                      <span className="font-semibold">话术依据 ·</span> 分析小红书美妆类目 TOP 1000 账号,73% 采用闺蜜款话术,平均互动率比专业款高 2.4 倍。
                    </p>
                    <p>
                      <span className="font-semibold">平台依据 ·</span> 美妆类目小红书 + 抖音占 75% 流量集中度。
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* 头像方向 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">头像方向</h2>
                <p className="text-[13px] text-zinc-500 mt-1">
                  三选一 · 点击「生成头像」后预览会直接出现在方框内，再点选其一即可。
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {AVATAR_OPTIONS.map((opt, i) => {
                  const url = avatarUrls[opt.preset];
                  const slotErr = avatarSlotErrors[opt.preset];
                  const hasImage = Boolean(url);
                  return (
                  <button
                    key={opt.preset}
                    type="button"
                    onClick={() => {
                      if (hasImage) {
                        handleSelectGeneratedAvatar(i);
                        return;
                      }
                      setSelectedAvatar(i);
                      try {
                        if (typeof window !== "undefined") {
                          sessionStorage.removeItem("outman_step2_avatar");
                        }
                      } catch {
                        /* ignore */
                      }
                    }}
                    className={cn(
                      "relative rounded-xl p-5 text-center transition-all border bg-white btn-press overflow-hidden",
                      selectedAvatar === i
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="relative w-full aspect-square rounded-lg bg-zinc-50 mb-3 overflow-hidden flex items-center justify-center">
                      {avatarGenLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-50/90">
                          <RefreshCw className="w-5 h-5 text-zinc-400 animate-spin" strokeWidth={2.5} />
                          <span className="text-[11px] text-zinc-500">生成中</span>
                        </div>
                      ) : hasImage ? (
                        <img
                          src={url}
                          alt={`${opt.type}参考`}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : slotErr ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center">
                          <span className="text-[11px] text-zinc-400">未生成</span>
                          <span className="text-[10px] text-red-600 mt-1 line-clamp-3 break-all">
                            {slotErr}
                          </span>
                        </div>
                      ) : (
                        <AvatarPresetGlyph preset={opt.preset} className="w-10 h-10 text-zinc-500" />
                      )}
                    </div>
                    <div className="text-[14px] font-semibold text-zinc-900">{opt.type}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{opt.desc}</div>
                    {hasImage && !avatarGenLoading && (
                      <div className="text-[10px] text-zinc-500 mt-1">
                        {selectedAvatar === i ? "已选用" : "点击选用"}
                      </div>
                    )}
                    {selectedAvatar === i && (
                      <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                      </div>
                    )}
                  </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  disabled={avatarGenLoading}
                  onClick={handleAvatarPreview}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-[13px] font-medium text-zinc-900 btn-press hover:border-zinc-300 transition-colors",
                    avatarGenLoading && "opacity-70 cursor-wait"
                  )}
                >
                  <Sparkles className={cn("w-4 h-4 text-violet-600", avatarGenLoading && "animate-pulse")} />
                  {avatarGenLoading ? "正在生成头像…" : "生成头像"}
                </button>
                {avatarGenError && (
                  <p className="text-[12px] text-red-600 leading-relaxed">{avatarGenError}</p>
                )}
              </div>
            </section>

            {/* 昵称 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">昵称</h2>
                <p className="text-[13px] text-zinc-500 mt-1">三选一</p>
              </div>
              <div className="space-y-2">
                {persona.nicknames.map((n, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedNickname(i)}
                    className={cn(
                      "w-full rounded-xl p-4 text-left transition-all border bg-white btn-press",
                      selectedNickname === i
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[15px] font-semibold text-zinc-900">{n.text}</span>
                      {selectedNickname === i && (
                        <div className="w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                        </div>
                      )}
                    </div>
                    <div className="text-[12px] text-zinc-500">{n.reason}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* 简介 */}
            <section>
              <div className="mb-5">
                <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">简介</h2>
                <p className="text-[13px] text-zinc-500 mt-1">生活化口吻，避免硬广用语</p>
              </div>
              <div className="space-y-2">
                {persona.bios.map((b, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedBio(i)}
                    className={cn(
                      "w-full rounded-xl p-4 text-left transition-all border bg-white btn-press",
                      selectedBio === i
                        ? "border-zinc-900 ring-1 ring-zinc-900"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-[14px] font-medium text-zinc-900 leading-relaxed flex-1">{b.text}</span>
                      {selectedBio === i && (
                        <div className="w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center flex-shrink-0 mt-1">
                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                        </div>
                      )}
                    </div>
                    <div className="text-[12px] text-zinc-500">{b.reason}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* 按钮组 */}
            <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
              <Link href="/step1">
                <button className="flex items-center gap-1.5 px-3 py-2 text-[13px] text-zinc-500 hover:text-zinc-900 transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>上一步</span>
                </button>
              </Link>
              <Link href={canNext ? "/step3" : "#"}>
                <button
                  disabled={!canNext}
                  className={cn(
                    "btn-press flex items-center gap-2 px-5 py-2.5 rounded-md text-[13px] font-medium transition-all",
                    canNext
                      ? "bg-zinc-900 text-white hover:bg-zinc-800"
                      : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                  )}
                >
                  <span>下一步</span>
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
