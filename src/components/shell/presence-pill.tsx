"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { presenceSummary } from "@/lib/presence";

export function PresencePill() {
  const chats = useStore((s) => s.chats);
  const users = useStore((s) => s.users);
  const currentUser = useStore((s) => s.currentUser);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 4000);
    return () => clearInterval(id);
  }, []);

  const { active, typing } = presenceSummary({
    chats,
    users,
    excludeId: currentUser?.id,
    now,
  });

  if (active === 0) return null;

  return (
    <div className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700 md:inline-flex">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      <Users className="h-3 w-3" />
      <span>
        <strong>{active}</strong> agent{active === 1 ? "" : "s"} online
        {typing > 0 ? ` · ${typing} typing` : ""}
      </span>
    </div>
  );
}
