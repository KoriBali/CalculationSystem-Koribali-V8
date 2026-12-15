import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a CSS media query via useSyncExternalStore.
 * Keeps conditional mobile/desktop layouts free of duplicate DOM ids so
 * `document.getElementById`-based validation scrolling stays accurate.
 */
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onStoreChange) => {
      if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
      ) {
        return () => {};
      }
      const mediaQueryList = window.matchMedia(query);
      if (typeof mediaQueryList.addEventListener === "function") {
        mediaQueryList.addEventListener("change", onStoreChange);
        return () =>
          mediaQueryList.removeEventListener("change", onStoreChange);
      }
      mediaQueryList.addListener(onStoreChange);
      return () => mediaQueryList.removeListener(onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return false;
    }
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/**
 * True below Tailwind's `md` breakpoint (< 768px), where diagram-overlaid
 * inputs become cramped and switch to the structured mobile form + diagram modal.
 */
export function useIsMobileDiagramViewport() {
  return useMediaQuery("(max-width: 767px)");
}
