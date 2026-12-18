import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAnnouncer } from "./use-announcer";
import { destroyAnnouncer } from "@/lib/ui/announce";

describe("useAnnouncer hook", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    destroyAnnouncer();
  });

  afterEach(() => {
    document.body.innerHTML = "";
    destroyAnnouncer();
  });

  describe("announce method", () => {
    it("announces messages via the hook", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Test message");

      await waitFor(() => {
        const region = document.querySelector('[aria-live]');
        expect(region?.textContent).toBe("Test message");
      });
    });

    it("respects politeness option", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Error message", { politeness: "assertive" });

      await waitFor(() => {
        const region = document.querySelector('[aria-live]');
        expect(region).toHaveAttribute("aria-live", "assertive");
      });
    });

    it("deduplicates announcements", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Same message");
      const firstRegion = document.querySelector('[aria-live]');

      result.current.announce("Same message");
      const secondRegion = document.querySelector('[aria-live]');

      expect(firstRegion).toBe(secondRegion);
      expect(secondRegion?.textContent).toBe("Same message");
    });

    it("announces different messages", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Message 1");
      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Message 1");

      result.current.announce("Message 2");
      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Message 2");
    });
  });

  describe("clear method", () => {
    it("clears the live region", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Test message");
      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Test message");

      result.current.clear();
      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("");
    });

    it("allows re-announcement of cleared messages", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Message");
      result.current.clear();

      result.current.announce("Message");
      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Message");
    });
  });

  describe("autoClear option", () => {
    it("clears announcements on unmount by default", async () => {
      const { unmount } = renderHook(() => useAnnouncer());

      const { result } = renderHook(() => useAnnouncer());
      result.current.announce("Test message");

      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Test message");

      unmount();

      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("");
    });

    it("does not clear when autoClear is false", async () => {
      const { result, unmount } = renderHook(() =>
        useAnnouncer({ autoClear: false })
      );

      result.current.announce("Persistent message");

      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Persistent message");

      unmount();

      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Persistent message");
    });
  });

  describe("component lifecycle", () => {
    it("creates a live region on first announcement", async () => {
      const { result } = renderHook(() => useAnnouncer());

      let region = document.querySelector('[aria-live]');
      expect(region).toBeNull();

      result.current.announce("First announcement");

      await waitFor(() => {
        region = document.querySelector('[aria-live]');
        expect(region).toBeTruthy();
      });
    });

    it("maintains the same live region across multiple renders", async () => {
      const { result, rerender } = renderHook(() => useAnnouncer());

      result.current.announce("Message");
      const firstRegion = document.querySelector('[aria-live]');

      rerender();

      const secondRegion = document.querySelector('[aria-live]');
      expect(firstRegion).toBe(secondRegion);
    });

    it("handles multiple hook instances", async () => {
      const { result: hook1 } = renderHook(() => useAnnouncer());
      const { result: hook2 } = renderHook(() => useAnnouncer());

      hook1.current.announce("From hook 1");
      hook2.current.announce("From hook 2");

      const region = document.querySelector('[aria-live]');
      // Both hooks should use the same underlying announcer
      expect(region?.textContent).toBe("From hook 2");
    });
  });

  describe("async scenarios", () => {
    it("announces status during async operations", async () => {
      const { result } = renderHook(() => useAnnouncer());

      result.current.announce("Loading...", { politeness: "polite" });
      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Loading...");

      // Simulate async operation
      await new Promise((resolve) => setTimeout(resolve, 10));

      result.current.announce("Completed", { politeness: "assertive" });
      region = document.querySelector('[aria-live]');
      expect(region).toHaveAttribute("aria-live", "assertive");
      expect(region?.textContent).toBe("Completed");
    });

    it("handles cleanup during rapid state changes", async () => {
      const { result, unmount } = renderHook(() => useAnnouncer());

      result.current.announce("Step 1");
      result.current.announce("Step 2");

      await waitFor(() => {
        const region = document.querySelector('[aria-live]');
        expect(region?.textContent).toBe("Step 2");
      });

      unmount();

      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("");
    });
  });

  describe("error handling", () => {
    it("handles errors during announcement gracefully", async () => {
      const { result } = renderHook(() => useAnnouncer());

      // Should not throw
      expect(() => {
        result.current.announce("");
      }).not.toThrow();

      expect(() => {
        result.current.announce("   ");
      }).not.toThrow();
    });
  });
});
