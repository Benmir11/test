import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

type Status = "healthy" | "partial" | "error";

const CONFIG: Record<Status, { label: string; bg: string; text: string; border: string; Icon: React.ElementType }> = {
  healthy: {
    label: "Healthy Preview",
    bg: "bg-emerald-500/15",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
    Icon: CheckCircle2,
  },
  partial: {
    label: "Needs Improvement",
    bg: "bg-amber-500/15",
    text: "text-amber-400",
    border: "border-amber-500/30",
    Icon: AlertTriangle,
  },
  error: {
    label: "Preview Failed",
    bg: "bg-red-500/15",
    text: "text-red-400",
    border: "border-red-500/30",
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, bg, text, border, Icon } = CONFIG[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border", bg, text, border)}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}
