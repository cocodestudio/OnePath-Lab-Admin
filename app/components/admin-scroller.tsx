"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function AdminScroller({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    // Skip on small mobile screens (< 768px) where native touch scrolling is ideal
    if (window.innerWidth < 768) return;

    const lenis = new Lenis({
      wrapper,
      content,
      eventsTarget: wrapper,
      lerp: 0.1,
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      syncTouch: false,
      autoResize: true,
      allowNestedScroll: true,
      prevent: (node) => {
        if (!node) return false;
        const el = node as HTMLElement;
        // Allow modals / dialogs to scroll natively
        if (
          el.closest?.(
            "[data-lenis-prevent], [data-lenis-prevent-wheel], [role='dialog'], [aria-modal='true']"
          )
        ) {
          return true;
        }
        // Allow elements with their own internal scrollbar to scroll natively
        if (el !== wrapper && el !== content && el.scrollHeight > el.clientHeight + 2) {
          const style = window.getComputedStyle(el);
          if (style.overflowY === "auto" || style.overflowY === "scroll") {
            return true;
          }
        }
        return false;
      },
    });

    lenisRef.current = lenis;

    // Instant ResizeObserver to update scroll limits when content changes size
    const ro = new ResizeObserver(() => {
      lenis.resize();
    });
    ro.observe(wrapper);
    ro.observe(content);

    // MutationObserver to immediately update scroll dimensions on async data loading
    const mo = new MutationObserver(() => {
      lenis.resize();
    });
    mo.observe(content, { childList: true, subtree: true });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const t1 = setTimeout(() => lenis.resize(), 100);
    const t2 = setTimeout(() => lenis.resize(), 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Instant scroll-to-top on route change
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
      lenisRef.current.resize();
    }
    if (wrapperRef.current) {
      wrapperRef.current.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <main ref={wrapperRef} className="page-wrapper">
      <div ref={contentRef} style={{ minHeight: "100%" }}>
        {children}
      </div>
    </main>
  );
}
