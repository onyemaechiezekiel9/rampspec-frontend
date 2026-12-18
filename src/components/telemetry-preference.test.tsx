import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { TelemetryPreference } from "./telemetry-preference";
import * as preferences from "@/lib/telemetry/preferences";

describe("TelemetryPreference component", () => {
  let localStorageMock: Record<string, string>;

  beforeEach(() => {
    localStorageMock = {};
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => localStorageMock[key] ?? null,
        setItem: (key: string, value: string) => {
          localStorageMock[key] = value;
        },
        removeItem: (key: string) => {
          delete localStorageMock[key];
        },
        clear: () => {
          localStorageMock = {};
        },
      },
    });
  });

  afterEach(() => {
    localStorageMock = {};
    vi.clearAllMocks();
  });

  describe("loading state", () => {
    it("renders loading state initially", () => {
      render(<TelemetryPreference />);
      expect(screen.getByText(/loading.../i)).toBeInTheDocument();
    });

    it("disables checkbox during loading", () => {
      render(<TelemetryPreference />);
      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).toBeDisabled();
    });
  });

  describe("success state", () => {
    it("renders with opted-in state when no preference is stored", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
        expect(checkbox).toBeChecked(); // No preference = opted in
      });
    });

    it("renders with opted-in state when preference is false", async () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "false";
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).toBeChecked();
      });
    });

    it("renders with opted-out state when preference is true", async () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "true";
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeChecked();
      });
    });

    it("displays help text", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        expect(
          screen.getByText(/Share telemetry \(help improve RampSpec\)/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe("changing preference", () => {
    it("saves opted-out preference when unchecking", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).toBeChecked();
      });

      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("true");
      });
    });

    it("saves opted-in preference when checking", async () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "true";
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeChecked();
      });

      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("false");
      });
    });

    it("updates UI after successful save", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).toBeChecked();
      });

      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(checkbox).not.toBeChecked();
      });
    });
  });

  describe("error state", () => {
    it("renders error message when localStorage fails to read", async () => {
      vi.spyOn(preferences, "getStoredPreference").mockImplementation(() => {
        throw new Error("Storage disabled");
      });

      render(<TelemetryPreference />);

      await waitFor(() => {
        expect(screen.getByText(/Could not load telemetry preference/i)).toBeInTheDocument();
        expect(screen.getByText(/Storage disabled/i)).toBeInTheDocument();
      });
    });

    it("renders error message when localStorage fails to write", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      vi.spyOn(preferences, "setStoredPreference").mockReturnValue(false);

      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(screen.getByText(/Failed to save preference/i)).toBeInTheDocument();
      });
    });
  });

  describe("accessibility", () => {
    it("has accessible label", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).toBeInTheDocument();
      });
    });

    it("checkbox is keyboard accessible", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      expect(checkbox).toHaveFocus === false; // Not focused initially
      checkbox.focus();
      expect(checkbox).toHaveFocus();
    });
  });

  describe("boundary conditions", () => {
    it("handles stale state gracefully", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      // Simulate external change
      localStorageMock["rampspec:telemetry-opt-out"] = "true";

      // Component state doesn't auto-update (expected behavior for local preference)
      const checkbox = screen.getByLabelText("Allow telemetry data collection");
      expect(checkbox).toBeChecked(); // Still shows old state
    });

    it("handles multiple rapid changes", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      const checkbox = screen.getByLabelText("Allow telemetry data collection");

      // Rapid clicks
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);

      await waitFor(() => {
        // Should end up in opted-out state (odd number of clicks from opted-in)
        expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("true");
      });
    });
  });

  describe("regression tests", () => {
    it("does not render authorization error for normal users", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      expect(screen.queryByText(/unauthorized/i)).not.toBeInTheDocument();
    });

    it("preserves existing UI styles and layout", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      const label = screen.getByText(/Share telemetry/i).closest("label");
      expect(label).toHaveClass("flex", "items-center", "gap-3", "text-sm");
    });

    it("does not expose identity data in preference", async () => {
      render(<TelemetryPreference />);

      await waitFor(() => {
        const checkbox = screen.getByLabelText("Allow telemetry data collection");
        expect(checkbox).not.toBeDisabled();
      });

      fireEvent.click(checkbox);

      await waitFor(() => {
        // Preference value should only be "true" or "false", no user data
        const stored = localStorageMock["rampspec:telemetry-opt-out"];
        expect(["true", "false"]).toContain(stored);
      });
    });
  });
});
