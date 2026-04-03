import { MobileContainer } from "@/components/layout/MobileContainer";
import { StatusBadge } from "@/components/preview/StatusBadge";
import { PreviewCard } from "@/components/preview/PreviewCard";
import { IssueList } from "@/components/preview/IssueList";
import { SuggestionCard } from "@/components/preview/SuggestionCard";
import { MOCK_PREVIEW, MOCK_QUALITY_PARTIAL, MOCK_PROBLEMS, MOCK_FIXES } from "@/data/previewMock";
import { ChevronLeft, CheckCircle2, XCircle } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function SubHeading({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold text-white/35 uppercase tracking-wider mb-3 px-1">{children}</p>;
}

export function PreviewPartialPage() {
  const [, setLocation] = useLocation();

  return (
    <MobileContainer>
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button onClick={() => setLocation("/preview")} className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-white/40 truncate">{MOCK_PREVIEW.url}</p>
        </div>
        <StatusBadge status="partial" />
      </header>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-5 space-y-6"
        >
          {/* Summary banner */}
          <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-4">
            <p className="text-sm font-bold text-amber-300 mb-1">Partial metadata detected</p>
            <p className="text-[13px] text-amber-300/60 leading-relaxed">
              Some key Open Graph tags are missing or weak. Your link may appear incorrectly on certain platforms.
            </p>
          </div>

          {/* Preview card */}
          <div>
            <SubHeading>Preview Snapshot</SubHeading>
            <PreviewCard
              title={MOCK_PREVIEW.title}
              description="No description available."
              domain={MOCK_PREVIEW.domain}
            />
          </div>

          {/* Problems */}
          <div>
            <SubHeading>Issues Found</SubHeading>
            <IssueList issues={MOCK_PROBLEMS} />
          </div>

          {/* Quality rows */}
          <div>
            <SubHeading>Quality Analysis</SubHeading>
            <div className="bg-card border border-white/8 rounded-2xl overflow-hidden">
              {MOCK_QUALITY_PARTIAL.map((row, i) => (
                <div
                  key={row.label}
                  className={cn("flex items-center justify-between px-4 py-3", i < MOCK_QUALITY_PARTIAL.length - 1 && "border-b border-white/5")}
                >
                  <p className="text-[13px] text-white/60">{row.label}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-white">{row.value}</p>
                    {row.ok
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      : <XCircle className="w-3.5 h-3.5 text-red-400" />
                    }
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested fixes */}
          <div>
            <SubHeading>Suggested Fixes</SubHeading>
            <div className="space-y-2">
              {MOCK_FIXES.map((f) => <SuggestionCard key={f} text={f} />)}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pt-1 pb-4">
            <button
              onClick={() => setLocation("/preview/success")}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              View Fix Suggestions
            </button>
            <button
              onClick={() => setLocation("/automations/new")}
              className="w-full py-3.5 rounded-2xl bg-card border border-primary/30 text-sm font-semibold text-primary active:bg-primary/5 transition-colors"
            >
              Create Monitoring
            </button>
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
