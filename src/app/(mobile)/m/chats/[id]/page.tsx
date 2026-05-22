"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  Mic,
  Paperclip,
  Phone,
  Plus,
  Smile,
  Sparkles,
  Video,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import { suggestReplies } from "@/lib/ai";
import {
  cn,
  formatClockTime,
  formatDayLabel,
  formatPhone,
  groupBy,
  labelColor,
} from "@/lib/utils";
import type { Message } from "@/lib/types";

export default function MobileChatPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const chat = useStore((s) => s.chats.find((c) => c.id === id));
  const contact = useStore((s) => (chat ? s.contacts.find((c) => c.id === chat.contactId) : undefined));
  const number = useStore((s) => (chat ? s.numbers.find((n) => n.id === chat.numberId) : undefined));
  const allMessages = useStore((s) => s.messages);
  const users = useStore((s) => s.users);
  const sendMessage = useStore((s) => s.sendMessage);

  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(
    () =>
      chat
        ? allMessages.filter((m) => m.chatId === chat.id).sort((a, b) => a.createdAt - b.createdAt)
        : [],
    [allMessages, chat]
  );

  const suggestions = useMemo(
    () => (chat && contact ? suggestReplies({ chat, contact, messages, count: 3 }) : []),
    [chat, contact, messages]
  );

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.length]);

  if (!chat || !contact) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-ink-500">
        Chat not found.
      </div>
    );
  }

  const grouped = groupBy(messages, (m) => new Date(m.createdAt).toDateString());
  const groupKeys = Object.keys(grouped).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  );

  const handleSend = () => {
    const t = text.trim();
    if (!t) return;
    sendMessage(chat.id, t);
    setText("");
  };

  const numberClr = number ? labelColor(number.color) : null;

  return (
    <div className="flex h-full flex-col">
      {/* WhatsApp-style mobile chat header */}
      <header className="flex shrink-0 items-center gap-2 bg-whatsapp-accentDark px-2 py-2 text-white dark:bg-ink-950">
        <button
          onClick={() => router.push("/m/chats")}
          className="h-9 w-9 flex items-center justify-center rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar name={contact.name} src={contact.avatar} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{contact.name}</p>
          <p className="truncate text-[10px] text-white/80">
            {number && numberClr && (
              <>
                via <span className="font-medium">{number.label}</span> ·{" "}
              </>
            )}
            online
          </p>
        </div>
        <button className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center" title="Video">
          <Video className="h-5 w-5" />
        </button>
        <button className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center" title="Call">
          <Phone className="h-5 w-5" />
        </button>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="chat-bg flex-1 overflow-y-auto px-3 py-3 scrollbar-thin">
        {groupKeys.map((day) => (
          <div key={day} className="mb-2">
            <div className="my-2 flex justify-center">
              <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-ink-700 shadow-sm dark:bg-ink-800/80 dark:text-ink-300">
                {formatDayLabel(new Date(day).getTime())}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {grouped[day].map((m) => (
                <MobileBubble key={m.id} message={m} authorName={users.find((u) => u.id === m.authorId)?.name} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* AI smart replies horizontal scroll */}
      {suggestions.length > 0 && !text.trim() && (
        <div className="flex shrink-0 items-center gap-2 overflow-x-auto bg-ink-50 px-3 py-1.5 scrollbar-thin dark:bg-ink-900">
          <Sparkles className="h-3 w-3 shrink-0 text-violet-500" />
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => setText(s)}
              className="shrink-0 rounded-full border border-violet-200 bg-white px-3 py-1 text-[11px] text-ink-800 hover:bg-violet-50 dark:border-violet-800 dark:bg-ink-800 dark:text-ink-200"
            >
              {s.length > 60 ? s.slice(0, 60) + "…" : s}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <div className="flex shrink-0 items-end gap-2 bg-whatsapp-header px-2 py-2 dark:bg-ink-900">
        <div className="flex flex-1 items-end gap-2 rounded-3xl bg-white px-3 py-1.5 dark:bg-ink-800">
          <button className="text-ink-500 dark:text-ink-400">
            <Smile className="h-5 w-5" />
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={1}
            placeholder="Message"
            className="max-h-24 flex-1 resize-none bg-transparent text-[15px] focus:outline-none dark:text-white"
          />
          <button className="text-ink-500 dark:text-ink-400">
            <Paperclip className="h-5 w-5" />
          </button>
        </div>
        <button
          onClick={text.trim() ? handleSend : undefined}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-whatsapp-accentDark text-white shadow-sm active:scale-95"
        >
          {text.trim() ? <SendIcon /> : <Mic className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M3 20v-6l8-2-8-2V4l18 8z" />
    </svg>
  );
}

function MobileBubble({ message, authorName }: { message: Message; authorName?: string }) {
  if (message.isInternalNote) {
    return (
      <div className="mx-auto max-w-[85%] rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 shadow-sm">
        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          📝 Internal · {authorName}
        </p>
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    );
  }
  return (
    <div className={cn("flex w-full", message.fromMe ? "justify-end" : "justify-start")}>
      <div className={cn("bubble", message.fromMe ? "bubble-out" : "bubble-in")}>
        <span>{message.text}</span>
        <span className="bubble-meta">
          {formatClockTime(message.createdAt)}
          {message.fromMe && <StatusTick status={message.status} />}
        </span>
      </div>
    </div>
  );
}

function StatusTick({ status }: { status: Message["status"] }) {
  if (status === "sending") return <Clock className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "failed") return <span className="ml-0.5 text-rose-500">!</span>;
  if (status === "sent") return <Check className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "delivered") return <CheckCheck className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "read") return <CheckCheck className="ml-0.5 h-3 w-3 text-sky-500" />;
  return null;
}
