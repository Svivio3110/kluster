"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  const currentUser = useStore((s) => s.currentUser);

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) router.replace("/login");
  }, [hydrated, currentUser, router]);

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-ink-500">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-500" />
          Loading workspace…
        </div>
      </div>
    );
  }
  if (!currentUser) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-ink-500">
        Redirecting to login…
      </div>
    );
  }
  return <>{children}</>;
}
