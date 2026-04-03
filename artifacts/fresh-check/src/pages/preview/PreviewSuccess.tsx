import { MobileContainer } from "@/components/layout/MobileContainer";
import { StatusBadge } from "@/components/preview/StatusBadge";
import { PreviewCard } from "@/components/preview/PreviewCard";
import { PlatformCard } from "@/components/preview/PlatformCard";
import { QualityRow } from "@/components/preview/QualityRow";
import {
  MOCK_PREVIEW_SUCCESS,
  MOCK_PLATFORMS_SUCCESS,
  MOCK_QUALITY_SUCCESS,
  MOCK_SUGGESTIONS_SUCCESS,
} from "@/data/previewMock";
import { ChevronLeft, Lightbulb, BookmarkPlus } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useState } from "react";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-3 px-1">{children}</p>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative w-[68px] h-[68px] flex-shrink-0">
      <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
        <circle
          cx="30" cy="30" r={r} fill="none"
          stroke={color} strokeWidth="5"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[15px] font-extrabold text-white leading-none">{score}</span>
        <span className="text-[8px] text-white/30 leading-none mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

export function PreviewSuccessPage() {
  const [, setLocation] = useLocation();
  const [saved, setSaved] = useState(false);
  const url = sessionStorage.getItem("previewUrl") ?? MOCK_PREVIEW_SUCCESS.url;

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
        <StatusBadge status="healthy" />
      </header>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="px-4 pt-5 space-y-7"
        >

          {/* Score strip */}
          <div className="bg-card border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
            <ScoreRing score={MOCK_PREVIEW_SUCCESS.score} />
            <div className="min-w-0">
              <p className="text-base font-bold text-white leading-tight mb-0.5">Excellent preview quality</p>
              <p className="text-[12px] text-white/40 leading-snug">
                All required Open Graph tags are present and well-formed. Your link will render beautifully everywhere.
              </p>
            </div>
          </div>

          {/* Preview snapshot */}
          <div>
            <SectionLabel>Preview Snapshot</SectionLabel>
            <PreviewCard
              image={MOCK_PREVIEW_SUCCESS.image}
              title={MOCK_PREVIEW_SUCCESS.title}
              description={MOCK_PREVIEW_SUCCESS.description}
              domain={MOCK_PREVIEW_SUCCESS.domain}
            />
          </div>

          {/* Platform previews */}
          <div>
            <SectionLabel>Platform Rendering</SectionLabel>
            <div className="grid grid-cols-2 gap-2">
              {MOCK_PLATFORMS_SUCCESS.map((p) => (
                <PlatformCard key={p.name} {...p} />
              ))}
            </div>
          </div>

          {/* Quality analysis */}
          <div>
            <SectionLabel>Quality Analysis</SectionLabel>
            <div className="bg-card border border-white/8 rounded-2xl overflow-hidden">
              {MOCK_QUALITY_SUCCESS.map((row, i) => (
                <QualityRow
                  key={row.label}
                  {...row}
                  last={i === MOCK_QUALITY_SUCCESS.length - 1}
                />
              ))}
            </div>
          </div>

          {/* Minor suggestions */}
          <div>
            <SectionLabel>Minor Improvements</SectionLabel>
            <div className="space-y-2">
              {MOCK_SUGGESTIONS_SUCCESS.map((s) => (
                <div key={s} className="flex items-start gap-3 px-4 py-3 bg-primary/7 border border-primary/15 rounded-xl">
                  <Lightbulb className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-[12px] text-white/60 leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pb-4">
            <button
              onClick={() => setLocation("/preview")}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              Check Another Link
            </button>
            <button
              onClick={() => setSaved(true)}
              className="w-full py-3.5 rounded-2xl bg-card border border-white/10 text-sm font-semibold flex items-center justify-center gap-2 active:bg-white/5 transition-colors"
            >
              {saved
                ? <><span className="text-emerald-400">✓</span><span className="text-emerald-400">Saved</span></>
                : <><BookmarkPlus className="w-4 h-4 text-white/50" /><span className="text-white/60">Save Result</span></>
              }
            </button>
            <button
              onClick={() => setLocation("/automations/new")}
              className="w-full py-3.5 rounded-2xl bg-card border border-primary/25 text-sm font-semibold text-primary active:bg-primary/5 transition-colors"
            >
              Create Automation
            </button>
          </div>

        </motion.div>
      </main>
    </MobileContainer>
  );
}
