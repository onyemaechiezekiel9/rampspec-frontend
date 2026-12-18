/**
 * Utility for announcing status updates to screen reader users.
 * Uses a singleton live region pattern to avoid focus theft and duplication.
 */

export type Politeness = "polite" | "assertive";

export interface AnnouncementOptions {
  /**
   * "assertive" for time-sensitive updates (errors, success completion)
   * "polite" for non-urgent updates (loading states)
   */
  politeness?: Politeness;
}

class StatusAnnouncer {
  private region: HTMLDivElement | null = null;
  private lastMessage: string = "";

  /**
   * Ensures live region exists in the DOM.
   * Returns or creates the hidden ARIA live region for announcements.
   */
  private ensureRegion(politeness: Politeness): HTMLDivElement {
    // Check if region already exists
    if (this.region && this.region.parentNode) {
      this.region.setAttribute("aria-live", politeness);
      return this.region;
    }

    // Create new region
    const region = document.createElement("div");
    region.setAttribute("aria-live", politeness);
    region.setAttribute("aria-atomic", "true");
    region.className =
      "sr-only pointer-events-none absolute left-[-10000px] top-0 w-1 overflow-hidden";

    // Append to body or document element
    const container = document.body || document.documentElement;
    container.appendChild(region);

    this.region = region;
    return region;
  }

  /**
   * Announces a message to screen readers.
   * Deduplicates consecutive identical messages.
   *
   * @param message - The message to announce (should not contain sensitive data)
   * @param options - Configuration options
   */
  announce(message: string, options: AnnouncementOptions = {}): void {
    // Deduplicate: don't announce the same message twice in a row
    if (message === this.lastMessage) {
      return;
    }

    this.lastMessage = message;

    const politeness = options.politeness ?? "polite";
    const region = this.ensureRegion(politeness);

    // Clear region to trigger re-announcement (some screen readers cache content)
    region.textContent = "";

    // Use requestAnimationFrame to ensure the clear is processed before setting new content
    requestAnimationFrame(() => {
      region.textContent = message;
    });
  }

  /**
   * Clears the live region.
   */
  clear(): void {
    if (this.region) {
      this.region.textContent = "";
      this.lastMessage = "";
    }
  }

  /**
   * Removes the live region from the DOM.
   * Useful for cleanup in tests or when announcements are no longer needed.
   */
  destroy(): void {
    if (this.region && this.region.parentNode) {
      this.region.parentNode.removeChild(this.region);
    }
    this.region = null;
    this.lastMessage = "";
  }
}

// Singleton instance
let instance: StatusAnnouncer | null = null;

/**
 * Gets or creates the global status announcer instance.
 */
function getAnnouncer(): StatusAnnouncer {
  if (!instance) {
    instance = new StatusAnnouncer();
  }
  return instance;
}

/**
 * Public API: announce a status update to screen readers
 */
export function announce(
  message: string,
  options: AnnouncementOptions = {}
): void {
  getAnnouncer().announce(message, options);
}

/**
 * Public API: clear the live region
 */
export function clearAnnouncement(): void {
  getAnnouncer().clear();
}

/**
 * Public API: destroy the announcer (mainly for testing)
 */
export function destroyAnnouncer(): void {
  if (instance) {
    instance.destroy();
    instance = null;
  }
}

// Message templates for common scenarios
export const announcements = {
  // Loading states
  loading: "Loading...",
  submitting: "Submitting request...",
  polling: (attempt: number) => `Checking status (attempt ${attempt})...`,
  searching: "Searching...",
  downloading: "Downloading file...",

  // Success states
  submitted: "Request submitted successfully.",
  completed: "Operation completed successfully.",
  downloaded: "File downloaded successfully.",

  // Error states
  error: (message?: string) =>
    message ? `Error: ${message}` : "An error occurred. Please try again.",
  submissionFailed: "Request submission failed. Please try again.",
  pollFailed: "Failed to check status. Please refresh and try again.",
  downloadFailed: "File download failed. Please try again.",

  // Boundary states
  empty: "No results found.",
  stale: "Status update timed out. Results may be incomplete.",
  unauthorized: "You don't have permission to access this resource.",
  connectionLost: "Connection lost. Please check your network.",
};
