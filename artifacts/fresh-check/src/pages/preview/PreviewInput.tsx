import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SAMPLE_URLS } from "@/data/previewMock";
import { Link2, Search, ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export function PreviewInputPage() {
  const [url, setUrl] = useState("");
  const [, setLocation] = useLocation();

  function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    const target = url.trim() || SAMPLE_URLS[0].url;
    sessionStorage.setItem("previewUrl", target);
    setLocation("/preview/loading");
  }

  function handleSeeExample() {
    sessionStorage.setItem("previewUrl", SAMPLE_URLS[0].url);
    setLocation("/preview/loading");
  }

  function handleSampleUrl(u: string) {
    setUrl(u);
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
          {/* Hero */}
          <div>
            <p className="text-2xl font-bold text-white mb-1.5">Check your link</p>
            <p className="text-sm text-white/40 leading-relaxed">
              See exactly how your URL will appear when shared on WhatsApp, LinkedIn, X, and Facebook — before anyone else does.
            </p>
          </div>

          {/* Input form */}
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
              onClick={handleSeeExample}
              className="w-full py-3 rounded-2xl bg-card border border-white/10 text-sm text-white/60 font-medium flex items-center justify-center gap-2 active:bg-white/5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary/70" />
              See Example Result
            </button>
          </form>

          {/* What we check */}
          <div className="bg-card border border-white/8 rounded-2xl p-4 space-y-3.5">
            <p className="text-xs font-bold text-white/40 uppercase tracking-wider">What we analyze</p>
            {[
              { emoji: "🏷️", title: "Open Graph metadata", desc: "og:title, og:description, og:image — the tags that drive every social preview" },
              { emoji: "📐", title: "Image & ratio check",   desc: "We verify your image exists, is reachable, and is 1200×630 (2:1 optimal)" },
              { emoji: "📱", title: "Platform rendering",    desc: "Simulates how your link appears on WhatsApp, LinkedIn, X and Facebook" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="text-base flex-shrink-0 mt-0.5">{item.emoji}</span>
                <div>
                  <p className="text-[13px] font-semibold text-white/80">{item.title}</p>
                  <p className="text-[11px] text-white/35 leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Sample URLs */}
          <div>
            <p className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2.5 px-1">Try a sample URL</p>
            <div className="space-y-1.5">
              {SAMPLE_URLS.map((s) => (
                <button
                  key={s.url}
                  onClick={() => handleSampleUrl(s.url)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-card border border-white/6 rounded-xl active:bg-white/5 transition-colors text-left"
                >
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-white/60 truncate">{s.url}</p>
                    <p className="text-[10px] text-white/25 mt-0.5">{s.label}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-white/20 flex-shrink-0 ml-3" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
