export { sanitizeSpan } from "./sanitize";
export {
  getStoredPreference,
  setStoredPreference,
  clearStoredPreference,
  getEffectiveOptOut,
  type TelemetryPreferenceState,
} from "./preferences";

/**
 * Get the effective telemetry opt-out setting for the current context.
 * Uses environment default as base, with client-side preference override.
 * Note: Returns environment default on server, should use with client components for preference.
 */
export function telemetryOptOut() {
  const environmentDefault = process.env.NEXT_PUBLIC_TELEMETRY_OPTOUT === "true";
  
  // On server or when preferences can't be accessed, use environment default
  if (typeof window === "undefined") {
    return environmentDefault;
  }

  // On client, layer stored preference over environment default
  try {
    const { getEffectiveOptOut } = require("./preferences");
    return getEffectiveOptOut(environmentDefault);
  } catch {
    // Fallback to environment default if preference module fails
    return environmentDefault;
  }
}
