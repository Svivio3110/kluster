"use client";

import {
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Clock,
  MessageCircle,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function MobileAnalyticsPage() {
  const chats = useStore((s) => s.chats);
  const numbers = useStore((s) => s.numbers);
  const contacts = useStore((s) => s.contacts);
  const open = chats.filter((c) => c.status === "open").length;
  const resolved = chats.filter((c) => c.status === "resolved").length;

  return (
    <div className="flex flex-col bg-white pb-4 dark:bg-ink-950">
      <header className="flex h-14 items-center border-b border-ink-100 px-4 dark:border-ink-800">
        <h1 className="text-lg font-semibold text-ink-900 dark:text-white">Analytics</h1>
      </header>
      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <MobileKpi
            icon={<MessageCircle className="h-4 w-4" />}
            label="Conversations"
            value={chats.length * 27 + 412}
            delta={+18}
          />
          <MobileKpi
            icon={<Users className="h-4 w-4" />}
            label="Contacts"
            value={contacts.length * 8 + 144}
            delta={+9}
          />
          <MobileKpi icon={<Clock className="h-4 w-4" />} label="Avg response" value="4.2m" delta={-12} inverse />
          <MobileKpi icon={<BarChart3 className="h-4 w-4" />} label="Resolution" value="87%" delta={+4} />
        </div>

        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-400">
            Conversations by number
          </p>
          <ul className="mt-3 space-y-3">
            {numbers.map((n) => {
              const count = chats.filter((c) => c.numberId === n.id).length;
              const pct = chats.length > 0 ? Math.round((count / chats.length) * 100) : 0;
              return (
                <li key={n.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink-800 dark:text-ink-200">{n.label}</span>
                    <span className="text-ink-500">
                      {count} chat{count === 1 ? "" : "s"} · {pct}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                    <div
                      className={`h-full bg-${n.color}-500`}
                      style={{ width: `${pct}%`, backgroundColor: tintForColor(n.color) }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-400">
            Status mix
          </p>
          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <Stat label="Open" value={open} tone="text-emerald-600" />
            <Stat label="Pending" value={chats.filter((c) => c.status === "pending").length} tone="text-amber-600" />
            <Stat label="Resolved" value={resolved} tone="text-ink-700 dark:text-ink-300" />
          </div>
        </div>
      </div>
    </div>
  );
}

function tintForColor(token: string): string {
  const map: Record<string, string> = {
    emerald: "#10b981",
    sky: "#0ea5e9",
    amber: "#f59e0b",
    rose: "#f43f5e",
    violet: "#8b5cf6",
    teal: "#14b8a6",
    slate: "#64748b",
    fuchsia: "#d946ef",
  };
  return map[token] ?? "#10b981";
}

function MobileKpi({
  icon,
  label,
  value,
  delta,
  inverse,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  delta: number;
  inverse?: boolean;
}) {
  const positive = inverse ? delta < 0 : delta > 0;
  return (
    <div className="card p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-500 dark:text-ink-400">{label}</p>
        <span className="rounded-md bg-brand-50 p-1.5 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          {icon}
        </span>
      </div>
      <p className="mt-1 text-xl font-semibold text-ink-900 dark:text-white">{value}</p>
      <p
        className={cn(
          "mt-0.5 inline-flex items-center gap-0.5 text-[10px]",
          positive ? "text-emerald-600" : "text-rose-600"
        )}
      >
        {positive ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
        {Math.abs(delta)}%
      </p>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div>
      <p className={`text-2xl font-semibold ${tone}`}>{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-ink-500">{label}</p>
    </div>
  );
}
