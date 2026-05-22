import { cn } from "@/lib/utils";

export function KlusterLogo({
  className,
  mono,
  size = 32,
}: {
  className?: string;
  mono?: boolean;
  size?: number;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl shadow-sm",
          mono ? "bg-white text-brand-700" : "bg-gradient-to-br from-brand-500 to-brand-700 text-white"
        )}
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 32 32"
          width={size * 0.65}
          height={size * 0.65}
          fill="currentColor"
          aria-hidden
        >
          <path d="M9 21l2-6 6-2-6-2-2-6-2 6-6 2 6 2zM23 25l1-3 3-1-3-1-1-3-1 3-3 1 3 1z" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn("text-base font-semibold tracking-tight", mono ? "text-white" : "text-ink-900")}>
          Kluster
        </span>
        <span className={cn("text-[10px] uppercase tracking-widest", mono ? "text-white/70" : "text-ink-400")}>
          by rviv
        </span>
      </span>
    </div>
  );
}
