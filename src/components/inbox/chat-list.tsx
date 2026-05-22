"use client";

import { useMemo, useState } from "react";
import { Filter, Pin, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge } from "@/components/ui/badge";
import { PresenceStack } from "@/components/inbox/presence";
import { NumberSwitcher } from "@/components/inbox/number-switcher";
import { useStore } from "@/lib/store";
import { cn, formatRelativeTime, labelColor } from "@/lib/utils";

type FilterKey = "all" | "open" | "pending" | "resolved" | "mine" | "unassigned";

export function ChatList({
  activeChatId,
  onSelect,
}: {
  activeChatId: string | null;
  onSelect: (id: string) => void;
}) {
  const chats = useStore((s) => s.chats);
  const contacts = useStore((s) => s.contacts);
  const labels = useStore((s) => s.labels);
  const numbers = useStore((s) => s.numbers);
  const activeNumberId = useStore((s) => s.activeNumberId);
  const currentUser = useStore((s) => s.currentUser);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return chats
      .filter((c) => {
        if (activeNumberId && c.numberId !== activeNumberId) return false;
        if (filter === "open") return c.status === "open";
        if (filter === "pending") return c.status === "pending";
        if (filter === "resolved") return c.status === "resolved";
        if (filter === "mine") return c.assigneeId === currentUser?.id;
        if (filter === "unassigned") return !c.assigneeId;
        return true;
      })
      .filter((c) => {
        if (!term) return true;
        const contact = contacts.find((x) => x.id === c.contactId);
        const haystack = `${contact?.name ?? ""} ${contact?.phone ?? ""} ${c.lastMessagePreview}`.toLowerCase();
        return haystack.includes(term);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.lastMessageAt - a.lastMessageAt;
      });
  }, [chats, contacts, filter, q, currentUser, activeNumberId]);

  const counts: Record<FilterKey, number> = {
    all: chats.length,
    open: chats.filter((c) => c.status === "open").length,
    pending: chats.filter((c) => c.status === "pending").length,
    resolved: chats.filter((c) => c.status === "resolved").length,
    mine: chats.filter((c) => c.assigneeId === currentUser?.id).length,
    unassigned: chats.filter((c) => !c.assigneeId).length,
  };

  const filterOptions: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "mine", label: "Mine" },
    { key: "open", label: "Open" },
    { key: "pending", label: "Pending" },
    { key: "unassigned", label: "Unassigned" },
    { key: "resolved", label: "Resolved" },
  ];

  return (
    <div className="flex h-full w-full md:w-[340px] shrink-0 flex-col border-r border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900">
      <NumberSwitcher />
      <div className="border-b border-ink-100 px-3 py-3 dark:border-ink-800">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search conversations"
            className="input pl-8"
          />
        </div>
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
          {filterOptions.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition",
                filter === f.key
                  ? "bg-brand-600 text-white"
                  : "bg-ink-100 text-ink-700 hover:bg-ink-200"
              )}
            >
              {f.label} <span className="opacity-70">·{counts[f.key]}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto scrollbar-thin">
        {filtered.length === 0 && (
          <li className="px-4 py-12 text-center text-sm text-ink-500">
            <Filter className="mx-auto mb-2 h-5 w-5 text-ink-300" />
            No conversations match.
          </li>
        )}
        {filtered.map((c) => {
          const contact = contacts.find((x) => x.id === c.contactId);
          const number = numbers.find((n) => n.id === c.numberId);
          const numberClr = number ? labelColor(number.color) : null;
          const chatLabels = c.labelIds
            .map((id) => labels.find((l) => l.id === id))
            .filter(Boolean);
          const active = activeChatId === c.id;
          return (
            <li key={c.id}>
              <button
                onClick={() => onSelect(c.id)}
                className={cn(
                  "relative flex w-full items-start gap-3 border-b border-ink-50 px-3 py-3 text-left transition dark:border-ink-800/60",
                  active
                    ? "bg-brand-50/70 dark:bg-brand-900/30"
                    : "hover:bg-ink-50 dark:hover:bg-ink-800/40"
                )}
              >
                {numberClr && (
                  <span
                    className={cn("absolute left-0 top-0 h-full w-1", numberClr.dot)}
                    title={number?.label}
                  />
                )}
                <Avatar name={contact?.name ?? "Unknown"} src={contact?.avatar} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                      {contact?.name ?? "Unknown"}
                    </p>
                    {c.pinned && <Pin className="h-3 w-3 shrink-0 text-ink-400" />}
                    <span className="ml-auto text-[11px] text-ink-400">
                      {formatRelativeTime(c.lastMessageAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-ink-500">
                    {c.lastMessagePreview}
                  </p>
                  {(chatLabels.length > 0 || (number && !activeNumberId)) && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {number && !activeNumberId && numberClr && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                            numberClr.bg,
                            numberClr.text
                          )}
                        >
                          <span className={cn("h-1.5 w-1.5 rounded-full", numberClr.dot)} />
                          {number.label}
                        </span>
                      )}
                      {chatLabels.slice(0, 2).map((l) => (
                        <LabelBadge key={l!.id} name={l!.name} color={l!.color} />
                      ))}
                      {chatLabels.length > 2 && (
                        <span className="chip">+{chatLabels.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  {c.unread > 0 && (
                    <span className="badge bg-brand-600 text-white">{c.unread}</span>
                  )}
                  {c.status === "resolved" && (
                    <span className="chip text-[10px]">✓ resolved</span>
                  )}
                  {c.status === "pending" && (
                    <span className="badge bg-amber-50 text-amber-700">pending</span>
                  )}
                  <PresenceStack chat={c} compact />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
