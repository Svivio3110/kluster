"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaRegistrar() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker (only in production)
    if ("serviceWorker" in navigator && window.location.protocol !== "http:" ? true : window.location.hostname === "localhost") {
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => undefined);
    }

    // Check standalone
    const mq = window.matchMedia("(display-mode: standalone)");
    setInstalled(mq.matches || (navigator as any).standalone === true);

    // Capture install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Dismissed previously?
    try {
      if (localStorage.getItem("kluster-pwa-dismissed") === "1") setDismissed(true);
    } catch {}

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (installed || dismissed || !deferred) return null;

  const install = async () => {
    try {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") setInstalled(true);
      setDeferred(null);
    } catch {
      setDeferred(null);
    }
  };

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem("kluster-pwa-dismissed", "1");
    } catch {}
  };

  return (
    <div
      className={cn(
        "fixed bottom-20 left-1/2 z-40 -translate-x-1/2 flex max-w-sm items-center gap-3 rounded-2xl border border-brand-200 bg-white px-4 py-3 shadow-soft animate-slide-up md:bottom-4 md:translate-x-0 md:left-auto md:right-4 dark:border-brand-700 dark:bg-ink-900"
      )}
    >
      <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
        <Download className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink-900 dark:text-white">Install Kluster</p>
        <p className="text-[11px] text-ink-500 dark:text-ink-400">
          Add to your home screen for faster access & push notifications.
        </p>
      </div>
      <button onClick={install} className="btn-primary py-1.5 text-xs">
        Install
      </button>
      <button onClick={dismiss} className="text-ink-400 hover:text-ink-700">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
