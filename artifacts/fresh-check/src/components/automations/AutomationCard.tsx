import { cn } from "@/lib/utils";
import { ChevronRight, Zap, Pause } from "lucide-react";
import { useLocation } from "wouter";
import type { Automation } from "@/data/automationsMock";

export function AutomationCard({ automation }: { automation: Automation }) {
  const [, setLocation] = useLocation();
  const isActive = automation.status === "active";

  return (
    <button
      onClick={() => setLocation(`/automations/${automation.id}`)}
      className="w-full text-left bg-card border border-white/8 rounded-2xl px-4 py-4 active:bg-white/5 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5",
            isActive ? "bg-primary/15" : "bg-white/8",
          )}>
            {isActive
              ? <Zap className="w-4 h-4 text-primary" />
              : <Pause className="w-4 h-4 text-white/30" />
            }
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white leading-tight mb-1">{automation.name}</p>
            <p className="text-[11px] text-white/35 line-clamp-1 mb-2">
              Trigger: {automation.trigger}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn(
                "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                isActive
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-white/10 text-white/40",
              )}>
                {isActive ? "Active" : "Paused"}
              </span>
              <span className="text-[10px] text-white/25">via {automation.channel}</span>
              <span className="text-[10px] text-white/25">· {automation.lastRun}</span>
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0 mt-1" />
      </div>
    </button>
  );
}
