"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Inbox,
  Users,
  Megaphone,
  FileText,
  Zap,
  BarChart3,
  Settings,
  Tag,
  LifeBuoy,
  Smartphone,
} from "lucide-react";
import { KlusterLogo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

const nav = [
  { href: "/inbox", label: "Inbox", icon: Inbox, badge: "unread" as const },
  { href: "/numbers", label: "Numbers", icon: Smartphone, badge: "numbers" as const },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/broadcasts", label: "Broadcasts", icon: Megaphone },
  { href: "/templates", label: "Templates", icon: FileText },
  { href: "/automations", label: "Automations", icon: Zap },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/labels", label: "Labels", icon: Tag },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ inDrawer = false }: { inDrawer?: boolean } = {}) {
  const pathname = usePathname();
  const totalUnread = useStore((s) =>
    s.chats.reduce((acc, c) => acc + (c.unread || 0), 0)
  );
  const connectedNumbers = useStore((s) => s.numbers.filter((n) => n.status === "connected").length);

  return (
    <aside className={cn("h-full w-60 shrink-0 flex-col border-r border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-950", inDrawer ? "flex" : "hidden md:flex")}>
      <div className="px-4 py-4">
        <Link href="/inbox">
          <KlusterLogo />
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 px-2">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(active ? "nav-item-active" : "nav-item", "group")}
            >
              <Icon className={cn("h-4 w-4", active ? "text-brand-600" : "text-ink-500 group-hover:text-ink-700")} />
              <span className="flex-1">{item.label}</span>
              {item.badge === "unread" && totalUnread > 0 && (
                <span className="badge bg-brand-600 text-white">{totalUnread}</span>
              )}
              {item.badge === "numbers" && connectedNumbers > 0 && (
                <span className="badge bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                  {connectedNumbers}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-ink-100 px-2 py-3 dark:border-ink-800">
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="nav-item"
        >
          <LifeBuoy className="h-4 w-4 text-ink-500" />
          Help & docs
        </a>
        <div className="mt-3 rounded-lg bg-brand-50 p-3 text-xs text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
          <p className="font-semibold">Demo mode</p>
          <p className="mt-0.5 text-brand-600/90 dark:text-brand-400">
            Everything saves to your browser. No backend.
          </p>
        </div>
      </div>
    </aside>
  );
}
