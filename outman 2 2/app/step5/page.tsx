"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { Stepper } from "@/components/layout/stepper";
import { aiDisclosureText } from "@/lib/data";
import { getContentForProduct } from "@/lib/content-for-product";
import { downloadExportPack, readExportInput } from "@/lib/export-pack";
import { downloadExportDocument } from "@/lib/export-document";
import { readSelectedProduct, type SelectedProduct } from "@/lib/selected-product";
import { ProductGlyph } from "@/components/persona-glyphs";
import { cn } from "@/lib/utils";
import {
  Copy, RefreshCw, Edit3, ShieldCheck, Sparkles,
  ArrowLeft, Download, Share2, RotateCcw, Check,
  FileText, Image as ImageIcon, ShoppingBag, MessageCircle
} from "lucide-react";

const steps = [
  { id: 1, label: "选品类" },
  { id: 2, label: "造人设" },
  { id: 3, label: "对竞品" },
  { id: 4, label: "AI 选品" },
  { id: 5, label: "出内容" },
];

const platforms = [
  { id: "xiaohongshu", name: "小红书", short: "XHS" },
  { id: "douyin", name: "抖音", short: "DY" },
  { id: "wechat", name: "朋友圈", short: "WX" },
  { id: "shipinhao", name: "视频号", short: "SPH" },
];

