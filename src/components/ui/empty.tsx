import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center animate-fade-in",
        className
      )}
    >
      {icon && (
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-brand-200/50 blur-xl" />
          <div className="relative rounded-full bg-gradient-to-br from-brand-50 to-brand-100 p-4 text-brand-700 dark:from-brand-900/40 dark:to-brand-900/20 dark:text-brand-300">
            {icon}
          </div>
        </div>
      )}
      <h4 className="text-sm font-semibold text-ink-900 dark:text-white">{title}</h4>
      {body && <p className="max-w-sm text-sm text-ink-500 dark:text-ink-400">{body}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-ink-100 dark:bg-ink-800",
        className
      )}
    />
  );
}
