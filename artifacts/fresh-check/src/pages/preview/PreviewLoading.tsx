import { useEffect, useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  "Open Graph tags",
  "Title",
  "Description",
  "Image",
  "Platform previews",
];

export function PreviewLoadingPage() {
  const [, setLocation] = useLocation();
  const [done, setDone] = useState(0);

  useEffect(() => {
    const intervals: ReturnType<typeof setTimeout>[] = [];
    STEPS.forEach((_, i) => {
      intervals.push(setTimeout(() => setDone(i + 1), 600 + i * 700));
    });
    const nav = setTimeout(() => setLocation("/preview/success"), 600 + STEPS.length * 700 + 400);
    return () => { intervals.forEach(clearTimeout); clearTimeout(nav); };
  }, [setLocation]);

  return (
    <MobileContainer>
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-sm"
        >
          {/* Spinner */}
          <div className="flex justify-center mb-8">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full bg-primary/10" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-9 h-9 text-primary animate-spin" />
              </div>
            </div>
          </div>

          <p className="text-xl font-bold text-white text-center mb-2">
            Analyzing your link preview
          </p>
          <p className="text-sm text-white/40 text-center mb-8">
            This usually takes a few seconds
          </p>

          {/* Progress checklist */}
          <div className="space-y-3">
            {STEPS.map((step, i) => {
              const isDone = i < done;
              const isActive = i === done;
              return (
                <div key={step} className="flex items-center gap-3">
                  <AnimatePresence mode="wait">
                    {isDone ? (
                      <motion.div key="check" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }}>
                        <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                      </motion.div>
                    ) : isActive ? (
                      <Loader2 key="spin" className="w-5 h-5 text-primary/60 animate-spin flex-shrink-0" />
                    ) : (
                      <Circle key="idle" className="w-5 h-5 text-white/15 flex-shrink-0" />
                    )}
                  </AnimatePresence>
                  <span className={
                    isDone ? "text-sm text-white/70"
                    : isActive ? "text-sm text-white font-semibold"
                    : "text-sm text-white/25"
                  }>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
