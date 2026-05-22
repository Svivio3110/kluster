"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, labelColor } from "@/lib/utils";

export function NumberSwitcher() {
  const numbers = useStore((s) => s.numbers);
  const chats = useStore((s) => s.chats);
  const activeNumberId = useStore((s) => s.activeNumberId);
  const setActiveNumber = useStore((s) => s.setActiveNumber);

  const totalUnread = chats.reduce((acc, c) => acc + c.unread, 0);

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto border-b border-ink-100 px-2 py-2 scrollbar-thin dark:border-ink-800">
      <Pill
        active={activeNumberId === null}
        onClick={() => setActiveNumber(null)}
        color="brand"
        label="All"
        badge={totalUnread}
      />
      {numbers.map((n) => {
        const unread = chats
          .filter((c) => c.numberId === n.id)
          .reduce((acc, c) => acc + c.unread, 0);
        return (
          <Pill
            key={n.id}
            active={activeNumberId === n.id}
            onClick={() => setActiveNumber(n.id)}
            color={n.color}
            label={n.label}
            badge={unread}
            status={n.status}
          />
        );
      })}
      <Link
        href="/numbers"
        className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-full border border-dashed border-ink-300 px-2.5 py-1 text-[11px] font-medium text-ink-500 hover:border-brand-400 hover:text-brand-700 dark:border-ink-700 dark:hover:border-brand-500 dark:hover:text-brand-300"
      >
        <Plus className="h-3 w-3" /> Add
      </Link>
    </div>
  );
}

function Pill({
  active,
  onClick,
  color,
  label,
  badge,
  status,
}: {
  active: boolean;
  onClick: () => void;
  color: string;
  label: string;
  badge: number;
  status?: "connected" | "connecting" | "disconnected" | "expired";
}) {
  const c = labelColor(color);
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition",
        active
          ? cn(c.dot, "text-white")
          : cn(c.bg, c.text, "hover:opacity-80 dark:bg-ink-800 dark:text-ink-300")
      )}
    >
      {status && status !== "connected" && (
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" title={status} />
      )}
      <span>{label}</span>
      {badge > 0 && (
        <span
          className={cn(
            "rounded-full px-1.5 text-[10px] font-semibold",
            active ? "bg-white/30" : "bg-white/70 dark:bg-ink-900/70"
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
