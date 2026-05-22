"use client";

import { useMemo } from "react";
import { generateQR } from "@/lib/qr";
import { cn } from "@/lib/utils";

export function QrCode({
  text,
  size = 224,
  className,
  fg = "#0f573e",
  bg = "transparent",
}: {
  text: string;
  size?: number;
  className?: string;
  fg?: string;
  bg?: string;
}) {
  const matrix = useMemo(() => {
    try {
      return generateQR(text);
    } catch {
      return [] as number[][];
    }
  }, [text]);

  if (!matrix.length) return null;
  const n = matrix.length;
  const cell = size / (n + 4);
  const offset = cell * 2; // quiet zone

  const cells: JSX.Element[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={offset + c * cell}
            y={offset + r * cell}
            width={cell + 0.4}
            height={cell + 0.4}
            fill={fg}
            rx={cell * 0.18}
          />
        );
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={cn(className)}
      role="img"
      aria-label={`QR code: ${text}`}
    >
      <rect width={size} height={size} fill={bg} />
      {cells}
    </svg>
  );
}
