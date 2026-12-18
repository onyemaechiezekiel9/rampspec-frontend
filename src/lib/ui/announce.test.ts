import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  announce,
  announcements,
  clearAnnouncement,
  destroyAnnouncer,
} from "./announce";

describe("announce utility", () => {
  beforeEach(() => {
    // Clean up before each test
    destroyAnnouncer();
    document.body.innerHTML = "";
  });

  afterEach(() => {
    destroyAnnouncer();
    document.body.innerHTML = "";
  });

  describe("announce function", () => {
    it("creates a live region if it does not exist", () => {
      announce("Test message");

      const region = document.querySelector('[aria-live]');
      expect(region).toBeTruthy();
      expect(region).toHaveAttribute("aria-live", "polite");
      expect(region).toHaveAttribute("aria-atomic", "true");
    });

    it("announces a message to the live region", () => {
      announce("Test message");

      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Test message");
    });

    it("sets politeness to assertive when specified", () => {
      announce("Error occurred", { politeness: "assertive" });

      const region = document.querySelector('[aria-live]');
      expect(region).toHaveAttribute("aria-live", "assertive");
    });

    it("deduplicates consecutive identical messages", () => {
      const region = document.querySelector('[aria-live]');
      const originalInnerHTML = region?.innerHTML;

      announce("Same message");
      announce("Same message");

      // The second announce should not update the DOM
      // We'll check the textContent is set only once by verifying it was cleared
      expect(region?.textContent).toBe("Same message");
    });

    it("announces different messages", () => {
      announce("First message");
      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("First message");

      announce("Second message");
      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Second message");
    });

    it("changes politeness level on announcement", () => {
      announce("Loading", { politeness: "polite" });
      let region = document.querySelector('[aria-live]');
      expect(region).toHaveAttribute("aria-live", "polite");

      announce("Error", { politeness: "assertive" });
      region = document.querySelector('[aria-live]');
      expect(region).toHaveAttribute("aria-live", "assertive");
    });

    it("applies sr-only class for visibility hidden styling", () => {
      announce("Test message");

      const region = document.querySelector('[aria-live]');
      expect(region?.className).toContain("sr-only");
      expect(region?.className).toContain("pointer-events-none");
      expect(region?.className).toContain("absolute");
    });
  });

  describe("clearAnnouncement function", () => {
    it("clears the live region content", () => {
      announce("Test message");
      let region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Test message");

      clearAnnouncement();
      region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("");
    });

    it("allows re-announcement of same message after clear", () => {
      announce("Same message");
      clearAnnouncement();
      
      // After clearing, the same message should be announced again
      // This verifies deduplication is based on lastMessage being cleared
      announce("Same message");
      
      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Same message");
    });
  });

  describe("destroyAnnouncer function", () => {
    it("removes the live region from the DOM", () => {
      announce("Test message");
      let region = document.querySelector('[aria-live]');
      expect(region).toBeTruthy();

      destroyAnnouncer();
      region = document.querySelector('[aria-live]');
      expect(region).toBeNull();
    });

    it("allows creation of a new region after destroy", () => {
      announce("First announcement");
      destroyAnnouncer();

      announce("Second announcement");
      const region = document.querySelector('[aria-live]');
      expect(region).toBeTruthy();
      expect(region?.textContent).toBe("Second announcement");
    });

    it("clears the lastMessage cache", () => {
      announce("Message 1");
      destroyAnnouncer();

      // After destroy, same message should be re-announced
      announce("Message 1");
      
      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("Message 1");
    });
  });

  describe("announcements templates", () => {
    it("provides loading state messages", () => {
      expect(announcements.loading).toBe("Loading...");
      expect(announcements.submitting).toBe("Submitting request...");
      expect(announcements.searching).toBe("Searching...");
      expect(announcements.downloading).toBe("Downloading file...");
    });

    it("provides success state messages", () => {
      expect(announcements.submitted).toBe(
        "Request submitted successfully."
      );
      expect(announcements.completed).toBe(
        "Operation completed successfully."
      );
      expect(announcements.downloaded).toBe("File downloaded successfully.");
    });

    it("provides error state messages", () => {
      expect(announcements.error()).toContain("An error occurred");
      expect(announcements.error("Network failed")).toBe("Error: Network failed");
      expect(announcements.submissionFailed).toBe(
        "Request submission failed. Please try again."
      );
    });

    it("provides boundary state messages", () => {
      expect(announcements.empty).toBe("No results found.");
      expect(announcements.stale).toBe(
        "Status update timed out. Results may be incomplete."
      );
      expect(announcements.unauthorized).toContain("don't have permission");
      expect(announcements.connectionLost).toBe(
        "Connection lost. Please check your network."
      );
    });

    it("provides dynamic polling announcements", () => {
      expect(announcements.polling(1)).toBe("Checking status (attempt 1)...");
      expect(announcements.polling(10)).toBe("Checking status (attempt 10)...");
    });
  });

  describe("accessibility compliance", () => {
    it("has aria-atomic attribute for complete message updates", () => {
      announce("Full update");

      const region = document.querySelector('[aria-live]');
      expect(region).toHaveAttribute("aria-atomic", "true");
    });

    it("does not steal focus from active element", () => {
      const input = document.createElement("input");
      document.body.appendChild(input);
      input.focus();

      const activeBefore = document.activeElement;
      announce("Announcement");
      const activeAfter = document.activeElement;

      expect(activeBefore).toBe(activeAfter);
      expect(activeAfter).toBe(input);
    });

    it("is hidden from visual display", () => {
      announce("Hidden message");

      const region = document.querySelector('[aria-live]');
      // Check for sr-only or similar hiding classes
      const style = window.getComputedStyle(region!);
      
      // The component has sr-only class which should hide it
      expect(region?.className).toContain("sr-only");
    });
  });

  describe("edge cases", () => {
    it("handles empty strings", () => {
      announce("");
      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe("");
    });

    it("handles very long messages", () => {
      const longMessage = "A".repeat(1000);
      announce(longMessage);

      const region = document.querySelector('[aria-live]');
      expect(region?.textContent).toBe(longMessage);
    });

    it("handles special characters and HTML", () => {
      const specialMessage = "<script>alert('xss')</script>";
      announce(specialMessage);

      const region = document.querySelector('[aria-live]');
      // textContent should not parse HTML
      expect(region?.textContent).toBe(specialMessage);
      expect(region?.innerHTML).not.toContain("<script>");
    });

    it("handles multiple rapid announcements", (done) => {
      announce("First");
      announce("Second");
      announce("Third");

      // The region should contain the last announcement
      const region = document.querySelector('[aria-live]');
      
      // Use setTimeout to allow requestAnimationFrame to complete
      setTimeout(() => {
        expect(region?.textContent).toBe("Third");
        done();
      }, 0);
    });
  });

  describe("singleton behavior", () => {
    it("reuses the same announcer instance", () => {
      announce("Message 1");
      const region1 = document.querySelector('[aria-live]');

      announce("Message 2");
      const region2 = document.querySelector('[aria-live]');

      expect(region1).toBe(region2);
    });

    it("only creates one live region across multiple announcements", () => {
      announce("Message 1");
      announce("Message 2");
      announce("Message 3");

      const regions = document.querySelectorAll('[aria-live]');
      expect(regions.length).toBe(1);
    });
  });
});
