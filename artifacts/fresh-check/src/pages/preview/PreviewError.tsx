import { MobileContainer } from "@/components/layout/MobileContainer";
import { ChevronLeft } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ErrorKind = "invalid" | "metadata" | "timeout";

const CONFIG: Record<ErrorKind, {
  emoji: string;
  title: string;
  description: string;
  tip: string;
  headerLabel: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
}> = {
  invalid: {
    emoji: "⚠️",
    headerLabel: "Invalid URL",
    title: "That URL doesn't look right",
    description:
      "We couldn't parse the address you entered. Make sure it starts with https:// and doesn't contain any typos or unsupported characters.",
    tip: "Example: https://yoursite.com/page — not just yoursite.com",
    accentBg: "bg-amber-500/8",
    accentBorder: "border-amber-500/20",
    accentText: "text-amber-300",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-400",
  },
  metadata: {
    emoji: "🔍",
    headerLabel: "No Metadata Found",
    title: "No Open Graph tags detected",
    description:
      "We reached the page but found no og:title, og:description, or og:image tags. The page might be blocking crawlers, be behind a login wall, or simply have no social metadata configured.",
    tip: "Try a public-facing page rather than a dashboard or protected route.",
    accentBg: "bg-blue-500/8",
    accentBorder: "border-blue-500/20",
    accentText: "text-blue-300",
    badgeBg: "bg-blue-500/15",
    badgeText: "text-blue-400",
  },
  timeout: {
    emoji: "⏱️",
    headerLabel: "Fetch Failed",
    title: "The page took too long to respond",
    description:
      "We waited 10 seconds but the server didn't reply in time. This could be a temporary issue, a slow server, or the URL may be unreachable from our network.",
    tip: "Wait a moment and try again — or check if the URL works in your browser.",
    accentBg: "bg-red-500/8",
    accentBorder: "border-red-500/20",
    accentText: "text-red-300",
    badgeBg: "bg-red-500/15",
    badgeText: "text-red-400",
  },
};

export function PreviewErrorPage({ kind }: { kind: ErrorKind }) {
  const [, setLocation] = useLocation();
  const c = CONFIG[kind];
  const url = sessionStorage.getItem("previewUrl") ?? "";

  return (
    <MobileContainer>
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button
          onClick={() => setLocation("/preview")}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10 flex-shrink-0"
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <div className="flex-1 min-w-0">
          <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full", c.badgeBg, c.badgeText)}>
            {c.headerLabel}
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col px-5 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col h-full"
        >
          {/* Emoji icon */}
          <div className="flex justify-center pt-10 pb-7">
            <div className={cn("w-[88px] h-[88px] rounded-3xl flex items-center justify-center text-5xl border", c.accentBg, c.accentBorder)}>
              {c.emoji}
            </div>
          </div>

          {/* Title + desc */}
          <p className="text-xl font-bold text-white text-center mb-3">{c.title}</p>
          <p className="text-sm text-white/45 text-center leading-relaxed mb-4">{c.description}</p>

          {/* Tip box */}
          <div className={cn("rounded-xl border px-4 py-3 mb-2 text-center", c.accentBg, c.accentBorder)}>
            <p className={cn("text-[12px] leading-relaxed", c.accentText)}>{c.tip}</p>
          </div>

          {/* Analysed URL (if any) */}
          {url && (
            <p className="text-[10px] text-white/20 text-center mb-6 truncate px-4">
              Failed URL: {url}
            </p>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Actions */}
          <div className="space-y-2.5">
            <button
              onClick={() => { setLocation("/preview/loading"); }}
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              Try Again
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
