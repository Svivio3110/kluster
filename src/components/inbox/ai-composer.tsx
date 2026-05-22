"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Loader2,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { draftFromPrompt, rewriteInTone, suggestReplies, type Tone } from "@/lib/ai";
import type { Chat, Contact, Message, User } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONES: { key: Tone; label: string; emoji: string }[] = [
  { key: "friendly", label: "Friendly", emoji: "😊" },
  { key: "professional", label: "Professional", emoji: "💼" },
  { key: "concise", label: "Concise", emoji: "⚡" },
  { key: "apologetic", label: "Apologetic", emoji: "🙏" },
  { key: "enthusiastic", label: "Enthusiastic", emoji: "🚀" },
];

export function AiComposer({
  chat,
  contact,
  messages,
  agent,
  currentText,
  onInsert,
  onReplace,
}: {
  chat: Chat;
  contact?: Contact;
  messages: Message[];
  agent?: User;
  currentText: string;
  onInsert: (text: string) => void;
  onReplace: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState<Tone>("friendly");
  const [seed, setSeed] = useState(0);

  const suggestions = useMemo(
    () => suggestReplies({ chat, contact, messages, agent, count: 3 }),
    [chat.id, messages.length, seed, contact, agent]
  );

  const fakeDelay = <T,>(value: T, ms = 650): Promise<T> =>
    new Promise((res) => {
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        res(value);
      }, ms);
    });

  const handleDraft = async () => {
    if (!prompt.trim()) return;
    const text = await fakeDelay(
      draftFromPrompt({ prompt, chat, contact, messages })
    );
    onReplace(text);
    setPrompt("");
  };

  const handleRewrite = async () => {
    if (!currentText.trim()) return;
    const text = await fakeDelay(rewriteInTone(currentText, tone));
    onReplace(text);
  };

  return (
    <div className="border-t border-ink-100 bg-gradient-to-b from-violet-50/40 to-white px-3 py-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide text-violet-700 hover:bg-violet-50"
      >
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          AI Composer
          {!open && (
            <span className="ml-1 hidden text-[10px] font-normal normal-case text-ink-500 sm:inline">
              · {suggestions.length} smart replies ready
            </span>
          )}
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div className="mt-2 space-y-3 px-1 pb-1 animate-fade-in">
          {/* Smart reply chips */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                Smart replies
              </p>
              <button
                onClick={() => setSeed((s) => s + 1)}
                className="inline-flex items-center gap-1 text-[10px] text-violet-700 hover:underline"
              >
                <RefreshCw className="h-2.5 w-2.5" /> regenerate
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {suggestions.map((s, i) => (
                <button
                  key={`${seed}-${i}`}
                  onClick={() => onInsert(s)}
                  className="group flex items-start gap-2 rounded-lg border border-violet-100 bg-white px-3 py-2 text-left text-xs text-ink-800 transition hover:border-violet-300 hover:bg-violet-50"
                >
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-violet-500 group-hover:text-violet-700" />
                  <span className="line-clamp-2 flex-1">{s}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Draft with prompt */}
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
              Draft with AI
            </p>
            <div className="flex items-center gap-1.5">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && prompt.trim()) handleDraft();
                }}
                placeholder="Tell AI what to say… e.g. 'thank them and propose Friday 3pm'"
                className="input h-9 flex-1 text-xs"
              />
              <button
                onClick={handleDraft}
                disabled={!prompt.trim() || busy}
                className="btn h-9 bg-violet-600 px-3 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                Draft
              </button>
            </div>
          </div>

          {/* Tone rewriter */}
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                Rewrite my message
              </p>
              <button
                onClick={handleRewrite}
                disabled={!currentText.trim() || busy}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-700 hover:underline disabled:opacity-50"
              >
                <Wand2 className="h-2.5 w-2.5" />
                apply {tone}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {TONES.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTone(t.key)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-medium transition",
                    tone === t.key
                      ? "bg-violet-600 text-white"
                      : "bg-white text-ink-700 border border-ink-200 hover:bg-violet-50"
                  )}
                >
                  <span className="mr-1">{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </div>
            {!currentText.trim() && (
              <p className="mt-1 text-[10px] italic text-ink-400">
                Type a message below and click "apply {tone}" to rewrite it.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
