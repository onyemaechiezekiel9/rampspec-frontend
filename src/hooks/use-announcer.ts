/**
 * React hook for announcing status updates to screen readers.
 * Provides easy integration of accessibility announcements in components.
 */

import { useEffect, useRef } from "react";
import { announce, clearAnnouncement } from "@/lib/ui/announce";
import type { AnnouncementOptions } from "@/lib/ui/announce";

interface UseAnnouncerOptions {
  /**
   * If true, automatically clears the announcement when the component unmounts.
   * Defaults to true.
   */
  autoClear?: boolean;
}

/**
 * Hook for making accessible announcements to screen readers.
 *
 * @param options - Configuration options
 * @returns Object with announce and clear functions
 *
 * @example
 * ```tsx
 * const { announce } = useAnnouncer();
 *
 * // Later in a handler:
 * announce("File uploaded successfully", { politeness: "assertive" });
 * ```
 */
export function useAnnouncer(options: UseAnnouncerOptions = {}) {
  const { autoClear = true } = options;
  const announcerRef = useRef<{ announce: typeof announce; clear: typeof clearAnnouncement }>({
    announce,
    clear: clearAnnouncement,
  });

  useEffect(() => {
    return () => {
      if (autoClear) {
        announcerRef.current.clear();
      }
    };
  }, [autoClear]);

  return {
    announce: (message: string, announcementOptions?: AnnouncementOptions) =>
      announcerRef.current.announce(message, announcementOptions),
    clear: () => announcerRef.current.clear(),
  };
}
