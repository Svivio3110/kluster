import { cn, labelColor } from "@/lib/utils";

export function LabelBadge({
  name,
  color,
  className,
}: {
  name: string;
  color: string;
  className?: string;
}) {
  const c = labelColor(color);
  return (
    <span className={cn("badge", c.bg, c.text, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
      {name}
    </span>
  );
}

export function StatusBadge({ status }: { status: "open" | "pending" | "resolved" }) {
  const map = {
    open: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    resolved: "bg-ink-100 text-ink-700",
  } as const;
  return <span className={cn("badge", map[status])}>{status}</span>;
}
