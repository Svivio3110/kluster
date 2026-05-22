"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  FileText,
  Inbox,
  LogOut,
  Megaphone,
  MessageCircle,
  MoonStar,
  Search,
  Settings,
  Sparkles,
  Tag,
  Users,
  Zap,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type CommandItem = {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  onSelect: () => void;
  keywords?: string;
  leading?: React.ReactNode;
};

export function CommandPalette() {
  const router = useRouter();
  const chats = useStore((s) => s.chats);
  const contacts = useStore((s) => s.contacts);
  const templates = useStore((s) => s.templates);
  const setActiveChat = useStore((s) => s.setActiveChat);
  const signOut = useStore((s) => s.signOut);

  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Keyboard global
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
    }
  }, [open]);

  const items: CommandItem[] = useMemo(() => {
    const all: CommandItem[] = [];
    const nav = [
      { id: "nav-inbox", label: "Go to Inbox", icon: Inbox, href: "/inbox", shortcut: "g i" },
      { id: "nav-contacts", label: "Go to Contacts", icon: Users, href: "/contacts", shortcut: "g c" },
      { id: "nav-broadcasts", label: "Go to Broadcasts", icon: Megaphone, href: "/broadcasts", shortcut: "g b" },
      { id: "nav-templates", label: "Go to Templates", icon: FileText, href: "/templates", shortcut: "g t" },
      { id: "nav-automations", label: "Go to Automations", icon: Zap, href: "/automations", shortcut: "g a" },
      { id: "nav-analytics", label: "Go to Analytics", icon: BarChart3, href: "/analytics", shortcut: "g n" },
      { id: "nav-labels", label: "Go to Labels", icon: Tag, href: "/labels" },
      { id: "nav-team", label: "Go to Team", icon: Users, href: "/team" },
      { id: "nav-settings", label: "Go to Settings", icon: Settings, href: "/settings", shortcut: "g s" },
    ];
    for (const n of nav) {
      all.push({
        id: n.id,
        group: "Navigation",
        label: n.label,
        icon: n.icon,
        shortcut: n.shortcut,
        onSelect: () => router.push(n.href),
      });
    }
    for (const c of chats) {
      const contact = contacts.find((x) => x.id === c.contactId);
      if (!contact) continue;
      all.push({
        id: `chat-${c.id}`,
        group: "Open chat",
        label: contact.name,
        subtitle: c.lastMessagePreview,
        icon: MessageCircle,
        keywords: `${contact.phone} ${contact.company ?? ""} ${c.lastMessagePreview}`,
        leading: <Avatar name={contact.name} src={contact.avatar} size="sm" />,
        onSelect: () => {
          setActiveChat(c.id);
          router.push("/inbox");
        },
      });
    }
    for (const t of templates) {
      all.push({
        id: `tpl-${t.id}`,
        group: "Templates",
        label: t.name,
        subtitle: t.body,
        icon: FileText,
        keywords: t.body,
        onSelect: () => router.push("/templates"),
      });
    }
    all.push({
      id: "action-broadcast",
      group: "Actions",
      label: "Create broadcast",
      icon: Megaphone,
      onSelect: () => router.push("/broadcasts"),
    });
    all.push({
      id: "action-contact",
      group: "Actions",
      label: "Add contact",
      icon: Users,
      onSelect: () => router.push("/contacts"),
    });
    all.push({
      id: "action-toggle-theme",
      group: "Actions",
      label: "Toggle dark mode",
      icon: MoonStar,
      onSelect: () => {
        document.documentElement.classList.toggle("dark");
        try {
          const next = document.documentElement.classList.contains("dark") ? "dark" : "light";
          localStorage.setItem("kluster-theme", next);
        } catch {}
      },
    });
    all.push({
      id: "action-signout",
      group: "Actions",
      label: "Sign out",
      icon: LogOut,
      onSelect: () => {
        signOut();
        router.push("/login");
      },
    });
    return all;
  }, [chats, contacts, templates, router, setActiveChat, signOut]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter((i) => {
      const hay = `${i.label} ${i.subtitle ?? ""} ${i.keywords ?? ""} ${i.group}`.toLowerCase();
      return term.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [items, q]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-idx='${active}']`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1.5 text-xs text-ink-500 hover:bg-ink-100 md:inline-flex"
      >
        <Search className="h-3.5 w-3.5" /> Search…
        <kbd className="ml-2 inline-flex h-5 items-center rounded border border-ink-200 bg-white px-1.5 text-[10px] font-mono text-ink-600">
          ⌘K
        </kbd>
      </button>
    );
  }

  const groups: { name: string; items: CommandItem[] }[] = [];
  for (const item of filtered) {
    let g = groups.find((x) => x.name === item.group);
    if (!g) {
      g = { name: item.group, items: [] };
      groups.push(g);
    }
    g.items.push(item);
  }
  let flatIdx = 0;
  const indexed: { item: CommandItem; idx: number }[] = filtered.map((item) => ({
    item,
    idx: flatIdx++,
  }));

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-ink-900/40 px-4 pt-[10vh] animate-fade-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="card w-full max-w-xl overflow-hidden bg-white shadow-soft animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-ink-100 px-3 py-3">
          <Search className="h-4 w-4 text-ink-400" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(filtered.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                filtered[active]?.onSelect();
                setOpen(false);
              }
            }}
            placeholder="Search contacts, chats, templates, or jump to a page…"
            className="flex-1 bg-transparent text-sm placeholder:text-ink-400 focus:outline-none"
          />
          <kbd className="inline-flex h-5 items-center rounded border border-ink-200 bg-ink-50 px-1.5 text-[10px] font-mono text-ink-600">
            esc
          </kbd>
        </div>
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto scrollbar-thin p-1">
          {groups.length === 0 && (
            <p className="py-12 text-center text-sm text-ink-400">
              No results for "{q}"
            </p>
          )}
          {groups.map((g) => (
            <div key={g.name}>
              <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                {g.name}
              </p>
              {g.items.map((item) => {
                const idx = indexed.find((x) => x.item.id === item.id)!.idx;
                const isActive = idx === active;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    data-idx={idx}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left transition",
                      isActive ? "bg-brand-50 text-brand-900" : "text-ink-800 hover:bg-ink-50"
                    )}
                  >
                    {item.leading ?? (
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-md",
                          isActive ? "bg-brand-100 text-brand-700" : "bg-ink-100 text-ink-600"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      {item.subtitle && (
                        <p className="truncate text-xs text-ink-500">{item.subtitle}</p>
                      )}
                    </div>
                    {item.shortcut && (
                      <kbd className="hidden h-5 items-center rounded border border-ink-200 bg-ink-50 px-1.5 text-[10px] font-mono text-ink-600 md:inline-flex">
                        {item.shortcut}
                      </kbd>
                    )}
                    {isActive && <ArrowRight className="h-3.5 w-3.5 text-brand-500" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/50 px-3 py-2 text-[10px] text-ink-500">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-violet-500" />
            Kluster command palette
          </span>
          <span className="inline-flex items-center gap-2">
            <kbd className="rounded border border-ink-200 bg-white px-1">↑↓</kbd> navigate
            <kbd className="rounded border border-ink-200 bg-white px-1">↵</kbd> select
          </span>
        </div>
      </div>
    </div>
  );
}
