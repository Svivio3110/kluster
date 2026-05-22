"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Camera,
  ChevronDown,
  Megaphone,
  MessageCircle,
  MoreVertical,
  Phone,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import { cn, labelColor } from "@/lib/utils";

const TABS = [
  { href: "/m/chats", label: "Chats", icon: MessageCircle, badge: "unread" as const },
  { href: "/m/broadcasts", label: "Broadcasts", icon: Megaphone },
  { href: "/m/contacts", label: "Contacts", icon: Users },
  { href: "/m/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/m/settings", label: "Settings", icon: Settings },
];

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const totalUnread = useStore((s) => s.chats.reduce((acc, c) => acc + c.unread, 0));
  const currentUser = useStore((s) => s.currentUser);
  const numbers = useStore((s) => s.numbers);
  const activeNumberId = useStore((s) => s.activeNumberId);
  const setActiveNumber = useStore((s) => s.setActiveNumber);
  const [showNumberSheet, setShowNumberSheet] = useState(false);

  // Hide tabs when inside a single chat
  const inSingleChat = /^\/m\/chats\/[^/]+/.test(pathname);
  const showTabs = !inSingleChat;

  const activeNumber = activeNumberId ? numbers.find((n) => n.id === activeNumberId) : null;
  const activeClr = activeNumber ? labelColor(activeNumber.color) : null;

  return (
    <div className="flex h-screen w-screen flex-col bg-white dark:bg-ink-950">
      {/* WhatsApp-style header */}
      {pathname === "/m/chats" && (
        <header className="bg-whatsapp-accentDark dark:bg-ink-950 text-white">
          <div className="flex h-14 items-center gap-3 px-4">
            <div className="flex-1">
              <button
                onClick={() => setShowNumberSheet(true)}
                className="inline-flex items-center gap-1.5"
              >
                <span className="text-lg font-semibold tracking-tight">Kluster</span>
                {activeNumber && activeClr && (
                  <span
                    className={cn(
                      "ml-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                      "bg-white/20"
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", activeClr.dot)} />
                    {activeNumber.label}
                  </span>
                )}
                {!activeNumber && (
                  <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium">
                    All numbers
                  </span>
                )}
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <button className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center" title="Camera">
              <Camera className="h-5 w-5" />
            </button>
            <Link href="/m/search" className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center">
              <Search className="h-5 w-5" />
            </Link>
            <button className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center">
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </header>
      )}

      {/* Number-switch sheet */}
      {showNumberSheet && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/40"
          onClick={() => setShowNumberSheet(false)}
        >
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-white p-4 shadow-soft animate-slide-up dark:bg-ink-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-ink-200 dark:bg-ink-700" />
            <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-white">
              Switch number
            </h3>
            <button
              onClick={() => {
                setActiveNumber(null);
                setShowNumberSheet(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left",
                activeNumberId === null && "bg-brand-50 dark:bg-brand-900/30"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink-900 dark:text-white">All numbers</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    {numbers.length} connected
                  </p>
                </div>
              </div>
              {totalUnread > 0 && (
                <span className="badge bg-brand-600 text-white">{totalUnread}</span>
              )}
            </button>
            {numbers.map((n) => {
              const c = labelColor(n.color);
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    setActiveNumber(n.id);
                    setShowNumberSheet(false);
                  }}
                  className={cn(
                    "mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left",
                    activeNumberId === n.id && "bg-brand-50 dark:bg-brand-900/30"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg text-white", c.dot)}>
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink-900 dark:text-white">{n.label}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400 font-mono">{n.phone}</p>
                    </div>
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
                </button>
              );
            })}
            <Link
              href="/m/numbers"
              onClick={() => setShowNumberSheet(false)}
              className="mt-2 flex w-full items-center justify-center rounded-lg border border-dashed border-ink-200 py-2.5 text-sm font-medium text-brand-700 dark:border-ink-700"
            >
              + Connect another number
            </Link>
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 overflow-y-auto">{children}</main>

      {/* Bottom tabs */}
      {showTabs && (
        <nav className="border-t border-ink-100 bg-white/95 backdrop-blur safe-area-bottom dark:border-ink-800 dark:bg-ink-950/95">
          <div className="grid grid-cols-5">
            {TABS.map((t) => {
              const active = pathname.startsWith(t.href);
              const Icon = t.icon;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={cn(
                    "relative flex flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition",
                    active
                      ? "text-brand-700 dark:text-brand-400"
                      : "text-ink-500 dark:text-ink-400"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{t.label}</span>
                  {t.badge === "unread" && totalUnread > 0 && (
                    <span className="absolute right-3 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-semibold text-white">
                      {totalUnread}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export function MobileFAB({ icon, onClick, title }: { icon: React.ReactNode; onClick: () => void; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-soft transition active:scale-95 md:hidden"
    >
      {icon}
    </button>
  );
}
