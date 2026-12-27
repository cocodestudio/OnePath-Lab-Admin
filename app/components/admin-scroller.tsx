"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function AdminScroller({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Instant scroll-to-top on route change with native browser scrolling
  useEffect(() => {
    if (wrapperRef.current) {
      wrapperRef.current.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <main ref={wrapperRef} className="page-wrapper">
      <div style={{ minHeight: "100%", width: "100%", maxWidth: "100%", minWidth: 0 }}>
        {children}
      </div>
    </main>
  );
}
