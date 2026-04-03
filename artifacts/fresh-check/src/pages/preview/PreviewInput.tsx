import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SAMPLE_URLS } from "@/data/previewMock";
import { Link2, Search, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export function PreviewInputPage() {
  const [url, setUrl] = useState("");
  const [, setLocation] = useLocation();

  function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLocation("/preview/loading");
  }

  return (
    <MobileContainer>
      <Header title="Link Preview" />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="px-4 pt-6 space-y-5"
        >
          {/* Intro */}
          <div>
            <p className="text-2xl font-bold text-white mb-1.5">Check your link</p>
            <p className="text-sm text-white/40 leading-relaxed">
              Paste any URL to analyze Open Graph tags, preview quality, and how it appears across social platforms.
            </p>
          </div>

          {/* Input */}
          <form onSubmit={handleAnalyze} className="space-y-3">
            <div className="relative">
              <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="url"
                placeholder="https://yoursite.com/page"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-card border border-white/10 rounded-2xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
            >
              <Search className="w-4 h-4" />
              Analyze Preview
            </button>

            <button
              type="button"
              onClick={() => { setUrl(SAMPLE_URLS[0]); setLocation("/preview/success"); }}
              className="w-full py-3 rounded-2xl bg-card border border-white/10 text-sm text-white/60 font-medium active:bg-white/5 transition-colors"
            >
              See Example
            </button>
          </form>

          {/* Helper info */}
          <div className="bg-card border border-white/8 rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-white/50 uppercase tracking-wider">What we check</p>
            {[
              { title: "Metadata quality", desc: "og:title, og:description, og:image" },
              { title: "Preview appearance", desc: "How it looks on WhatsApp, LinkedIn, X, Facebook" },
              { title: "Platform compatibility", desc: "Aspect ratios, tag completeness, character limits" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-[13px] font-semibold text-white/80">{item.title}</p>
                  <p className="text-[11px] text-white/35">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Sample URLs */}
          <div>
            <p className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 px-1">Try an example</p>
            <div className="space-y-1.5">
              {SAMPLE_URLS.map((u) => (
                <button
                  key={u}
                  onClick={() => { setUrl(u); }}
                  className="w-full flex items-center justify-between px-4 py-3 bg-card border border-white/6 rounded-xl active:bg-white/5 transition-colors"
                >
                  <span className="text-[13px] text-white/55 truncate">{u}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white/20 flex-shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
