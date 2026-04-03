import { MobileContainer } from "@/components/layout/MobileContainer";
import { ChevronLeft, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

type ErrorKind = "invalid" | "metadata" | "timeout";

const CONFIG: Record<ErrorKind, { title: string; description: string; icon: string }> = {
  invalid: {
    icon: "🔗",
    title: "Invalid URL",
    description: "The URL you entered doesn't appear to be valid. Please double-check the address and try again.",
  },
  metadata: {
    icon: "🔍",
    title: "No Metadata Found",
    description: "We couldn't find any Open Graph or metadata tags on this page. The site may be blocking crawlers or the page may be empty.",
  },
  timeout: {
    icon: "⏱️",
    title: "Fetch Timed Out",
    description: "The request took too long to complete. The server may be slow or temporarily unavailable. Please try again in a moment.",
  },
};

export function PreviewErrorPage({ kind }: { kind: ErrorKind }) {
  const [, setLocation] = useLocation();
  const { icon, title, description } = CONFIG[kind];

  return (
    <MobileContainer>
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button onClick={() => setLocation("/preview")} className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <p className="text-sm font-semibold text-white">Analysis Error</p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-sm text-center"
        >
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-4xl">
              {icon}
            </div>
          </div>

          <div className="mb-2 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <p className="text-xl font-bold text-white">{title}</p>
          </div>
          <p className="text-sm text-white/45 leading-relaxed mb-8">{description}</p>

          <div className="space-y-2.5">
            <button
              onClick={() => setLocation("/preview/loading")}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              Try Again
            </button>
            <button
              onClick={() => setLocation("/preview")}
              className="w-full py-3.5 rounded-2xl bg-card border border-white/10 text-sm font-semibold text-white/60 active:bg-white/5 transition-colors"
            >
              Check Another Link
            </button>
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
