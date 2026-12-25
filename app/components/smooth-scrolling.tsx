"use client";

import { ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";

export function SmoothScrolling({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);

  return <>{children}</>;
}
