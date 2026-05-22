"use client";

import { Eye } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { Chat } from "@/lib/types";
import { usePresence } from "@/lib/presence";
import { cn } from "@/lib/utils";

export function PresenceStack({
  chat,
  compact,
  className,
}: {
  chat: Chat;
  compact?: boolean;
  className?: string;
}) {
  const { viewing, typing } = usePresence(chat);
  if (viewing.length === 0 && !typing) return null;

  if (compact) {
    return (
      <div className={cn("flex -space-x-1.5", className)}>
        {viewing.slice(0, 3).map((u) => (
          <Avatar
            key={u.id}
            name={u.name}
            src={u.avatar}
            size="xs"
            className={cn("ring-2 ring-white", typing?.id === u.id && "animate-pulse")}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2 rounded-md bg-violet-50 px-2 py-1", className)}>
      <Eye className="h-3 w-3 text-violet-700" />
      <div className="flex -space-x-1.5">
        {viewing.map((u) => (
          <Avatar key={u.id} name={u.name} src={u.avatar} size="xs" className="ring-2 ring-violet-50" />
        ))}
      </div>
      <span className="text-[11px] text-violet-700">
        {typing ? (
          <span>
            <strong>{typing.name.split(" ")[0]}</strong> is typing
            <TypingDots />
          </span>
        ) : viewing.length === 1 ? (
          <span>
            <strong>{viewing[0].name.split(" ")[0]}</strong> is viewing
          </span>
        ) : (
          <span>
            <strong>{viewing.length}</strong> agents viewing
          </span>
        )}
      </span>
    </div>
  );
}

export function TypingDots() {
  return (
    <span className="inline-flex items-end gap-0.5 px-1 align-middle">
      <span className="block h-1 w-1 animate-bounce rounded-full bg-violet-700 [animation-delay:-0.3s]" />
      <span className="block h-1 w-1 animate-bounce rounded-full bg-violet-700 [animation-delay:-0.15s]" />
      <span className="block h-1 w-1 animate-bounce rounded-full bg-violet-700" />
    </span>
  );
}
