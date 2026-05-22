"use client";

import { Bell, LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { PresencePill } from "@/components/shell/presence-pill";
import { CommandPalette } from "@/components/shell/command-palette";
import { MobileNav } from "@/components/shell/mobile-nav";
import { useStore } from "@/lib/store";

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("kluster-theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      onClick={toggle}
      className="btn-ghost h-9 w-9 p-0"
      title={dark ? "Switch to light" : "Switch to dark"}
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Topbar({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const router = useRouter();
  const currentUser = useStore((s) => s.currentUser);
  const signOut = useStore((s) => s.signOut);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-ink-100 bg-white px-4 dark:border-ink-800 dark:bg-ink-950">
      <MobileNav />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold text-ink-900 dark:text-white">{title}</h1>
        {subtitle && <p className="truncate text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>}
      </div>
      <div className="hidden md:flex items-center gap-2">
        <CommandPalette />
      </div>
      <PresencePill />
      {actions}
      <ThemeToggle />
      <button className="btn-ghost relative h-9 w-9 p-0">
        <Bell className="h-4 w-4" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
      </button>
      <Dropdown
        trigger={() => (
          <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-ink-100">
            <Avatar name={currentUser?.name ?? "Guest"} src={currentUser?.avatar} size="sm" status={currentUser?.status} />
            <div className="hidden text-left lg:block">
              <p className="text-xs font-semibold text-ink-900">{currentUser?.name}</p>
              <p className="text-[10px] uppercase tracking-wide text-ink-400">{currentUser?.role}</p>
            </div>
          </button>
        )}
      >
        {(close) => (
          <>
            <div className="border-b border-ink-100 px-3 py-2">
              <p className="text-sm font-medium text-ink-900">{currentUser?.name}</p>
              <p className="text-xs text-ink-500">{currentUser?.email}</p>
            </div>
            <DropdownItem
              onSelect={() => {
                close();
                router.push("/settings");
              }}
            >
              Account settings
            </DropdownItem>
            <Link href="/team">
              <DropdownItem onSelect={close}>Manage team</DropdownItem>
            </Link>
            <DropdownItem
              icon={<LogOut className="h-4 w-4" />}
              destructive
              onSelect={() => {
                signOut();
                router.push("/login");
              }}
            >
              Sign out
            </DropdownItem>
          </>
        )}
      </Dropdown>
    </header>
  );
}
