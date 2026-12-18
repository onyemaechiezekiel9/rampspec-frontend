const TELEMETRY_PREFERENCE_KEY = "rampspec:telemetry-opt-out";

export interface TelemetryPreferenceState {
  status: "loading" | "success" | "error" | "unauthorized";
  value?: boolean;
  error?: string;
}

/**
 * Get the stored telemetry opt-out preference from localStorage.
 * Returns null if not set, true if opted out, false if opted in.
 */
export function getStoredPreference(): boolean | null {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(TELEMETRY_PREFERENCE_KEY);
    if (stored === null) {
      return null;
    }
    return stored === "true";
  } catch (error) {
    // localStorage access may fail in some privacy modes or restricted contexts
    console.error("Failed to read telemetry preference from localStorage:", error);
    return null;
  }
}

/**
 * Set the telemetry opt-out preference in localStorage.
 * @param optOut - true to opt out, false to opt in
 * @returns true if successful, false otherwise
 */
export function setStoredPreference(optOut: boolean): boolean {
  if (typeof window === "undefined" || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(TELEMETRY_PREFERENCE_KEY, String(optOut));
    return true;
  } catch (error) {
    // localStorage access may fail in some privacy modes or restricted contexts
    console.error("Failed to write telemetry preference to localStorage:", error);
    return false;
  }
}

/**
 * Clear the telemetry opt-out preference from localStorage.
 * @returns true if successful, false otherwise
 */
export function clearStoredPreference(): boolean {
  if (typeof window === "undefined" || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.removeItem(TELEMETRY_PREFERENCE_KEY);
    return true;
  } catch (error) {
    console.error("Failed to clear telemetry preference from localStorage:", error);
    return false;
  }
}

/**
 * Get the effective telemetry opt-out setting.
 * Combines environment default with stored preference.
 * - If environment is disabled, telemetry is always disabled
 * - Otherwise, use stored preference if available, fall back to environment default
 * @param environmentDefault - The environment-level NEXT_PUBLIC_TELEMETRY_OPTOUT setting
 * @returns true if telemetry should be opted out
 */
export function getEffectiveOptOut(environmentDefault: boolean): boolean {
  // Environment opt-out always takes precedence
  if (environmentDefault) {
    return true;
  }

  // Check stored preference, default to environment setting
  const stored = getStoredPreference();
  return stored ?? environmentDefault;
}
