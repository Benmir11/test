import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type QualityRowProps = {
  label: string;
  value: string;
  ok: boolean;
  hint?: string;
  last?: boolean;
};

export function QualityRow({ label, value, ok, hint, last }: QualityRowProps) {
  return (
    <div className={cn("px-4 py-3 flex items-center justify-between gap-3", !last && "border-b border-white/5")}>
      <div className="min-w-0">
        <p className="text-[13px] text-white/70">{label}</p>
        {hint && <p className="text-[10px] text-white/30 mt-0.5">{hint}</p>}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={cn("text-[13px] font-semibold", ok ? "text-white" : "text-red-300")}>{value}</span>
        {ok
          ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          : <XCircle className="w-3.5 h-3.5 text-red-400" />
        }
      </div>
    </div>
  );
}
