import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  ArrowLeft, Clock, Image as ImageIcon, Zap, ZapOff, Sun, CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MobileContainer } from "@/components/layout/MobileContainer";

type Tab = "expiry" | "receipt";

// ─── Scan result preview ───────────────────────────────────────────────────────
interface ScanResult {
  type: Tab;
  imageUrl?: string;
  detected?: string;
}

function ResultSheet({ result, onClose }: { result: ScanResult; onClose: () => void }) {
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.65 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black z-50" onClick={onClose} />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="absolute bottom-0 inset-x-0 z-50 bg-[#0d1f17] rounded-t-3xl border-t border-primary/20 p-6">
        <div className="flex justify-center mb-1">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <div className="flex flex-col items-center gap-4 pt-3">
          <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-white mb-1">
              {result.type === "expiry" ? "Expiry Date Detected!" : "Receipt Scanned!"}
            </p>
            {result.detected && (
              <p className="text-2xl font-extrabold text-primary">{result.detected}</p>
            )}
            <p className="text-sm text-white/40 mt-1">
              {result.type === "expiry"
                ? "Item has been added to your storage"
                : "Receipt saved to your history"}
            </p>
          </div>
          <button onClick={onClose}
            className="w-full h-12 rounded-2xl font-bold text-sm text-black mt-2 active:scale-95 transition-transform"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
            Done
          </button>
        </div>
      </motion.div>
    </>
  );
}

// ─── Viewfinder corners ────────────────────────────────────────────────────────
function ViewfinderCorners({ scanning }: { scanning: boolean }) {
  const cls = cn(
    "absolute w-8 h-8 transition-all duration-300",
    scanning ? "opacity-100" : "opacity-80"
  );
  const color = scanning ? "#10b981" : "#10b981";
  const style: React.CSSProperties = {
    boxSizing: "border-box",
    filter: scanning ? "drop-shadow(0 0 6px rgba(16,185,129,0.8))" : "none",
  };

  return (
    <>
      {/* Top-left */}
      <div className={cls} style={{ top: 0, left: 0, borderTop: `2.5px solid ${color}`, borderLeft: `2.5px solid ${color}`, ...style }} />
      {/* Top-right */}
      <div className={cls} style={{ top: 0, right: 0, borderTop: `2.5px solid ${color}`, borderRight: `2.5px solid ${color}`, ...style }} />
      {/* Bottom-left */}
      <div className={cls} style={{ bottom: 0, left: 0, borderBottom: `2.5px solid ${color}`, borderLeft: `2.5px solid ${color}`, ...style }} />
      {/* Bottom-right */}
      <div className={cls} style={{ bottom: 0, right: 0, borderBottom: `2.5px solid ${color}`, borderRight: `2.5px solid ${color}`, ...style }} />
    </>
  );
}

