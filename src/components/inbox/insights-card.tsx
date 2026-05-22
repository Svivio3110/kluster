"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Flame,
  Frown,
  Lightbulb,
  Meh,
  Sparkles,
  Target,
  TrendingUp,
  Smile,
} from "lucide-react";
import { insightsForChat } from "@/lib/ai";
import type { Chat, Contact, Message } from "@/lib/types";
import { cn } from "@/lib/utils";

export function InsightsCard({
  chat,
  contact,
  messages,
}: {
  chat: Chat;
  contact?: Contact;
  messages: Message[];
}) {
  const insight = useMemo(
    () => insightsForChat({ chat, contact, messages }),
    [chat, contact, messages]
  );

  const sentimentMap = {
    positive: { icon: Smile, color: "text-emerald-600", bg: "bg-emerald-50", label: "Positive" },
    neutral: { icon: Meh, color: "text-ink-500", bg: "bg-ink-100", label: "Neutral" },
    negative: { icon: Frown, color: "text-rose-600", bg: "bg-rose-50", label: "Negative" },
  } as const;
  const SI = sentimentMap[insight.sentiment].icon;

  const urgencyMap = {
    low: { bg: "bg-ink-100", text: "text-ink-700", label: "Low" },
    normal: { bg: "bg-sky-50", text: "text-sky-700", label: "Normal" },
    high: { bg: "bg-rose-50", text: "text-rose-700", label: "High" },
  } as const;

  const scoreColor =
    insight.leadScore >= 75
      ? "from-emerald-400 to-emerald-600"
      : insight.leadScore >= 50
        ? "from-amber-400 to-amber-500"
        : "from-rose-400 to-rose-500";

  return (
    <div className="border-t border-ink-100 px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-700">
          <Sparkles className="h-3 w-3" /> AI insights
        </h4>
        {insight.urgency === "high" && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 animate-pulse">
            <Flame className="h-3 w-3" /> URGENT
          </span>
        )}
      </div>

      {/* Lead score bar */}
      <div className="rounded-lg border border-ink-100 bg-gradient-to-br from-violet-50/50 to-white p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-500">Lead score</span>
          <span className="text-base font-semibold text-ink-900">{insight.leadScore}</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
          <div
            className={cn("h-full bg-gradient-to-r transition-all duration-500", scoreColor)}
            style={{ width: `${insight.leadScore}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-ink-400">
          <span>Cold</span>
          <span>Warm</span>
          <span>Hot</span>
        </div>
      </div>

      {/* Pills */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Pill
          icon={<SI className={cn("h-3.5 w-3.5", sentimentMap[insight.sentiment].color)} />}
          label="Sentiment"
          value={sentimentMap[insight.sentiment].label}
          tone={sentimentMap[insight.sentiment].bg}
        />
        <Pill
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          label="Urgency"
          value={urgencyMap[insight.urgency].label}
          tone={urgencyMap[insight.urgency].bg}
          textTone={urgencyMap[insight.urgency].text}
        />
        <Pill
          icon={<Target className="h-3.5 w-3.5 text-violet-600" />}
          label="Intent"
          value={insight.intent}
          tone="bg-violet-50"
        />
        <Pill
          icon={<TrendingUp className="h-3.5 w-3.5 text-sky-600" />}
          label="Language"
          value={insight.language.toUpperCase()}
          tone="bg-sky-50"
        />
      </div>

      {/* Topics */}
      {insight.topics.length > 0 && (
        <div className="mt-3">
          <p className="text-[10px] uppercase tracking-wide text-ink-400">Topics detected</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {insight.topics.map((t) => (
              <span
                key={t}
                className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Next action card */}
      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
        <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          <Lightbulb className="h-3 w-3" /> Suggested next action
        </p>
        <p className="mt-0.5 text-xs text-amber-900">{insight.nextAction}</p>
      </div>
    </div>
  );
}

function Pill({
  icon,
  label,
  value,
  tone,
  textTone = "text-ink-800",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: string;
  textTone?: string;
}) {
  return (
    <div className={cn("rounded-md px-2.5 py-1.5", tone)}>
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-ink-500">
        {icon}
        {label}
      </div>
      <p className={cn("mt-0.5 text-xs font-semibold capitalize", textTone)}>{value}</p>
    </div>
  );
}
