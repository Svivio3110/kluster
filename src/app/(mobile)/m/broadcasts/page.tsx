"use client";

import Link from "next/link";
import { ChevronRight, Megaphone, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatRelativeTime } from "@/lib/utils";

const statusStyles = {
  draft: "bg-ink-100 text-ink-700",
  scheduled: "bg-sky-50 text-sky-700",
  sending: "bg-amber-50 text-amber-700",
  sent: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
};

export default function MobileBroadcastsPage() {
  const broadcasts = useStore((s) => s.broadcasts);
  return (
    <div className="flex flex-col bg-white pb-2 dark:bg-ink-950">
      <header className="flex h-14 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
        <h1 className="text-lg font-semibold text-ink-900 dark:text-white">Broadcasts</h1>
        <Link
          href="/broadcasts"
          className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-medium text-white"
        >
          <Plus className="h-3 w-3" /> New
        </Link>
      </header>
      <ul className="flex-1 overflow-y-auto">
        {broadcasts.map((b) => (
          <li key={b.id}>
            <Link
              href={`/broadcasts`}
              className="flex items-center gap-3 border-b border-ink-50 px-4 py-3 dark:border-ink-800/60 active:bg-ink-50 dark:active:bg-ink-800/30"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300">
                <Megaphone className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{b.name}</p>
                <p className="truncate text-xs text-ink-500 dark:text-ink-400">
                  {b.stats.audience} contacts · {b.stats.delivered} delivered ·{" "}
                  {formatRelativeTime(b.sentAt ?? b.scheduledAt ?? b.createdAt)} ago
                </p>
                <span className={cn("mt-1 inline-block badge", statusStyles[b.status])}>{b.status}</span>
              </div>
              <ChevronRight className="h-4 w-4 text-ink-400" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
