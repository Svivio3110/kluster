"use client";

import { useEffect, useState } from "react";
import type { Chat, User } from "./types";
import { useStore } from "./store";

// Simulated multi-agent presence.
// Deterministically maps each chat to a set of "other agents" that are
// looking at it right now, with one of them rotating into a typing state
// every few seconds. In production, this would be a Supabase/Convex
// presence channel.

const TYPING_PERIOD_MS = 9000;
const VIEW_REFRESH_MS = 14000;

function hash(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function presenceForChat(chat: Chat, users: User[], excludeId: string | undefined, seed: number) {
  const others = users.filter((u) => u.id !== excludeId);
  if (others.length === 0) return { viewing: [] as User[], typing: undefined as User | undefined };

  const baseSeed = hash(chat.id) + Math.floor(seed / VIEW_REFRESH_MS);
  const viewCount = ((baseSeed % 3) + (chat.unread > 0 ? 1 : 0)) % (others.length + 1);
  const viewing: User[] = [];
  for (let i = 0; i < viewCount && i < others.length; i++) {
    const idx = (baseSeed + i * 7) % others.length;
    if (!viewing.find((v) => v.id === others[idx].id)) viewing.push(others[idx]);
  }

  // Typing: one of the viewers might be typing, rotating each TYPING_PERIOD_MS
  let typing: User | undefined;
  if (viewing.length > 0) {
    const typingSlot = Math.floor(seed / TYPING_PERIOD_MS) % (viewing.length + 1);
    if (typingSlot < viewing.length) typing = viewing[typingSlot];
  }

  return { viewing, typing };
}

export function usePresence(chat: Chat | null | undefined) {
  const users = useStore((s) => s.users);
  const currentUser = useStore((s) => s.currentUser);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1500);
    return () => clearInterval(id);
  }, []);

  if (!chat) return { viewing: [] as User[], typing: undefined as User | undefined, now };
  return { ...presenceForChat(chat, users, currentUser?.id, now), now };
}

export function presenceSummary(opts: {
  chats: Chat[];
  users: User[];
  excludeId?: string;
  now: number;
}) {
  const { chats, users, excludeId, now } = opts;
  let activeAgents = new Set<string>();
  let typingAgents = new Set<string>();
  for (const c of chats) {
    const { viewing, typing } = presenceForChat(c, users, excludeId, now);
    viewing.forEach((u) => activeAgents.add(u.id));
    if (typing) typingAgents.add(typing.id);
  }
  return { active: activeAgents.size, typing: typingAgents.size };
}
