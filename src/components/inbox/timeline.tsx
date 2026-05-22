"use client";

import { useMemo } from "react";
import {
  MessageCircle,
  StickyNote,
  UserPlus,
  Sparkles,
  Megaphone,
  CheckCircle2,
  Tag,
} from "lucide-react";
import type { Chat, Contact, Label, Message, User, Broadcast } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

type TimelineEvent = {
  id: string;
  timestamp: number;
  kind: "message" | "note" | "assigned" | "ai" | "broadcast" | "label" | "created" | "resolved";
  title: string;
  body?: string;
  user?: User;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
};

export function CustomerTimeline({
  chat,
  contact,
  messages,
  users,
  labels,
  broadcasts,
}: {
  chat: Chat;
  contact: Contact;
  messages: Message[];
  users: User[];
  labels: Label[];
  broadcasts: Broadcast[];
}) {
  const events = useMemo<TimelineEvent[]>(() => {
    const out: TimelineEvent[] = [];
    // Contact created
    out.push({
      id: `${contact.id}-created`,
      timestamp: contact.createdAt,
      kind: "created",
      title: "Contact added",
      body: `${contact.name} was added to your CRM`,
      color: "bg-brand-100 text-brand-700",
      icon: UserPlus,
    });
    // Labels applied (use chat.labelIds as a proxy for applied labels with no timestamp — anchor to createdAt + 1h)
    chat.labelIds.forEach((id, i) => {
      const label = labels.find((l) => l.id === id);
      if (label) {
        out.push({
          id: `${chat.id}-label-${id}`,
          timestamp: contact.createdAt + (i + 1) * 60 * 60 * 1000,
          kind: "label",
          title: `Label applied: ${label.name}`,
          color: "bg-violet-100 text-violet-700",
          icon: Tag,
        });
      }
    });
    // Assignment
    if (chat.assigneeId) {
      const u = users.find((x) => x.id === chat.assigneeId);
      out.push({
        id: `${chat.id}-assigned`,
        timestamp: contact.createdAt + 30 * 60 * 1000,
        kind: "assigned",
        title: `Assigned to ${u?.name ?? "agent"}`,
        user: u,
        color: "bg-sky-100 text-sky-700",
        icon: UserPlus,
      });
    }
    // Messages (compressed): first incoming, last incoming, first outgoing, last outgoing
    const sorted = [...messages].sort((a, b) => a.createdAt - b.createdAt);
    if (sorted.length > 0) {
      const firstMsg = sorted[0];
      out.push({
        id: firstMsg.id,
        timestamp: firstMsg.createdAt,
        kind: "message",
        title: "First message",
        body: firstMsg.text,
        color: "bg-emerald-100 text-emerald-700",
        icon: MessageCircle,
      });
      // Internal notes
      sorted
        .filter((m) => m.isInternalNote)
        .slice(-2)
        .forEach((m) => {
          const author = users.find((u) => u.id === m.authorId);
          out.push({
            id: m.id,
            timestamp: m.createdAt,
            kind: "note",
            title: `Internal note · ${author?.name ?? "Agent"}`,
            body: m.text,
            user: author,
            color: "bg-amber-100 text-amber-700",
            icon: StickyNote,
          });
        });
      // AI activity marker (synthesized: insights run)
      out.push({
        id: `${chat.id}-ai-insight`,
        timestamp: chat.lastMessageAt - 5 * 60 * 1000,
        kind: "ai",
        title: "Kluster AI analyzed this chat",
        body: "Sentiment, intent and lead score updated",
        color: "bg-violet-100 text-violet-700",
        icon: Sparkles,
      });
      const lastMsg = sorted[sorted.length - 1];
      if (lastMsg.id !== firstMsg.id) {
        out.push({
          id: `${lastMsg.id}-recent`,
          timestamp: lastMsg.createdAt,
          kind: "message",
          title: lastMsg.fromMe ? "You replied" : "Customer replied",
          body: lastMsg.text,
          color: "bg-ink-100 text-ink-700",
          icon: MessageCircle,
        });
      }
    }
    // Broadcasts targeting this contact
    broadcasts
      .filter((b) => {
        if (!b.sentAt) return false;
        if (b.audienceLabelIds.length === 0) return true;
        return b.audienceLabelIds.some((l) => contact.labelIds.includes(l));
      })
      .slice(0, 2)
      .forEach((b) => {
        out.push({
          id: b.id,
          timestamp: b.sentAt ?? b.createdAt,
          kind: "broadcast",
          title: `Sent broadcast: ${b.name}`,
          color: "bg-fuchsia-100 text-fuchsia-700",
          icon: Megaphone,
        });
      });
    // Resolved status
    if (chat.status === "resolved") {
      out.push({
        id: `${chat.id}-resolved`,
        timestamp: chat.lastMessageAt + 60 * 1000,
        kind: "resolved",
        title: "Chat resolved",
        color: "bg-emerald-100 text-emerald-700",
        icon: CheckCircle2,
      });
    }

    return out.sort((a, b) => b.timestamp - a.timestamp);
  }, [chat, contact, messages, users, labels, broadcasts]);

  if (events.length === 0) return null;

  return (
    <div className="border-t border-ink-100 px-4 py-3 dark:border-ink-800">
      <h4 className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
        Activity timeline
      </h4>
      <ol className="relative space-y-3 border-l-2 border-ink-100 dark:border-ink-800 pl-4">
        {events.map((e) => {
          const Icon = e.icon;
          return (
            <li key={e.id} className="relative">
              <span
                className={`absolute -left-[26px] flex h-5 w-5 items-center justify-center rounded-full ${e.color}`}
              >
                <Icon className="h-3 w-3" />
              </span>
              <p className="text-xs font-semibold text-ink-800 dark:text-ink-100">{e.title}</p>
              {e.body && (
                <p className="mt-0.5 line-clamp-2 text-xs text-ink-500 dark:text-ink-400">
                  {e.body}
                </p>
              )}
              <p className="mt-0.5 text-[10px] text-ink-400">
                {formatRelativeTime(e.timestamp)} ago
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
