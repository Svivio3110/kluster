"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, MessageCirclePlus, Pin, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge } from "@/components/ui/badge";
import { MobileFAB } from "@/components/mobile/mobile-shell";
import { useStore } from "@/lib/store";
import { cn, formatRelativeTime, labelColor } from "@/lib/utils";

const TABS: { key: "all" | "unread" | "groups" | "archived"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "groups", label: "Favorites" },
  { key: "archived", label: "Archived" },
];

export default function MobileChatsPage() {
  const chats = useStore((s) => s.chats);
  const contacts = useStore((s) => s.contacts);
  const labels = useStore((s) => s.labels);
  const numbers = useStore((s) => s.numbers);
  const activeNumberId = useStore((s) => s.activeNumberId);
  const setActiveChat = useStore((s) => s.setActiveChat);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return chats
      .filter((c) => {
        if (activeNumberId && c.numberId !== activeNumberId) return false;
        if (tab === "unread" && c.unread === 0) return false;
        if (tab === "groups" && !c.pinned) return false;
        if (tab === "archived" && c.status !== "resolved") return false;
        if (term) {
          const contact = contacts.find((x) => x.id === c.contactId);
          const hay = `${contact?.name ?? ""} ${c.lastMessagePreview}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.lastMessageAt - a.lastMessageAt;
      });
  }, [chats, contacts, q, tab, activeNumberId]);

  return (
    <div className="flex flex-col bg-white dark:bg-ink-950">
      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto px-3 py-2 scrollbar-thin">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition",
              tab === t.key
                ? "bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-300"
                : "bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Search */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ask Meta AI or search"
            className="input h-9 pl-9 text-sm"
          />
        </div>
      </div>
      {/* Chat list */}
      <ul className="flex-1 overflow-y-auto">
        {filtered.length === 0 && (
          <li className="px-6 py-12 text-center text-sm text-ink-500">
            <Filter className="mx-auto mb-2 h-5 w-5 text-ink-300" />
            No conversations to show.
          </li>
        )}
        {filtered.map((c) => {
          const contact = contacts.find((x) => x.id === c.contactId);
          const number = numbers.find((n) => n.id === c.numberId);
          const numberClr = number ? labelColor(number.color) : null;
          const chatLabels = c.labelIds
            .map((id) => labels.find((l) => l.id === id))
            .filter(Boolean);
          return (
            <li key={c.id}>
              <Link
                href={`/m/chats/${c.id}`}
                onClick={() => setActiveChat(c.id)}
                className="relative flex items-start gap-3 border-b border-ink-50 px-4 py-3 dark:border-ink-800/60 active:bg-ink-50 dark:active:bg-ink-800/30"
              >
                {numberClr && (
                  <span
                    className={cn("absolute left-0 top-0 h-full w-1", numberClr.dot)}
                    title={number?.label}
                  />
                )}
                <Avatar name={contact?.name ?? "Unknown"} src={contact?.avatar} size="lg" />
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-baseline gap-2">
                    <p className="truncate text-[15px] font-semibold text-ink-900 dark:text-white">
                      {contact?.name ?? "Unknown"}
                    </p>
                    {c.pinned && <Pin className="h-3 w-3 shrink-0 text-ink-400" />}
                    <span
                      className={cn(
                        "ml-auto shrink-0 text-[11px]",
                        c.unread > 0 ? "text-brand-600 font-semibold" : "text-ink-400"
                      )}
                    >
                      {formatRelativeTime(c.lastMessageAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="line-clamp-1 flex-1 text-[13px] text-ink-500 dark:text-ink-400">
                      {c.lastMessagePreview}
                    </p>
                    {c.unread > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-semibold text-white">
                        {c.unread}
                      </span>
                    )}
                  </div>
                  {(number || chatLabels.length > 0) && (
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {!activeNumberId && number && numberClr && (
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
                      {chatLabels.slice(0, 1).map((l) => (
                        <LabelBadge key={l!.id} name={l!.name} color={l!.color} />
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <MobileFAB
        icon={<MessageCirclePlus className="h-6 w-6" />}
        title="New chat"
        onClick={() => alert("New chat — pick a contact (demo)")}
      />
    </div>
  );
}
