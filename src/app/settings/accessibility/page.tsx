import { AppShell } from "@/components/app-shell";
import { TelemetryPreference } from "@/components/telemetry-preference";

export default function AccessibilityPage() {
  return (
    <AppShell
      title="Accessibility and locale"
      description="Set presentation preferences used across the console."
    >
      <section className="max-w-xl rounded-lg border border-line bg-surface p-6 shadow-panel">
        <label className="block text-sm font-semibold">
          Locale
          <select
            defaultValue="en-NG"
            className="mt-2 w-full rounded-md border border-line px-3 py-2 font-normal"
          >
            <option value="en-NG">English (Nigeria)</option>
            <option value="en-US">English (United States)</option>
          </select>
        </label>
        <label className="mt-5 flex items-center gap-3 text-sm">
          <input type="checkbox" defaultChecked /> Reduce motion
        </label>
        <div className="mt-5">
          <TelemetryPreference />
        </div>
        <p className="mt-5 text-sm text-muted">
          Dates, times, numbers, and time zones are formatted from the selected
          locale. Technical identifiers stay unchanged. Telemetry data is
          non-identifying and helps us understand feature usage and improve your
          experience.
        </p>
      </section>
    </AppShell>
  );
}
