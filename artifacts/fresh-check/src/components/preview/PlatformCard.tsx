import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "pass" | "warn" | "fail";

const STATUS_CONFIG: Record<Status, { Icon: React.ElementType; color: string; bg: string }> = {
  pass: { Icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  warn: { Icon: AlertTriangle, color: "text-amber-400",  bg: "bg-amber-500/10"  },
  fail: { Icon: XCircle,       color: "text-red-400",    bg: "bg-red-500/10"    },
};

type PlatformCardProps = {
  name: string;
  color: string;
  status: Status;
  note: string;
};

export function PlatformCard({ name, color, status, note }: PlatformCardProps) {
  const { Icon, color: iconColor, bg } = STATUS_CONFIG[status];
  return (
    <div className={cn("rounded-xl p-3 border", bg,
      status === "pass" ? "border-emerald-500/15"
      : status === "warn" ? "border-amber-500/15"
      : "border-red-500/15"
    )}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <span className="text-[12px] font-bold text-white/80 flex-1">{name}</span>
        <Icon className={cn("w-3.5 h-3.5 flex-shrink-0", iconColor)} />
      </div>
      <p className="text-[10px] text-white/35 leading-snug">{note}</p>
    </div>
  );
}