// ─── Scan line animation ───────────────────────────────────────────────────────
function ScanLine() {
  return (
    <motion.div
      className="absolute left-0 right-0 h-[2px] mx-1"
      style={{ background: "linear-gradient(90deg, transparent, #10b981, #10b981, transparent)", boxShadow: "0 0 8px #10b981" }}
      animate={{ top: ["10%", "90%", "10%"] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export function ScanPage() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<Tab>("expiry");
  const [flash, setFlash] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  function triggerCamera() {
    fileInputRef.current?.click();
  }

  function triggerGallery() {
    galleryInputRef.current?.click();
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    // Simulate scanning
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setResult({
        type: tab,
        detected: tab === "expiry" ? "05 / 2026" : undefined,
      });
    }, 1800);
  }

  return (
    <MobileContainer>
      {/* Hidden camera & gallery inputs */}
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
        className="hidden" onChange={handleFile} />
      <input ref={galleryInputRef} type="file" accept="image/*"
        className="hidden" onChange={handleFile} />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/8 bg-[#0d1a12] z-10">
        <button onClick={() => setLocation(-1 as any)}
          className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-base font-bold text-white">Scan</h1>
        <button className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center">
          <Clock className="w-4.5 h-4.5 text-white/60" />
        </button>
      </div>

      {/* Tab switcher */}
      <div className="px-4 pt-4 pb-2 bg-[#0d1a12]">
        <div className="flex bg-[#162018] rounded-2xl p-1 gap-1 border border-white/5">
          {(["expiry", "receipt"] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all",
                tab === t
                  ? "bg-primary text-black shadow-lg shadow-primary/30"
                  : "text-white/40 hover:text-white"
              )}>
              {t === "expiry" ? "Scan Expiry" : "Scan Receipt"}
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col bg-[#0d1a12] relative overflow-hidden">

        {/* Instruction label */}
        <div className="flex justify-center pt-4 pb-3">
          <div className="px-5 py-2 rounded-full bg-white/6 border border-white/10">
            <p className="text-sm text-white/70 font-medium">
              {tab === "expiry" ? "Point at expiry date" : "Point at full receipt"}
            </p>
          </div>
        </div>

        {/* Viewfinder */}
        <div className="flex-1 flex items-center justify-center relative px-8">
          {/* Dimmed overlay around viewfinder */}
          <div className="absolute inset-0 bg-[#0d1a12]/60" />

          {/* Background glow */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-72 h-40 rounded-full blur-3xl"
              style={{ background: "radial-gradient(ellipse, rgba(16,185,129,0.08) 0%, transparent 70%)" }} />
          </div>

          {/* Fridge items silhouette simulation */}
          <div className="absolute inset-0 flex items-center justify-center gap-6 opacity-25 pointer-events-none select-none">
            {["🥛", "🧀", "🥚", "🍞"].map((e, i) => (
              <motion.span key={i} className="text-5xl"
                animate={{ opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 2 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}>
                {e}
              </motion.span>
            ))}
          </div>

          {/* Viewfinder frame */}
          <div className="relative z-10">
            <div className="relative w-72 h-40" style={{ background: "rgba(16,185,129,0.03)" }}>
              <ViewfinderCorners scanning={scanning} />
              {scanning && <ScanLine />}

              {/* Scanning pulse */}
              <AnimatePresence>
                {scanning && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 rounded-sm"
                    style={{ border: "1px solid rgba(16,185,129,0.3)" }}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Scanning label */}
            <AnimatePresence>
              {scanning && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="absolute -bottom-8 inset-x-0 flex justify-center">
                  <p className="text-primary text-sm font-semibold tracking-wide">Scanning…</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Hint text */}
        <p className="text-center text-white/30 text-[13px] pb-4 tracking-wide">
          Hold steady · Good lighting helps
        </p>

        {/* Bottom bar */}
        <div className="px-5 pb-8 flex items-center gap-3">

          {/* Gallery */}
          <button onClick={triggerGallery}
            className="w-13 h-13 flex-shrink-0 rounded-2xl bg-[#162018] border border-white/8 flex items-center justify-center active:scale-90 transition-transform"
            style={{ width: 52, height: 52 }}>
            <ImageIcon className="w-5 h-5 text-white/60" />
          </button>

          {/* Main scan CTA */}
          <button onClick={triggerCamera}
            disabled={scanning}
            className="flex-1 h-[52px] rounded-2xl font-bold text-sm text-black flex items-center justify-center gap-2 active:scale-[0.97] transition-all disabled:opacity-60"
            style={{ background: scanning ? "#0a6645" : "linear-gradient(135deg, #10b981, #059669)", boxShadow: scanning ? "none" : "0 4px 20px rgba(16,185,129,0.35)" }}>
            <Sun className="w-4 h-4" />
            {tab === "expiry" ? "Scan Expiry" : "Scan Receipt"}
          </button>

          {/* Flash toggle */}
          <button onClick={() => setFlash(f => !f)}
            className={cn(
              "flex-shrink-0 rounded-2xl border flex items-center justify-center active:scale-90 transition-all",
              flash ? "bg-primary/20 border-primary/40" : "bg-[#162018] border-white/8"
            )}
            style={{ width: 52, height: 52 }}>
            {flash
              ? <Zap className="w-5 h-5 text-primary" />
              : <ZapOff className="w-5 h-5 text-white/40" />}
          </button>
        </div>

      </div>

      {/* Result sheet */}
      <AnimatePresence>
        {result && (
          <ResultSheet result={result} onClose={() => setResult(null)} />
        )}
      </AnimatePresence>

    </MobileContainer>
  );
}
