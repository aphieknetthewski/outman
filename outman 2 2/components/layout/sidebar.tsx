"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandHomeLink } from "@/components/layout/brand-home-link";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Sparkles, Users, ShoppingBag,
  FileText, Settings, HelpCircle,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "工作台", icon: LayoutDashboard },
  { href: "/step1", label: "新建人设", icon: Sparkles, highlight: true },
  { href: "#", label: "我的账号", icon: Users },
  { href: "#", label: "选品库", icon: ShoppingBag },
  { href: "#", label: "内容资产", icon: FileText },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 bg-white border-r border-zinc-200 flex flex-col h-screen sticky top-0">
      {/* Logo → 首页 */}
      <div className="px-5 py-3">
        <BrandHomeLink />
      </div>

      {/* 用户 */}
      <div className="px-3 pt-2 pb-3">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-zinc-50 cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white text-xs font-semibold">
            敏
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium text-zinc-900 truncate">小敏</div>
            <div className="text-[11px] text-zinc-500 truncate">上海 · 美妆组</div>
          </div>
        </div>
      </div>

      {/* 导航 */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href === "/step1" && pathname?.startsWith("/step"));
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors",
                isActive && "bg-zinc-900 text-white",
                !isActive && "text-zinc-700 hover:bg-zinc-50"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
              <span className="font-medium">{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-mono font-medium bg-zinc-100 text-zinc-600">
                  AI
                </span>
              )}
              {item.highlight && isActive && (
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-mono font-medium bg-white/20 text-white">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* 底部 */}
      <div className="px-3 py-3 space-y-0.5 border-t border-zinc-100">
        <Link href="#" className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-zinc-600 hover:bg-zinc-50 transition-colors">
          <Settings className="w-4 h-4" strokeWidth={2} />
          <span>设置</span>
        </Link>
        <Link href="#" className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] text-zinc-600 hover:bg-zinc-50 transition-colors">
          <HelpCircle className="w-4 h-4" strokeWidth={2} />
          <span>帮助</span>
        </Link>

        <div className="px-2 pt-3 mt-1">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="text-zinc-500">AI 调用</span>
            <span className="text-zinc-900 font-medium font-numeric">2,847 / 5,000</span>
          </div>
          <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
            <div className="h-full bg-zinc-900 rounded-full" style={{ width: "57%" }}></div>
          </div>
        </div>
      </div>
    </aside>
  );
}
