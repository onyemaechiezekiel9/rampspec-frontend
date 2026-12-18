import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Loader2,
  HelpCircle,
} from "lucide-react";

const styles = {
  success: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-red-100 text-red-800",
  error: "bg-red-100 text-red-800",
  info: "bg-cyan-100 text-cyan-800",
  neutral: "bg-slate-100 text-slate-700",
} as const;

const iconMap = {
  success: CheckCircle2,
  warning: AlertCircle,
  danger: XCircle,
  error: XCircle,
  info: HelpCircle,
  neutral: HelpCircle,
} as const;

const prefixMap = {
  success: "✓",
  warning: "⚠",
  danger: "✕",
  error: "✕",
  info: "ℹ",
  neutral: "−",
} as const;

export type StatusBadgeVariant = keyof typeof styles;

interface StatusBadgeProps {
  status: StatusBadgeVariant;
  children: React.ReactNode;
  variant?: "icon" | "text" | "none";
}

export function StatusBadge({
  status,
  children,
  variant = "icon",
}: StatusBadgeProps) {
  const Icon = iconMap[status];
  const hasText = typeof children === "string";

  // Avoid duplicate cues for compact labels
  const showCue = variant !== "none";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        styles[status],
      )}
      role="status"
      aria-label={`${status}: ${children}`}
    >
      {showCue && variant === "icon" && (
        <Icon size={14} aria-hidden="true" className="flex-shrink-0" />
      )}
      {showCue && variant === "text" && (
        <span
          className="flex-shrink-0 font-bold"
          aria-hidden="true"
          title={status}
        >
          {prefixMap[status]}
        </span>
      )}
      {children}
    </span>
  );
}
