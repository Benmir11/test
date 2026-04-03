import { MobileContainer } from "@/components/layout/MobileContainer";
import { ChevronLeft, CheckCircle2, XCircle, Zap, Pause } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { MOCK_AUTOMATIONS } from "@/data/automationsMock";
import { cn } from "@/lib/utils";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-white/5 last:border-0">
      <p className="text-[13px] text-white/40 flex-shrink-0">{label}</p>
      <p className="text-[13px] text-white font-medium text-right">{value}</p>
    </div>
  );
}

export function AutomationsDetailPage({ id }: { id: string }) {
  const [, setLocation] = useLocation();
  const automation = MOCK_AUTOMATIONS.find((a) => a.id === id) ?? MOCK_AUTOMATIONS[0];
  const isActive = automation.status === "active";

  return (
    <MobileContainer>
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button onClick={() => setLocation("/automations")} className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <p className="flex-1 text-sm font-bold text-white truncate">{automation.name}</p>
        <span className={cn(
          "text-[10px] font-semibold px-2.5 py-1 rounded-full",
          isActive ? "bg-emerald-500/15 text-emerald-400" : "bg-white/10 text-white/40",
        )}>
          {isActive ? "Active" : "Paused"}
        </span>
      </header>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-5 space-y-5"
        >
          {/* Details card */}
          <div className="bg-card border border-white/8 rounded-2xl px-4">
            <Row label="Trigger"   value={automation.trigger}   />
            <Row label="Condition" value={automation.condition} />
            <Row label="Action"    value={automation.action}    />
            <Row label="Channel"   value={automation.channel}   />
            <Row label="Last run"  value={automation.lastRun}   />
          </div>

          {/* Recent runs */}
          <div>
            <p className="text-xs font-bold text-white/35 uppercase tracking-wider mb-3 px-1">Recent Runs</p>
            <div className="space-y-2">
              {automation.runs.map((run, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3 bg-card border border-white/8 rounded-xl">
                  <p className="text-[13px] text-white/60">{run.date}</p>
                  <div className="flex items-center gap-1.5">
                    {run.result === "success"
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      : <XCircle className="w-4 h-4 text-red-400" />
                    }
                    <span className={cn("text-[12px] font-semibold capitalize", run.result === "success" ? "text-emerald-400" : "text-red-400")}>
                      {run.result}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pb-4">
            <button
              onClick={() => setLocation(`/automations/new`)}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              <Zap className="w-4 h-4" />
              Edit Automation
            </button>
            <button className="w-full py-3.5 rounded-2xl bg-card border border-white/10 text-sm font-semibold text-white/60 flex items-center justify-center gap-2 active:bg-white/5 transition-colors">
              <Pause className="w-4 h-4" />
              {isActive ? "Pause" : "Resume"} Automation
            </button>
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
