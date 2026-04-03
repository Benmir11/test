import { useEffect, useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  { label: "Connecting to page",               detail: "Establishing secure connection…" },
  { label: "Reading Open Graph tags",           detail: "Scanning og:title, og:description, og:image…" },
  { label: "Checking title & description",      detail: "Measuring lengths and quality signals…" },
  { label: "Verifying preview image",           detail: "Checking image URL, size, and aspect ratio…" },
  { label: "Simulating platform previews",      detail: "Rendering cards for WhatsApp, LinkedIn, X, Facebook…" },
  { label: "Generating recommendations",        detail: "Building your personalised fix list…" },
];

const STEP_DURATION = 650;

export function PreviewLoadingPage() {
  const [, setLocation] = useLocation();
  const [done, setDone] = useState(0);
  const url = sessionStorage.getItem("previewUrl") ?? "https://linear.app";

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    STEPS.forEach((_, i) => {
      timers.push(setTimeout(() => setDone(i + 1), 400 + i * STEP_DURATION));
    });
    const nav = setTimeout(
      () => setLocation("/preview/success"),
      400 + STEPS.length * STEP_DURATION + 500,
    );
    return () => { timers.forEach(clearTimeout); clearTimeout(nav); };
  }, [setLocation]);

  const progress = Math.round((done / STEPS.length) * 100);

  return (
    <MobileContainer>
      <main className="flex-1 flex flex-col px-5 pb-10">

        {/* URL chip at top */}
        <div className="pt-8 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-card border border-white/10 rounded-full max-w-full">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse flex-shrink-0" />
            <p className="text-[11px] text-white/50 truncate">{url}</p>
          </div>
        </div>

        {/* Spinner + headline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="relative w-[72px] h-[72px] mb-5">
            <div className="absolute inset-0 rounded-full bg-primary/10" />
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
              <circle
                cx="36" cy="36" r="30" fill="none"
                stroke="#10b981" strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 30}`}
                strokeDashoffset={`${2 * Math.PI * 30 * (1 - progress / 100)}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.4s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
          </div>

          <p className="text-xl font-bold text-white mb-1">Analyzing your link</p>
          <p className="text-sm text-white/35 text-center">
            {done < STEPS.length
              ? STEPS[done]?.detail ?? "Almost done…"
              : "Finishing up…"}
          </p>
        </motion.div>

        {/* Progress bar */}
        <div className="h-1 bg-white/8 rounded-full mb-6 overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            style={{ width: `${progress}%`, transition: "width 0.4s ease" }}
          />
        </div>

        {/* Checklist */}
        <div className="space-y-3.5">
          {STEPS.map((step, i) => {
            const isDone   = i < done;
            const isActive = i === done;
            return (
              <div key={step.label} className="flex items-center gap-3">
                <AnimatePresence mode="wait">
                  {isDone ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                    >
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                    </motion.div>
                  ) : isActive ? (
                    <Loader2 key="spin" className="w-5 h-5 text-primary/60 animate-spin flex-shrink-0" />
                  ) : (
                    <Circle key="idle" className="w-5 h-5 text-white/12 flex-shrink-0" />
                  )}
                </AnimatePresence>
                <span className={
                  isDone   ? "text-[13px] text-white/55 line-through decoration-white/20"
                  : isActive ? "text-[13px] text-white font-semibold"
                  : "text-[13px] text-white/20"
                }>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

      </main>
    </MobileContainer>
  );
}
