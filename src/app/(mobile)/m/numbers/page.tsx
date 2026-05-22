"use client";

import Link from "next/link";
import { MessageCircle, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatPhone, labelColor } from "@/lib/utils";

export default function MobileNumbersPage() {
  const numbers = useStore((s) => s.numbers);
  const chats = useStore((s) => s.chats);
  return (
    <div className="flex flex-col bg-white pb-4 dark:bg-ink-950">
      <header className="flex h-14 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
        <h1 className="text-lg font-semibold text-ink-900 dark:text-white">Numbers</h1>
        <Link
          href="/numbers"
          className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-medium text-white"
        >
          <Plus className="h-3 w-3" /> Connect
        </Link>
      </header>
      <ul className="flex-1 overflow-y-auto">
        {numbers.map((n) => {
          const c = labelColor(n.color);
          const chatCount = chats.filter((ch) => ch.numberId === n.id).length;
          return (
            <li key={n.id}>
              <div className="flex items-center gap-3 border-b border-ink-50 px-4 py-3 dark:border-ink-800/60">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg text-white", c.dot)}>
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900 dark:text-white">{n.label}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400 font-mono">{formatPhone(n.phone)}</p>
                  <p className="text-[10px] text-ink-400 mt-0.5">
                    {chatCount} chat{chatCount === 1 ? "" : "s"} · quality {n.qualityRating}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium",
                    n.status === "connected"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-ink-100 text-ink-600"
                  )}
                >
                  {n.status}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="px-4 pt-4 text-center text-[10px] text-ink-400">
        Need fine-grained control? Open the desktop dashboard for the full Numbers manager.
      </p>
    </div>
  );
}
