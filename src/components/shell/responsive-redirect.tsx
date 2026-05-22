"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

// On mobile viewports, automatically push to the /m/* mobile shell for
// the most-frequented pages (inbox, contacts, etc.). Users can still
// navigate to desktop routes via direct links if they want.
const MAP: Record<string, string> = {
  "/inbox": "/m/chats",
  "/contacts": "/m/contacts",
  "/broadcasts": "/m/broadcasts",
  "/analytics": "/m/analytics",
  "/settings": "/m/settings",
};

const REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MAP).map(([k, v]) => [v, k])
);

export function ResponsiveRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isMobile = window.innerWidth < 768;
    if (isMobile && MAP[pathname]) {
      router.replace(MAP[pathname]);
    } else if (!isMobile && REVERSE[pathname]) {
      router.replace(REVERSE[pathname]);
    }
  }, [pathname, router]);

  return null;
}