export default function Step5Page() {
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<SelectedProduct | null>(null);
  const [content, setContent] = useState(() => getContentForProduct(readSelectedProduct()));
  const [activePlatform, setActivePlatform] = useState("xiaohongshu");
  const [showExport, setShowExport] = useState(false);
  const [copied, setCopied] = useState(false);
  const [xhsCoverUrl, setXhsCoverUrl] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [docExportLoading, setDocExportLoading] = useState(false);
  const [docExportError, setDocExportError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const product = readSelectedProduct();
      setSelectedProduct(product);
      setContent(getContentForProduct(product));
      try {
        const raw =
          typeof window !== "undefined" ? sessionStorage.getItem("outman_step5_cover_xhs") : null;
        if (raw) {
          const o = JSON.parse(raw) as { url?: string; productId?: string };
          if (o.productId === product.id && typeof o.url === "string" && o.url.trim()) {
            setXhsCoverUrl(o.url.trim());
          } else {
            setXhsCoverUrl(null);
          }
        }
      } catch {
        setXhsCoverUrl(null);
      }
      setLoading(false);
    }, 2000);
    return () => clearTimeout(t);
  }, []);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadPack = async () => {
    setDownloadLoading(true);
    setDownloadError(null);
    try {
      await downloadExportPack(readExportInput(xhsCoverUrl));
    } catch {
      setDownloadError("打包失败，请稍后重试");
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleExportDocument = () => {
    setDocExportLoading(true);
    setDocExportError(null);
    try {
      downloadExportDocument(readExportInput(xhsCoverUrl));
    } catch {
      setDocExportError("文档导出失败，请稍后重试");
    } finally {
      setDocExportLoading(false);
    }
  };

  const handleGenerateXhsCover = async () => {
    setCoverLoading(true);
    setCoverError(null);
    try {
      const res = await fetch("/api/content/cover-image", {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          platform: "xiaohongshu",
          productName: selectedProduct?.name ?? readSelectedProduct().name,
          title: content.xiaohongshu.title,
          body: content.xiaohongshu.body,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        hint?: string;
        url?: string;
      };
      if (!res.ok) {
        setCoverError([data.error, data.hint].filter(Boolean).join(" · ") || "生成失败");
        return;
      }
      if (typeof data.url === "string" && data.url.trim()) {
        setXhsCoverUrl(data.url.trim());
        try {
          if (typeof window !== "undefined") {
            const pid = selectedProduct?.id ?? readSelectedProduct().id;
            sessionStorage.setItem(
              "outman_step5_cover_xhs",
              JSON.stringify({ url: data.url.trim(), productId: pid, at: Date.now() })
            );
          }
        } catch {
          /* ignore */
        }
      } else {
        setCoverError("未返回图片地址");
      }
    } catch {
      setCoverError("网络异常，请稍后重试");
    } finally {
      setCoverLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-transparent">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <TopBar title="内容生成" description="第 5 步 / 共 5 步" />
          <Stepper steps={steps} current={5} />
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6">
              <Sparkles className="w-7 h-7 text-white animate-pulse" />
            </div>
            <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">生成多平台内容</h2>
            <p className="text-[13px] text-zinc-500 mt-2">小红书 · 抖音 · 朋友圈 · 视频号</p>
            <div className="mt-6 w-48 h-0.5 bg-zinc-100 rounded-full overflow-hidden">
              <div className="h-full bg-zinc-900 rounded-full shimmer"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 导出页
  if (showExport) {
    return (
      <div className="flex min-h-screen bg-transparent">
        <Sidebar />

        <main className="flex-1 flex flex-col">
          <TopBar title="完成" description="所有素材已就位" />
          <Stepper steps={steps} current={6} />

          <div className="flex-1 px-8 py-10 max-w-4xl mx-auto w-full">
            {/* 成功标识 - 极简版 */}
            <div className="text-center mb-12 animate-slide-up">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 mb-6">
                <Check className="w-7 h-7 text-white" strokeWidth={3} />
              </div>
              <h1 className="text-[36px] font-bold text-zinc-900 tracking-tight mb-3">人设矩阵已就位</h1>
              <p className="text-[14px] text-zinc-500 leading-relaxed max-w-md mx-auto">
                你的「成分顾问」人设方案 + 商品推荐 + 多平台内容已打包,可直接下载使用
              </p>
            </div>

            {/* 资料包 - 极简列表 */}
            <div className="mb-8">
              <h2 className="text-[14px] font-semibold text-zinc-900 mb-4 tracking-tight">资料包内容</h2>
              <div className="rounded-xl bg-white border border-zinc-200 overflow-hidden">
                {[
                  { icon: FileText, title: "人设档案", desc: "6 维档案 + 候选 + 算法依据", format: "PDF", size: "248 KB" },
                  { icon: ImageIcon, title: "装修素材包", desc: "头像方向 + 昵称 + 简介", format: "ZIP", size: "1.2 MB" },
                  { icon: Sparkles, title: "竞品对标报告", desc: "TOP 10 账号 + 差异化分析", format: "PDF", size: "186 KB" },
                  { icon: ShoppingBag, title: "商品推荐表", desc: "5 款主推 + 匹配度 + 理由", format: "XLSX", size: "92 KB" },
                  { icon: MessageCircle, title: "内容素材包", desc: "4 平台 · 9 条内容", format: "ZIP", size: "856 KB" },
                ].map((item, i, arr) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 transition-colors",
                      i !== arr.length - 1 && "border-b border-zinc-100"
                    )}
                  >
                    <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-4 h-4 text-zinc-700" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-semibold text-zinc-900">{item.title}</div>
                      <div className="text-[12px] text-zinc-500 mt-0.5">{item.desc}</div>
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400 flex-shrink-0">{item.format}</div>
                    <div className="text-[11px] font-mono text-zinc-400 font-numeric flex-shrink-0 w-16 text-right">{item.size}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 导出操作：ZIP 完整包 + 单文档 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <button
                type="button"
                onClick={handleDownloadPack}
                disabled={downloadLoading || docExportLoading}
                className={cn(
                  "rounded-xl bg-zinc-900 text-white py-4 btn-press hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 font-semibold",
                  downloadLoading && "opacity-70 cursor-wait"
                )}
              >
                <Download className={cn("w-4 h-4", downloadLoading && "animate-pulse")} strokeWidth={2.5} />
                <span className="text-[14px]">{downloadLoading ? "正在打包…" : "一键下载完整包"}</span>
              </button>
              <button
                type="button"
                onClick={handleExportDocument}
                disabled={downloadLoading || docExportLoading}
                className={cn(
                  "rounded-xl bg-white text-zinc-900 py-4 btn-press border-2 border-zinc-900 hover:bg-zinc-50 transition-colors flex items-center justify-center gap-2 font-semibold shadow-[0_1px_0_rgba(0,0,0,0.04)]",
                  docExportLoading && "opacity-70 cursor-wait"
                )}
              >
                <FileText className={cn("w-4 h-4", docExportLoading && "animate-pulse")} strokeWidth={2.5} />
                <span className="text-[14px]">{docExportLoading ? "正在生成…" : "一键导出文档"}</span>
              </button>
            </div>
            {(downloadError || docExportError) && (
              <p className="text-[12px] text-red-600 mb-3 -mt-1">
                {downloadError || docExportError}
              </p>
            )}

            {/* 辅助操作 */}
            <div className="grid grid-cols-3 gap-2 mb-12">
              <button className="rounded-md bg-white border border-zinc-200 py-2.5 btn-press hover:border-zinc-300 transition-colors flex items-center justify-center gap-2">
                <Share2 className="w-3.5 h-3.5 text-zinc-600" strokeWidth={2} />
                <span className="text-[12px] font-medium text-zinc-700">分享</span>
              </button>
              <button
                onClick={() => setShowExport(false)}
                className="rounded-md bg-white border border-zinc-200 py-2.5 btn-press hover:border-zinc-300 transition-colors flex items-center justify-center gap-2"
              >
                <Edit3 className="w-3.5 h-3.5 text-zinc-600" strokeWidth={2} />
                <span className="text-[12px] font-medium text-zinc-700">返回修改</span>
              </button>
              <Link href="/step1">
                <button className="w-full rounded-md bg-white border border-zinc-200 py-2.5 btn-press hover:border-zinc-300 transition-colors flex items-center justify-center gap-2">
                  <RotateCcw className="w-3.5 h-3.5 text-zinc-600" strokeWidth={2} />
                  <span className="text-[12px] font-medium text-zinc-700">再生成</span>
                </button>
              </Link>
            </div>

            {/* 使用引导 - 极简版 */}
            <div className="pt-8 border-t border-zinc-200">
              <h3 className="text-[14px] font-semibold text-zinc-900 mb-4 tracking-tight">接下来怎么用</h3>
              <div className="space-y-3">
                {[
                  "解压后查看「人设档案」,熟悉你的人设方向",
                  "用装修素材包给微信 / 小红书 / 抖音账号做主页装修",
                  "主页按平台要求写好身份与利益相关说明（用语尽量自然）",
                  "用内容素材包发布第一波内容,开启账号运营",
                ].map((s, i) => (
                  <div key={i} className="flex gap-3 text-[13px]">
                    <span className="text-[11px] font-mono text-zinc-400 w-5 flex-shrink-0 mt-0.5 font-numeric">0{i + 1}</span>
                    <span className="text-zinc-700 leading-relaxed">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 内容生成页
  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />

      <main className="flex-1 flex flex-col">
        <TopBar title="内容生成" description="第 5 步 / 共 5 步" />
        <Stepper steps={steps} current={5} />

        <div className="flex-1 px-8 py-10 max-w-5xl mx-auto w-full">
          {/* 顶部商品提醒 - 极简版 */}
          <div className="mb-8 flex items-center justify-between pb-6 border-b border-zinc-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center">
                <ProductGlyph
                  glyph={selectedProduct?.glyph ?? "droplet"}
                  className="w-6 h-6 text-zinc-500"
                />
              </div>
              <div>
                <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">为商品生成</div>
                <div className="text-[16px] font-semibold text-zinc-900 mt-0.5">{selectedProduct?.name ?? "—"}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[24px] font-bold text-emerald-600 font-numeric">
                {selectedProduct?.matchScore ?? "—"}
              </div>
              <div className="text-[11px] text-zinc-500">匹配度</div>
            </div>
          </div>

          {/* 平台 Tab - segmented control */}
          <div className="inline-flex p-1 rounded-lg bg-zinc-100 mb-6">
            {platforms.map((p) => (
              <button
                key={p.id}
                onClick={() => setActivePlatform(p.id)}
                className={cn(
                  "btn-press px-4 py-1.5 rounded-md text-[13px] font-medium transition-all",
                  activePlatform === p.id
                    ? "bg-white text-zinc-900 shadow-subtle"
                    : "text-zinc-600 hover:text-zinc-900"
                )}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* 内容卡 */}
          <div className="rounded-xl bg-white border border-zinc-200 overflow-hidden mb-6">
            {/* 小红书 */}
            {activePlatform === "xiaohongshu" && (
              <div className="animate-fade-in p-6">
                <div className="grid grid-cols-5 gap-6">
                  <div className="col-span-2 flex flex-col gap-3">
                    <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gradient-to-br from-blue-50 via-cyan-50 to-rose-50">
                      {coverLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/60 backdrop-blur-[2px] z-10">
                          <RefreshCw className="w-8 h-8 text-zinc-400 animate-spin" strokeWidth={2} />
                          <span className="text-[12px] text-zinc-500">配图生成中…</span>
                        </div>
                      ) : null}
                      {xhsCoverUrl ? (
                        <img
                          src={xhsCoverUrl}
                          alt="笔记封面配图"
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <ProductGlyph
                            glyph={content.xiaohongshu.coverGlyph}
                            className="w-20 h-20 text-zinc-400"
                          />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={coverLoading}
                      onClick={handleGenerateXhsCover}
                      className={cn(
                        "w-full rounded-lg border border-zinc-200 bg-white py-2.5 text-[13px] font-medium text-zinc-900 btn-press hover:border-zinc-300 transition-colors",
                        coverLoading && "opacity-70 cursor-wait"
                      )}
                    >
                      {coverLoading ? "生成中…" : xhsCoverUrl ? "重新生成配图" : "生成配图"}
                    </button>
                    {coverError && (
                      <p className="text-[11px] text-red-600 leading-relaxed">{coverError}</p>
                    )}
                  </div>
                  <div className="col-span-3">
                    <h3 className="text-[18px] font-bold text-zinc-900 mb-4 leading-snug tracking-tight">
                      {content.xiaohongshu.title}
                    </h3>
                    <p className="text-[13px] text-zinc-700 leading-relaxed whitespace-pre-line mb-4">
                      {content.xiaohongshu.body}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {content.xiaohongshu.tags.map((t, i) => (
                        <span key={i} className="text-[11px] text-rose-600">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 抖音 */}
            {activePlatform === "douyin" && (
              <div className="animate-fade-in p-6">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-zinc-100">
                  <span className="text-[11px] font-mono text-zinc-900 font-semibold">{content.douyin.duration}</span>
                  <span className="text-zinc-300">·</span>
                  <span className="text-[11px] text-zinc-500">{content.douyin.bgm}</span>
                </div>

                <div className="mb-5">
                  <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-2">开场钩子</div>
                  <p className="text-[15px] font-semibold text-zinc-900">{content.douyin.hook}</p>
                </div>

                <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-3">分镜脚本</div>
                <div className="space-y-3">
                  {content.douyin.scenes.map((s, i) => (
                    <div key={i} className="flex gap-3 text-[13px]">
                      <span className="text-[11px] font-mono text-zinc-400 w-6 flex-shrink-0 mt-0.5 font-numeric">0{i + 1}</span>
                      <span className="text-zinc-700 leading-relaxed">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 朋友圈：文 + 图（配图接口预留） */}
            {activePlatform === "wechat" && (
              <div className="animate-fade-in p-6 space-y-5">
                <p className="text-[12px] text-zinc-500">
                  每条为「文案 + 配图」结构；右侧为配图占位，后续可接入 AI 生图接口。
                </p>
                {[content.wechat.style1, content.wechat.style2, content.wechat.style3].map(
                  (s, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-zinc-100 bg-zinc-50/30 p-4"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[11px] font-mono text-zinc-400">0{i + 1}</span>
                        <span className="text-[11px] text-zinc-500">·</span>
                        <span className="text-[11px] font-semibold text-zinc-700">{s.tag}</span>
                      </div>
                      <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:gap-5">
                        <p className="text-[13px] text-zinc-800 leading-relaxed md:flex-1 md:min-w-0">
                          {s.text}
                        </p>
                        {/* 配图占位：与 /api/... 生图对接时替换为 <img /> 或背景图 */}
                        <div
                          className="relative shrink-0 w-full max-w-[220px] md:w-[200px] mx-auto md:mx-0"
                          aria-label="朋友圈配图占位"
                        >
                          <div className="aspect-square w-full rounded-xl border border-dashed border-zinc-300 bg-white flex flex-col items-center justify-center gap-2 px-3 text-center">
                            <ImageIcon className="w-7 h-7 text-zinc-300" strokeWidth={1.5} />
                            <span className="text-[11px] font-medium text-zinc-500">配图位</span>
                            <span className="text-[10px] text-zinc-400 leading-snug">
                              文+图预览
                              <br />
                              生成接口预留
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 视频号 */}
            {activePlatform === "shipinhao" && (
              <div className="animate-fade-in p-6">
                <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-3">短文案 · 30-60 秒视频</div>
                <p className="text-[15px] text-zinc-900 leading-relaxed">{content.shipinhao.text}</p>
              </div>
            )}

            {/* 操作栏 */}
            <div className="border-t border-zinc-100 px-5 py-3 flex items-center justify-between bg-zinc-50/50">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <ShieldCheck className="w-3 h-3 text-emerald-500" strokeWidth={2.5} />
                <span>已通过合规检查</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className="btn-press px-2.5 py-1 rounded-md hover:bg-white text-[12px] text-zinc-600 font-medium flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" strokeWidth={3} /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "已复制" : "复制"}</span>
                </button>
                <button className="btn-press px-2.5 py-1 rounded-md hover:bg-white text-[12px] text-zinc-600 font-medium flex items-center gap-1.5 transition-colors">
                  <Edit3 className="w-3 h-3" />
                  <span>编辑</span>
                </button>
                <button className="btn-press px-2.5 py-1 rounded-md hover:bg-white text-[12px] text-zinc-600 font-medium flex items-center gap-1.5 transition-colors">
                  <RefreshCw className="w-3 h-3" />
                  <span>重新生成</span>
                </button>
              </div>
            </div>
          </div>

          {/* 换人设 - 极简版 */}
          <button className="w-full rounded-xl bg-white border border-zinc-200 px-5 py-3.5 btn-press hover:border-zinc-300 transition-colors flex items-center justify-between mb-8 group">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-zinc-600" strokeWidth={2} />
              <span className="text-[13px] font-medium text-zinc-900">换一个人设看看对比</span>
            </div>
            <span className="text-[11px] text-zinc-500 group-hover:text-zinc-700 transition-colors">体验同商品 + 不同人设的内容差异 →</span>
          </button>

          {/* 按钮组 */}
          <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
            <Link href="/step4">
              <button className="flex items-center gap-1.5 px-3 py-2 text-[13px] text-zinc-500 hover:text-zinc-900 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
                <span>上一步</span>
              </button>
            </Link>
            <button
              onClick={() => setShowExport(true)}
              className="btn-press flex items-center gap-2 px-5 py-2.5 rounded-md text-[13px] font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-colors"
            >
              <span>完成 · 打包导出</span>
              <Download className="w-3.5 h-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
