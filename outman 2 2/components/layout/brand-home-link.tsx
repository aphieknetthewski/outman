"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

/** 全站统一：点击 Logo + Outman 返回首页 */
export function BrandHomeLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="返回首页"
      className={cn(
        "inline-flex items-center gap-3.5 rounded-xl p-0.5 -m-0.5 hover:bg-zinc-100/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2",
        className
      )}
    >
      <div className="w-[45px] h-[45px] rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
        <span className="text-white font-bold text-[22px] leading-none tracking-tight">O</span>
      </div>
      <span className="text-[21px] font-semibold text-zinc-900 tracking-tight leading-tight">Outman</span>
    </Link>
  );
}
