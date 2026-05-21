"use client";

import { Bell, Search } from "lucide-react";

interface TopBarProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function TopBar({ title, description, action }: TopBarProps) {
  return (
    <header className="h-16 bg-white border-b border-zinc-200 px-8 flex items-center justify-between sticky top-0 z-30">
      <div>
        {title && <h1 className="text-[15px] font-semibold text-zinc-900 tracking-tight">{title}</h1>}
        {description && <p className="text-[12px] text-zinc-500 mt-0.5">{description}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" strokeWidth={2} />
          <input
            type="text"
            placeholder="搜索"
            className="w-64 pl-9 pr-3 py-2 rounded-md bg-zinc-50 border border-transparent focus:border-zinc-300 focus:bg-white outline-none text-[13px] transition-all placeholder:text-zinc-400"
          />
        </div>

        <button className="relative w-9 h-9 rounded-md hover:bg-zinc-50 flex items-center justify-center btn-press">
          <Bell className="w-4 h-4 text-zinc-600" strokeWidth={2} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
        </button>

        {action}
      </div>
    </header>
  );
}
