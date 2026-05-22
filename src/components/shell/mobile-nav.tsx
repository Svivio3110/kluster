"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Sidebar } from "@/components/shell/sidebar";
import { usePathname } from "next/navigation";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-ghost h-9 w-9 p-0 md:hidden"
        title="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex md:hidden animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div className="bg-ink-900/40 absolute inset-0" />
          <div
            className="relative z-10 h-full animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-20 btn-ghost h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </button>
            <Sidebar inDrawer />
          </div>
        </div>
      )}
    </>
  );
}
