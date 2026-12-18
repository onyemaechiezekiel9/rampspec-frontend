"use client";

import { useEffect, useState } from "react";
import {
  getStoredPreference,
  setStoredPreference,
  type TelemetryPreferenceState,
} from "@/lib/telemetry/preferences";

export function TelemetryPreference() {
  const [state, setState] = useState<TelemetryPreferenceState>({
    status: "loading",
  });

  useEffect(() => {
    try {
      const stored = getStoredPreference();
      setState({
        status: "success",
        value: stored ?? false, // Default to opted-in if no preference set
      });
    } catch (error) {
      setState({
        status: "error",
        error:
          error instanceof Error ? error.message : "Failed to load preference",
      });
    }
  }, []);

  const handleChange = (optOut: boolean) => {
    const success = setStoredPreference(optOut);
    if (success) {
      setState({
        status: "success",
        value: optOut,
      });
    } else {
      setState({
        status: "error",
        error: "Failed to save preference",
      });
    }
  };

  if (state.status === "loading") {
    return (
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" disabled /> Share telemetry (loading...)
      </label>
    );
  }

  if (state.status === "error") {
    return (
      <div className="text-sm text-red-600">
        Could not load telemetry preference: {state.error}
      </div>
    );
  }

  return (
    <label className="flex items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={!state.value} // Inverted: checked means opted IN
        onChange={(e) => handleChange(!e.target.checked)}
        aria-label="Allow telemetry data collection"
      />
      Share telemetry (help improve RampSpec)
    </label>
  );
}
