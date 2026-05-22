"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bot,
  ChevronRight,
  Inbox,
  Megaphone,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kluster-tour-completed-v1";

type Step = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  cta?: { label: string; href: string };
};

const STEPS: Step[] = [
  {
    icon: Inbox,
    title: "Welcome to Kluster 👋",
    body: "Your shared WhatsApp inbox for the team. Every conversation, in one place — no more juggling phones.",
  },
  {
    icon: Sparkles,
    title: "AI that drafts your replies",
    body: "Smart replies, tone-aware rewriting, and one-click conversation summaries — built into the composer.",
  },
  {
    icon: Users,
    title: "Real-time team collaboration",
    body: "See which agents are viewing each chat, when they're typing, and use @mentions in internal notes.",
  },
  {
    icon: Bot,
    title: "AI insights on every chat",
    body: "Lead score, sentiment, urgency, and next-action suggestions — automatically classified for every conversation.",
  },
  {
    icon: Megaphone,
    title: "Broadcast at scale",
    body: "Send pre-approved WhatsApp templates to labeled audiences and watch the funnel update live.",
  },
  {
    icon: Zap,
    title: "You're all set!",
    body: "Hit ⌘K anywhere for the command palette. The whole demo lives in your browser — explore freely.",
    cta: { label: "Take me to the inbox", href: "/inbox" },
  },
];

export function WelcomeTour() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      const done = localStorage.getItem(STORAGE_KEY);
      if (!done) setOpen(true);
    } catch {}
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  };

  if (!open) return null;
  const current = STEPS[step];
  const Icon = current.icon;
  const last = step === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-900/50 px-4 animate-fade-in"
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-soft dark:bg-ink-900 animate-slide-up"
      >
        <button
          onClick={close}
          className="absolute right-3 top-3 z-10 btn-ghost h-7 w-7 p-0"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-8 py-10 text-white">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <Icon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-2xl font-semibold">{current.title}</h2>
          <p className="mt-2 text-sm text-white/90">{current.body}</p>
        </div>
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex gap-1">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === step ? "w-6 bg-brand-600" : "w-1.5 bg-ink-200 dark:bg-ink-700"
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={close} className="text-xs text-ink-500 hover:text-ink-900 dark:hover:text-white">
              Skip tour
            </button>
            <button
              onClick={() => {
                if (last) {
                  close();
                  if (current.cta) router.push(current.cta.href);
                } else {
                  setStep((s) => s + 1);
                }
              }}
              className="btn-primary py-1.5"
            >
              {last ? current.cta?.label ?? "Finish" : "Next"}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
