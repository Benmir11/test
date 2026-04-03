import { MobileContainer } from "@/components/layout/MobileContainer";
import { StatusBadge } from "@/components/preview/StatusBadge";
import { PreviewCard } from "@/components/preview/PreviewCard";
import { PlatformCard } from "@/components/preview/PlatformCard";
import { QualityRow } from "@/components/preview/QualityRow";
import {
  MOCK_PREVIEW_PARTIAL,
  MOCK_PLATFORMS_PARTIAL,
  MOCK_QUALITY_PARTIAL,
  MOCK_ISSUES_PARTIAL,
  MOCK_FIXES_PARTIAL,
} from "@/data/previewMock";
import { ChevronLeft, AlertTriangle, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-3 px-1">{children}</p>
  );
}

export function PreviewPartialPage() {
  const [, setLocation] = useLocation();
  const url = sessionStorage.getItem("previewUrl") ?? MOCK_PREVIEW_PARTIAL.url;

  return (
    <MobileContainer>
      {/* Header */}
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button
          onClick={() => setLocation("/preview")}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10 flex-shrink-0"
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-white/30 mb-0.5">Analyzed</p>
          <p className="text-[12px] text-white/60 truncate font-medium">{url}</p>
        </div>
        <StatusBadge status="partial" />
      </header>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-5 space-y-7"
        >

          {/* Score strip + warning */}
          <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-300 leading-tight mb-1">
                Metadata score: {MOCK_PREVIEW_PARTIAL.score}/100
              </p>
              <p className="text-[12px] text-amber-300/60 leading-relaxed">
                We found your title but 3 critical tags are missing. Your link will appear as a plain URL or text-only card on most platforms.
              </p>
            </div>
          </div>

          {/* Preview snapshot */}
          <div>
            <SectionLabel>Preview Snapshot</SectionLabel>
            <PreviewCard
              title={MOCK_PREVIEW_PARTIAL.title}
              description="No description available."
              domain={MOCK_PREVIEW_PARTIAL.domain}
            />
          </div>

          {/* Platform rendering */}
          <div>
            <SectionLabel>Platform Rendering</SectionLabel>
            <div className="grid grid-cols-2 gap-2">
              {MOCK_PLATFORMS_PARTIAL.map((p) => (
                <PlatformCard key={p.name} {...p} />
              ))}
            </div>
          </div>

          {/* Issues — prioritised */}
          <div>
            <SectionLabel>Issues Found</SectionLabel>
            <div className="space-y-2">
              {MOCK_ISSUES_PARTIAL.map((issue) => (
                <div
                  key={issue.label}
                  className={cn(
                    "rounded-xl border px-4 py-3",
                    issue.severity === "error"
                      ? "bg-red-500/8 border-red-500/20"
                      : "bg-amber-500/8 border-amber-500/15",
                  )}
                >
                  <div className="flex items-start gap-2.5 mb-1.5">
                    <span className={cn(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 flex-shrink-0",
                      issue.severity === "error"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-amber-500/20 text-amber-400",
                    )}>
                      P{issue.priority}
                    </span>
                    <p className={cn("text-[13px] font-semibold leading-snug",
                      issue.severity === "error" ? "text-red-300" : "text-amber-300"
                    )}>
                      {issue.label}
                    </p>
                  </div>
                  <p className="text-[11px] text-white/35 leading-relaxed pl-6">{issue.fix}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quality analysis */}
          <div>
            <SectionLabel>Quality Analysis</SectionLabel>
            <div className="bg-card border border-white/8 rounded-2xl overflow-hidden">
              {MOCK_QUALITY_PARTIAL.map((row, i) => (
                <QualityRow
                  key={row.label}
                  {...row}
                  last={i === MOCK_QUALITY_PARTIAL.length - 1}
                />
              ))}
            </div>
          </div>

          {/* Prioritised fix suggestions */}
          <div>
            <SectionLabel>Fix Suggestions (by priority)</SectionLabel>
            <div className="space-y-2">
              {MOCK_FIXES_PARTIAL.map((f) => (
                <div key={f.priority} className="flex items-start gap-3 px-4 py-3 bg-primary/7 border border-primary/15 rounded-xl">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Lightbulb className="w-3 h-3 text-primary" />
                  </div>
                  <p className="text-[12px] text-white/60 leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pb-4">
            <button
              onClick={() => setLocation("/preview/success")}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              View Fix Suggestions
            </button>
            <button
              onClick={() => setLocation("/automations/new")}
              className="w-full py-3.5 rounded-2xl bg-card border border-primary/25 text-sm font-semibold text-primary active:bg-primary/5 transition-colors"
            >
              Create Monitoring Automation
            </button>
            <button
              onClick={() => setLocation("/preview")}
              className="w-full py-3.5 rounded-2xl bg-card border border-white/10 text-sm font-semibold text-white/55 active:bg-white/5 transition-colors"
            >
              Check Another Link
            </button>
          </div>

        </motion.div>
      </main>
    </MobileContainer>
  );
}
