// Generic rAF-coalesced vertical row windowing hook for large scrollable tables and lists.
import { useEffect, useRef, useState, type RefObject } from "react";

export interface UseVirtualWindowOptions {
  itemCount: number;
  rowHeight: number;
  overscan?: number;
  headerOffsetPx?: number;
  minCount?: number;
  enabled?: boolean;
  defaultViewportHeight?: number;
  resetDeps?: readonly unknown[];
  observeDeps?: readonly unknown[];
}

export interface VirtualWindowResult<T extends HTMLElement = HTMLDivElement> {
  containerRef: RefObject<T>;
  onScroll: () => void;
  isWindowed: boolean;
  startIdx: number;
  endIdx: number;
  topPad: number;
  bottomPad: number;
}

/**
 * Compute visible row bounds (`startIdx..endIdx`) and spacer heights with single-rAF scroll coalescing.
 */
export function useVirtualWindow<T extends HTMLElement = HTMLDivElement>({
  itemCount,
  rowHeight,
  overscan = 20,
  headerOffsetPx = 0,
  minCount = 150,
  enabled = true,
  defaultViewportHeight = 480,
  resetDeps = [],
  observeDeps = [],
}: UseVirtualWindowOptions): VirtualWindowResult<T> {
  const containerRef = useRef<T | null>(null);
  const scrollRafRef = useRef(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(defaultViewportHeight);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = 0;
    setScrollTop(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let rafId = 0;
    const syncHeight = () => setViewportHeight(el.clientHeight || defaultViewportHeight);
    syncHeight();
    const obs = new ResizeObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncHeight);
    });
    obs.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultViewportHeight, itemCount, ...observeDeps]);

  useEffect(
    () => () => {
      if (scrollRafRef.current) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    },
    []
  );

  const onScroll = () => {
    const el = containerRef.current;
    if (!el || scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      if (containerRef.current) {
        setScrollTop(containerRef.current.scrollTop);
      }
    });
  };

  const isWindowed = enabled && itemCount > minCount;
  const startIdx = isWindowed
    ? Math.max(0, Math.floor(Math.max(0, scrollTop - headerOffsetPx) / rowHeight) - overscan)
    : 0;
  const endIdx = isWindowed
    ? Math.min(itemCount, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan)
    : itemCount;
  const topPad = isWindowed ? startIdx * rowHeight : 0;
  const bottomPad = isWindowed ? (itemCount - endIdx) * rowHeight : 0;

  return {
    containerRef,
    onScroll,
    isWindowed,
    startIdx,
    endIdx,
    topPad,
    bottomPad,
  };
}
