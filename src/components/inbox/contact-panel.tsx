"use client";

import { Building2, Calendar, Mail, MessageCircle, Phone, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge } from "@/components/ui/badge";
import { InsightsCard } from "@/components/inbox/insights-card";
import { CustomerTimeline } from "@/components/inbox/timeline";
import { useStore } from "@/lib/store";
import type { Chat } from "@/lib/types";
import { formatPhone, formatRelativeTime } from "@/lib/utils";

export function ContactPanel({ chat, onClose }: { chat: Chat | null; onClose: () => void }) {
  const contacts = useStore((s) => s.contacts);
  const labels = useStore((s) => s.labels);
  const users = useStore((s) => s.users);
  const messages = useStore((s) => s.messages);
  const broadcasts = useStore((s) => s.broadcasts);

  if (!chat) return null;
  const contact = contacts.find((c) => c.id === chat.contactId);
  if (!contact) return null;

  const assignee = chat.assigneeId ? users.find((u) => u.id === chat.assigneeId) : undefined;
  const chatLabels = chat.labelIds.map((id) => labels.find((l) => l.id === id)).filter(Boolean);
  const chatMessageCount = messages.filter((m) => m.chatId === chat.id).length;

  const chatMessages = messages.filter((m) => m.chatId === chat.id);

  return (
    <aside className="hidden w-80 shrink-0 flex-col overflow-y-auto border-l border-ink-100 bg-white xl:flex scrollbar-thin dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
        <p className="text-sm font-semibold text-ink-900">Contact details</p>
        <button onClick={onClose} className="btn-ghost h-7 w-7 p-0 xl:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-col items-center gap-2 px-4 py-6">
        <Avatar name={contact.name} src={contact.avatar} size="xl" />
        <h3 className="text-base font-semibold text-ink-900">{contact.name}</h3>
        {contact.company && (
          <p className="text-xs text-ink-500 flex items-center gap-1">
            <Building2 className="h-3 w-3" /> {contact.company}
          </p>
        )}
        <div className="mt-1 flex flex-wrap justify-center gap-1">
          {chatLabels.map((l) => l && <LabelBadge key={l.id} name={l.name} color={l.color} />)}
        </div>
      </div>
      <InsightsCard chat={chat} contact={contact} messages={chatMessages} />
      <div className="border-t border-ink-100 px-4 py-3">
        <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
          Contact info
        </h4>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-ink-400" />
            <span className="font-mono text-ink-800">{formatPhone(contact.phone)}</span>
          </li>
          {contact.email && (
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-ink-400" />
              <span className="text-ink-800">{contact.email}</span>
            </li>
          )}
          <li className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-ink-400" />
            <span className="text-ink-800">
              Added {formatRelativeTime(contact.createdAt)} ago
            </span>
          </li>
        </ul>
      </div>
      {assignee && (
        <div className="border-t border-ink-100 px-4 py-3">
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Assigned to
          </h4>
          <div className="flex items-center gap-2">
            <Avatar name={assignee.name} src={assignee.avatar} size="sm" status={assignee.status} />
            <div>
              <p className="text-sm font-medium text-ink-900">{assignee.name}</p>
              <p className="text-xs text-ink-500">{assignee.role}</p>
            </div>
          </div>
        </div>
      )}
      <div className="border-t border-ink-100 px-4 py-3">
        <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
          Activity
        </h4>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-ink-50 p-2.5">
            <p className="flex items-center justify-center gap-1 text-xs text-ink-500">
              <MessageCircle className="h-3 w-3" /> Messages
            </p>
            <p className="mt-1 text-lg font-semibold text-ink-900">{chatMessageCount}</p>
          </div>
          <div className="rounded-lg bg-ink-50 p-2.5">
            <p className="text-xs text-ink-500">Last activity</p>
            <p className="mt-1 text-sm font-semibold text-ink-900">
              {formatRelativeTime(chat.lastMessageAt)}
            </p>
          </div>
        </div>
      </div>
      {contact.notes && (
        <div className="border-t border-ink-100 px-4 py-3 dark:border-ink-800">
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Notes
          </h4>
          <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
            {contact.notes}
          </p>
        </div>
      )}
      <CustomerTimeline
        chat={chat}
        contact={contact}
        messages={chatMessages}
        users={users}
        labels={labels}
        broadcasts={broadcasts}
      />
    </aside>
  );
}
