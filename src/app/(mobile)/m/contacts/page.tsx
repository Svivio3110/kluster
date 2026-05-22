"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { formatPhone } from "@/lib/utils";

export default function MobileContactsPage() {
  const contacts = useStore((s) => s.contacts);
  const labels = useStore((s) => s.labels);
  const chats = useStore((s) => s.chats);
  const setActiveChat = useStore((s) => s.setActiveChat);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return contacts;
    return contacts.filter((c) =>
      `${c.name} ${c.phone} ${c.email ?? ""} ${c.company ?? ""}`.toLowerCase().includes(term)
    );
  }, [contacts, q]);

  return (
    <div className="flex flex-col bg-white pb-2 dark:bg-ink-950">
      <header className="flex h-14 items-center justify-between border-b border-ink-100 px-4 dark:border-ink-800">
        <h1 className="text-lg font-semibold text-ink-900 dark:text-white">Contacts</h1>
        <Link
          href="/contacts"
          className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-medium text-white"
        >
          <UserPlus className="h-3 w-3" /> Add
        </Link>
      </header>
      <div className="border-b border-ink-100 px-3 py-2 dark:border-ink-800">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search contacts"
            className="input h-9 pl-9 text-sm"
          />
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto">
        {filtered.map((c) => {
          const cl = c.labelIds.map((id) => labels.find((l) => l.id === id)).filter(Boolean);
          const chat = chats.find((ch) => ch.contactId === c.id);
          return (
            <li key={c.id}>
              <Link
                href={chat ? `/m/chats/${chat.id}` : "/m/contacts"}
                onClick={() => chat && setActiveChat(chat.id)}
                className="flex items-center gap-3 border-b border-ink-50 px-4 py-3 dark:border-ink-800/60 active:bg-ink-50 dark:active:bg-ink-800/30"
              >
                <Avatar name={c.name} src={c.avatar} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                    {c.name}
                  </p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400 font-mono">
                    {formatPhone(c.phone)}
                  </p>
                  {cl.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {cl.slice(0, 2).map(
                        (l) => l && <LabelBadge key={l.id} name={l.name} color={l.color} />
                      )}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
