"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  HelpCircle,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Tag,
  Users,
  Webhook,
  Zap,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import { useEffect, useState } from "react";

const items: { icon: React.ComponentType<{ className?: string }>; label: string; href: string; sub?: string }[] = [
  { icon: Smartphone, label: "Numbers", href: "/m/numbers", sub: "Connect WhatsApp accounts" },
  { icon: Tag, label: "Labels", href: "/labels", sub: "Organize chats" },
  { icon: Zap, label: "Automations", href: "/automations", sub: "Auto-replies & routing" },
  { icon: Users, label: "Team", href: "/team", sub: "Invite agents" },
  { icon: Webhook, label: "Webhooks", href: "/settings", sub: "Forward events" },
  { icon: ShieldCheck, label: "Privacy", href: "/settings", sub: "Security & sessions" },
  { icon: HelpCircle, label: "Help", href: "#", sub: "Documentation" },
];

export default function MobileSettingsPage() {
  const router = useRouter();
  const currentUser = useStore((s) => s.currentUser);
  const signOut = useStore((s) => s.signOut);
  const resetToSeed = useStore((s) => s.resetToSeed);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  return (
    <div className="flex flex-col bg-ink-50 pb-4 dark:bg-ink-950">
      <header className="flex h-14 items-center border-b border-ink-100 bg-white px-4 dark:border-ink-800 dark:bg-ink-950">
        <h1 className="text-lg font-semibold text-ink-900 dark:text-white">Settings</h1>
      </header>

      {/* Account card */}
      <div className="border-b border-ink-100 bg-white px-4 py-4 dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-center gap-3">
          <Avatar name={currentUser?.name ?? "User"} src={currentUser?.avatar} size="lg" status={currentUser?.status} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-ink-900 dark:text-white">
              {currentUser?.name}
            </p>
            <p className="truncate text-xs text-ink-500 dark:text-ink-400">{currentUser?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              {currentUser?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Theme toggle */}
      <div className="mt-3 bg-white dark:bg-ink-900">
        <button
          onClick={() => {
            const next = !dark;
            setDark(next);
            document.documentElement.classList.toggle("dark", next);
            try {
              localStorage.setItem("kluster-theme", next ? "dark" : "light");
            } catch {}
          }}
          className="flex w-full items-center justify-between px-4 py-3 active:bg-ink-50 dark:active:bg-ink-800"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </span>
            <div className="text-left">
              <p className="text-sm font-medium text-ink-900 dark:text-white">Appearance</p>
              <p className="text-xs text-ink-500 dark:text-ink-400">{dark ? "Dark mode" : "Light mode"}</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-ink-400" />
        </button>
      </div>

      {/* Navigation list */}
      <ul className="mt-3 divide-y divide-ink-100 bg-white dark:divide-ink-800 dark:bg-ink-900">
        {items.map((i) => {
          const Icon = i.icon;
          return (
            <li key={i.label}>
              <Link
                href={i.href}
                className="flex items-center gap-3 px-4 py-3 active:bg-ink-50 dark:active:bg-ink-800"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink-900 dark:text-white">{i.label}</p>
                  {i.sub && <p className="text-xs text-ink-500 dark:text-ink-400">{i.sub}</p>}
                </div>
                <ChevronRight className="h-4 w-4 text-ink-400" />
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Footer actions */}
      <div className="mt-3 bg-white dark:bg-ink-900">
        <button
          onClick={() => {
            if (confirm("Reset Kluster demo data?")) resetToSeed();
          }}
          className="flex w-full items-center gap-3 px-4 py-3 text-left text-amber-700 active:bg-amber-50 dark:text-amber-400 dark:active:bg-amber-900/30"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="text-sm font-medium">Reset demo data</span>
        </button>
        <button
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          className="flex w-full items-center gap-3 border-t border-ink-100 px-4 py-3 text-left text-rose-600 active:bg-rose-50 dark:border-ink-800 dark:active:bg-rose-900/30"
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Sign out</span>
        </button>
      </div>

      <p className="mt-4 px-4 text-center text-[10px] text-ink-400">
        Kluster by rviv · v1.0 · Demo data lives in your browser
      </p>
    </div>
  );
}
