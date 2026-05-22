"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  Clock,
  MessageSquareWarning,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  Sparkles,
  StickyNote,
  Tag as TagIcon,
  UserCheck,
  Video,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge, StatusBadge } from "@/components/ui/badge";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { EmptyState } from "@/components/ui/empty";
import { AiComposer } from "@/components/inbox/ai-composer";
import { PresenceStack } from "@/components/inbox/presence";
import { SummaryModal } from "@/components/inbox/summary-modal";
import { summarizeConversation } from "@/lib/ai";
import { useStore } from "@/lib/store";
import {
  cn,
  formatClockTime,
  formatDayLabel,
  formatPhone,
  groupBy,
  labelColor,
} from "@/lib/utils";
import type { Chat, Message, User } from "@/lib/types";

export function ChatWindow({ chat, onBack }: { chat: Chat | null; onBack?: () => void }) {
  const contacts = useStore((s) => s.contacts);
  const users = useStore((s) => s.users);
  const labels = useStore((s) => s.labels);
  const allMessages = useStore((s) => s.messages);
  const templates = useStore((s) => s.templates);
  const sendMessage = useStore((s) => s.sendMessage);
  const setChatStatus = useStore((s) => s.setChatStatus);
  const assignChat = useStore((s) => s.assignChat);
  const toggleChatLabel = useStore((s) => s.toggleChatLabel);
  const togglePinned = useStore((s) => s.togglePinned);

  const [text, setText] = useState("");
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contact = chat ? contacts.find((c) => c.id === chat.contactId) : undefined;
  const assignee = chat?.assigneeId ? users.find((u) => u.id === chat.assigneeId) : undefined;
  const numbers = useStore((s) => s.numbers);
  const number = chat ? numbers.find((n) => n.id === chat.numberId) : undefined;
  const numberClr = number ? labelColor(number.color) : null;

  const messages = useMemo(
    () =>
      chat
        ? allMessages
            .filter((m) => m.chatId === chat.id)
            .sort((a, b) => a.createdAt - b.createdAt)
        : [],
    [allMessages, chat]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, chat?.id]);

  if (!chat || !contact) {
    return (
      <div className="flex h-full flex-1 items-center justify-center bg-ink-50">
        <EmptyState
          icon={<MessageSquareWarning className="h-5 w-5" />}
          title="Select a conversation"
          body="Pick a chat from the list to start replying. Your team's WhatsApp inbox lives here."
        />
      </div>
    );
  }

  const grouped = groupBy(messages, (m) =>
    new Date(m.createdAt).toDateString()
  );
  const groupKeys = Object.keys(grouped).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  );

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || !chat) return;
    sendMessage(chat.id, trimmed, mode === "note");
    setText("");
  };

  const chatLabels = chat.labelIds
    .map((id) => labels.find((l) => l.id === id))
    .filter(Boolean);

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-ink-100 bg-white px-4 py-2.5 dark:border-ink-800 dark:bg-ink-900">
        {onBack && (
          <button
            onClick={onBack}
            className="btn-ghost h-8 w-8 p-0 md:hidden"
            title="Back to inbox"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        <Avatar name={contact.name} src={contact.avatar} size="md" status={assignee?.status} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-ink-900">{contact.name}</p>
            <StatusBadge status={chat.status} />
          </div>
          <p className="truncate text-xs text-ink-500 dark:text-ink-400">
            {formatPhone(contact.phone)}
            {contact.company && ` · ${contact.company}`}
            {number && (
              <>
                {" · via "}
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-1 py-0.5 font-medium",
                    numberClr?.bg,
                    numberClr?.text
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", numberClr?.dot)} />
                  {number.label}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSummary(true)}
            className="hidden md:inline-flex btn h-9 gap-1.5 bg-violet-50 px-2.5 text-xs font-medium text-violet-700 hover:bg-violet-100 dark:bg-violet-900/40 dark:text-violet-300 dark:hover:bg-violet-900/60"
            title="Summarize with AI"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Summarize
          </button>
          <button className="btn-ghost h-9 w-9 p-0" title="Search in chat">
            <Search className="h-4 w-4" />
          </button>
          <button className="btn-ghost h-9 w-9 p-0" title="Voice call">
            <Phone className="h-4 w-4" />
          </button>
          <button className="btn-ghost h-9 w-9 p-0" title="Video call">
            <Video className="h-4 w-4" />
          </button>
          <Dropdown
            trigger={() => (
              <button className="btn-ghost h-9 w-9 p-0">
                <MoreVertical className="h-4 w-4" />
              </button>
            )}
          >
            {(close) => (
              <>
                <DropdownItem
                  onSelect={() => {
                    togglePinned(chat.id);
                    close();
                  }}
                >
                  {chat.pinned ? "Unpin chat" : "Pin chat"}
                </DropdownItem>
                <div className="border-t border-ink-100" />
                <p className="px-3 pt-2 text-[10px] uppercase tracking-wide text-ink-400">
                  Status
                </p>
                {(["open", "pending", "resolved"] as const).map((s) => (
                  <DropdownItem
                    key={s}
                    onSelect={() => {
                      setChatStatus(chat.id, s);
                      close();
                    }}
                  >
                    Mark as {s}
                  </DropdownItem>
                ))}
              </>
            )}
          </Dropdown>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-2 border-b border-ink-100 bg-white px-4 py-2 dark:border-ink-800 dark:bg-ink-900">
        <Dropdown
          trigger={() => (
            <button className="chip cursor-pointer gap-1 bg-ink-100 hover:bg-ink-200">
              <UserCheck className="h-3 w-3" />
              {assignee ? assignee.name : "Unassigned"}
              <ChevronDown className="h-3 w-3" />
            </button>
          )}
        >
          {(close) => (
            <>
              <DropdownItem
                onSelect={() => {
                  assignChat(chat.id, undefined);
                  close();
                }}
              >
                Unassign
              </DropdownItem>
              <div className="border-t border-ink-100" />
              {users.map((u) => (
                <DropdownItem
                  key={u.id}
                  onSelect={() => {
                    const prevAssignee = chat.assigneeId;
                    assignChat(chat.id, u.id);
                    // Smart handoff: if reassigning to a different agent, auto-create a handoff note
                    if (prevAssignee && prevAssignee !== u.id) {
                      const summary = summarizeConversation({ chat, contact, messages });
                      const handoff = [
                        `🤝 Handoff to @${u.name.split(" ")[0]}`,
                        ``,
                        summary.summary,
                        ``,
                        `• Intent: ${summary.intent}`,
                        `• Sentiment: ${summary.sentiment}`,
                        `• Next step: ${summary.nextStep}`,
                      ].join("\n");
                      sendMessage(chat.id, handoff, true);
                    }
                    close();
                  }}
                >
                  <Avatar name={u.name} src={u.avatar} size="xs" />
                  {u.name}
                </DropdownItem>
              ))}
            </>
          )}
        </Dropdown>
        <Dropdown
          trigger={() => (
            <button className="chip cursor-pointer gap-1 bg-ink-100 hover:bg-ink-200">
              <TagIcon className="h-3 w-3" />
              {chatLabels.length === 0 ? "Add label" : `${chatLabels.length} labels`}
              <ChevronDown className="h-3 w-3" />
            </button>
          )}
        >
          {(close) => (
            <>
              {labels.map((l) => {
                const on = chat.labelIds.includes(l.id);
                return (
                  <DropdownItem
                    key={l.id}
                    onSelect={() => {
                      toggleChatLabel(chat.id, l.id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      readOnly
                      className="h-3.5 w-3.5"
                    />
                    <LabelBadge name={l.name} color={l.color} />
                  </DropdownItem>
                );
              })}
              <div className="border-t border-ink-100" />
              <DropdownItem onSelect={close}>Done</DropdownItem>
            </>
          )}
        </Dropdown>
        <div className="flex flex-wrap gap-1">
          {chatLabels.map(
            (l) => l && <LabelBadge key={l.id} name={l.name} color={l.color} />
          )}
        </div>
        <PresenceStack chat={chat} className="ml-auto" />
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="chat-bg flex-1 overflow-y-auto px-6 py-4 scrollbar-thin"
      >
        {groupKeys.map((day) => (
          <div key={day} className="mb-3">
            <div className="my-3 flex justify-center">
              <span className="rounded-full bg-white/70 px-3 py-1 text-[11px] font-medium text-ink-600 shadow-sm">
                {formatDayLabel(new Date(day).getTime())}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              {grouped[day].map((m) => (
                <Bubble key={m.id} message={m} users={users} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* AI Composer */}
      <AiComposer
        chat={chat}
        contact={contact}
        messages={messages}
        agent={assignee}
        currentText={text}
        onInsert={(s) => setText((curr) => (curr ? `${curr}\n\n${s}` : s))}
        onReplace={(s) => setText(s)}
      />

      {/* Composer */}
      <div className="border-t border-ink-100 bg-white px-3 pt-2 dark:border-ink-800 dark:bg-ink-900">
        <div className="mb-2 flex items-center gap-1">
          <button
            onClick={() => setMode("reply")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition",
              mode === "reply" ? "bg-brand-50 text-brand-700" : "text-ink-500 hover:bg-ink-100"
            )}
          >
            Reply
          </button>
          <button
            onClick={() => setMode("note")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition",
              mode === "note" ? "bg-amber-50 text-amber-700" : "text-ink-500 hover:bg-ink-100"
            )}
          >
            <StickyNote className="-mt-0.5 mr-1 inline h-3 w-3" />
            Internal note
          </button>
          <div className="relative ml-auto">
            <button
              onClick={() => setShowTemplates((v) => !v)}
              className="chip cursor-pointer gap-1"
            >
              Templates
              <ChevronDown className="h-3 w-3" />
            </button>
            {showTemplates && (
              <div className="absolute bottom-9 right-0 z-20 w-72 overflow-hidden rounded-lg border border-ink-100 bg-white shadow-soft">
                <div className="border-b border-ink-100 px-3 py-2 text-xs font-medium text-ink-500">
                  Insert template
                </div>
                <div className="max-h-64 overflow-y-auto scrollbar-thin">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setText((curr) =>
                          curr ? `${curr}\n\n${t.body}` : t.body
                        );
                        setShowTemplates(false);
                      }}
                      className="block w-full border-b border-ink-50 px-3 py-2 text-left hover:bg-ink-50"
                    >
                      <p className="text-xs font-semibold text-ink-900">{t.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-500">
                        {t.body}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div
          className={cn(
            "flex items-end gap-2 rounded-lg border px-2 py-2",
            mode === "note"
              ? "border-amber-200 bg-amber-50/40"
              : "border-ink-200 bg-white"
          )}
        >
          <button className="btn-ghost h-8 w-8 p-0" title="Attach">
            <Paperclip className="h-4 w-4" />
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
            placeholder={
              mode === "note"
                ? "Type an internal note (only your team sees this)…"
                : "Type a message…"
            }
            className="max-h-32 flex-1 resize-none border-0 bg-transparent p-1.5 text-sm focus:outline-none"
          />
          <button className="btn-ghost h-8 w-8 p-0" title="Emoji">
            <Smile className="h-4 w-4" />
          </button>
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className={cn(
              "btn h-9 w-9 rounded-full p-0 text-white shadow",
              mode === "note" ? "bg-amber-600 hover:bg-amber-700" : "bg-brand-600 hover:bg-brand-700"
            )}
            title={mode === "note" ? "Save note" : "Send"}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="px-1 pb-2 pt-1 text-[10px] text-ink-400">
          Press Enter to send · Shift+Enter for newline
        </p>
      </div>
      <SummaryModal
        chat={chat}
        contact={contact}
        messages={messages}
        open={showSummary}
        onClose={() => setShowSummary(false)}
        onCopyToNote={(t) => sendMessage(chat.id, t, true)}
      />
    </div>
  );
}

function Bubble({ message, users }: { message: Message; users: User[] }) {
  if (message.isInternalNote) {
    const author = users.find((u) => u.id === message.authorId);
    const parts = parseMentions(message.text, users);
    return (
      <div className="mx-auto max-w-[80%] rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 shadow-sm">
        <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
          <StickyNote className="h-3 w-3" /> Internal note · {author?.name}
        </div>
        <p className="whitespace-pre-wrap">
          {parts.map((p, i) =>
            p.kind === "mention" ? (
              <span
                key={i}
                className="inline-block rounded bg-amber-200/70 px-1 font-medium text-amber-900"
              >
                @{p.value}
              </span>
            ) : (
              <span key={i}>{p.value}</span>
            )
          )}
        </p>
        <p className="mt-1 text-right text-[10px] text-amber-700/70">
          {formatClockTime(message.createdAt)}
        </p>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex w-full",
        message.fromMe ? "justify-end" : "justify-start"
      )}
    >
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

function parseMentions(text: string, users: User[]): { kind: "text" | "mention"; value: string }[] {
  const out: { kind: "text" | "mention"; value: string }[] = [];
  const re = /@([A-Za-z]+(?:\s+[A-Za-z]+)?)/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const name = m[1];
    const matched = users.find((u) =>
      u.name.toLowerCase().startsWith(name.toLowerCase())
    );
    if (matched) {
      if (m.index > lastIdx) out.push({ kind: "text", value: text.slice(lastIdx, m.index) });
      out.push({ kind: "mention", value: matched.name });
      lastIdx = m.index + m[0].length;
    }
  }
  if (lastIdx < text.length) out.push({ kind: "text", value: text.slice(lastIdx) });
  if (out.length === 0) out.push({ kind: "text", value: text });
  return out;
}

function StatusTick({ status }: { status: Message["status"] }) {
  if (status === "sending")
    return <Clock className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "failed")
    return <span className="ml-0.5 text-rose-500">!</span>;
  if (status === "sent")
    return <Check className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "delivered")
    return <CheckCheck className="ml-0.5 h-3 w-3 text-ink-400" />;
  if (status === "read")
    return <CheckCheck className="ml-0.5 h-3 w-3 text-sky-500" />;
  return null;
}
