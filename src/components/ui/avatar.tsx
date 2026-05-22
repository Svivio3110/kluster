"use client";

import Image from "next/image";
import { useState } from "react";
import { initials, cn } from "@/lib/utils";

type Props = {
  name: string;
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  status?: "online" | "away" | "offline";
};

const sizes = {
  xs: { box: "h-6 w-6 text-[10px]", dot: "h-1.5 w-1.5" },
  sm: { box: "h-8 w-8 text-xs", dot: "h-2 w-2" },
  md: { box: "h-10 w-10 text-sm", dot: "h-2.5 w-2.5" },
  lg: { box: "h-12 w-12 text-base", dot: "h-3 w-3" },
  xl: { box: "h-20 w-20 text-2xl", dot: "h-3.5 w-3.5" },
};

const statusColor = {
  online: "bg-emerald-500",
  away: "bg-amber-400",
  offline: "bg-ink-300",
};

export function Avatar({ name, src, size = "md", className, status }: Props) {
  const [errored, setErrored] = useState(false);
  const s = sizes[size];
  const showImg = !!src && !errored;
  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-semibold text-white",
          s.box
        )}
      >
        {showImg ? (
          <Image
            src={src!}
            alt={name}
            width={96}
            height={96}
            unoptimized
            className="h-full w-full object-cover"
            onError={() => setErrored(true)}
          />
        ) : (
          <span>{initials(name)}</span>
        )}
      </div>
      {status && (
        <span
          className={cn(
            "absolute -bottom-0 -right-0 rounded-full ring-2 ring-white",
            s.dot,
            statusColor[status]
          )}
        />
      )}
    </div>
  );
}
