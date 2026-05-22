"use client";

import { create } from "zustand";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "info" | "warning";
type Toast = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastStore = {
  toasts: Toast[];
  push: (t: Omit<Toast, "id"> & { id?: string }) => void;
  dismiss: (id: string) => void;
};

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  push: (t) => {
    const id = t.id ?? `t_${Math.random().toString(36).slice(2, 9)}`;
    set((s) => ({ toasts: [...s.toasts, { ...t, id, variant: t.variant ?? "info" }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) }));
    }, 4200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

export function toast(opts: { title: string; description?: string; variant?: ToastVariant }) {
  useToast.getState().push({ ...opts, variant: opts.variant ?? "info" });
}

const variantIcon = {
  success: { Icon: CheckCircle2, color: "text-emerald-500", border: "border-emerald-200", bg: "bg-emerald-50" },
  info: { Icon: Info, color: "text-sky-500", border: "border-sky-200", bg: "bg-sky-50" },
  warning: { Icon: AlertTriangle, color: "text-amber-500", border: "border-amber-200", bg: "bg-amber-50" },
};

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex flex-col gap-2">
      {toasts.map((t) => {
        const v = variantIcon[t.variant];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex max-w-sm items-start gap-3 rounded-lg border bg-white px-3 py-2.5 shadow-soft animate-slide-up dark:bg-ink-900",
              v.border
            )}
          >
            <v.Icon className={cn("h-4 w-4 shrink-0 mt-0.5", v.color)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink-900 dark:text-white">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="text-ink-400 hover:text-ink-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
