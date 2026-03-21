import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

// ─── Types ────────────────────────────────────────────────────────────────────
type Plan = "free" | "plus";
type Billing = "monthly" | "yearly";

// ─── Constants ────────────────────────────────────────────────────────────────
const PRICES: Record<Billing, Record<"plus", { price: string; sub: string }>> = {
  monthly: { plus: { price: "$5.99", sub: "Billed monthly" } },
  yearly:  { plus: { price: "$4.79", sub: "Billed yearly (save 20%)" } },
};

const PROGRESS = [0, 0, 33, 66, 90, 100];

// ─── Chip component ───────────────────────────────────────────────────────────
function Chip({ label, selected, onSelect }: { label: string; selected: boolean; onSelect: () => void }) {
  return (
    <button onClick={onSelect}
      className={cn(
        "px-4 py-2 rounded-full border text-[13px] transition-all active:scale-95 select-none",
        selected
          ? "border-[#2dff7a] bg-[#2dff7a]/10 text-[#2dff7a]"
          : "border-[#1e3024] bg-[#162018] text-[#6b8c74] hover:border-[#1a9948] hover:text-[#e8f5ec]"
      )}>
      {label}
    </button>
  );
}

// ─── Screen transitions ───────────────────────────────────────────────────────
const screenVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};
const transition = { duration: 0.35, ease: [0.4, 0, 0.2, 1] as [number,number,number,number] };

// ─── Screen 1: Splash ─────────────────────────────────────────────────────────
function SplashScreen({ onStart, onLogin }: { onStart: () => void; onLogin: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8">
      <motion.div className="flex flex-col items-center gap-4"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="w-[88px] h-[88px] rounded-[28px] flex items-center justify-center text-[40px] relative overflow-hidden"
          style={{ background: "radial-gradient(135deg, #1a9948 0%, #0d4a25 100%)", boxShadow: "0 0 40px rgba(45,255,122,0.3), 0 8px 32px rgba(0,0,0,0.4)" }}>
          🌿
          <div className="absolute inset-0 rounded-[28px]" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%)" }} />
        </div>
        <p className="text-[38px] font-extrabold tracking-tight leading-none" style={{ fontFamily: "'Syne', sans-serif" }}>
          Fresh <span className="text-[#2dff7a]">Check</span>
        </p>
        <p className="text-[#6b8c74] text-[15px] text-center leading-relaxed mt-1">
          Know what you have.<br />Never waste food again.
        </p>
      </motion.div>

      <motion.div className="flex flex-col items-center gap-3 mt-16"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <button onClick={onStart}
          className="w-[280px] h-14 rounded-[18px] font-bold text-[16px] text-[#0a1a0e] flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
          style={{ background: "#2dff7a", boxShadow: "0 4px 24px rgba(45,255,122,0.35)", fontFamily: "'Syne', sans-serif" }}>
          Get Started →
        </button>
        <button onClick={onLogin}
          className="w-[280px] h-12 rounded-[14px] border border-[#1e3024] text-[#6b8c74] text-[14px] hover:border-[#1a9948] hover:text-[#e8f5ec] transition-colors">
          I already have an account
        </button>
      </motion.div>
    </div>
  );
}

// ─── Screen 2: Features ───────────────────────────────────────────────────────
function FeaturesScreen({ onNext }: { onNext: () => void }) {
  const features = [
    { icon: "📸", bg: "rgba(45,255,122,0.12)",  title: "Scan & Track Expiry",       desc: "Point your camera — we read the date instantly." },
    { icon: "🔔", bg: "rgba(255,140,66,0.12)",   title: "Alerts Before It's Too Late", desc: "Get notified 3 days before anything expires." },
    { icon: "📊", bg: "rgba(66,153,255,0.12)",   title: "See Where Your Money Goes", desc: "Receipts → spending trends → smarter shopping." },
  ];
  return (
    <div className="flex flex-col justify-between flex-1 px-7 pt-14 pb-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <p className="text-[11px] font-semibold tracking-[2px] uppercase text-[#2dff7a] mb-3">Step 1 of 3</p>
        <h2 className="text-[30px] font-extrabold leading-[1.15] tracking-tight text-[#e8f5ec]"
          style={{ fontFamily: "'Syne', sans-serif" }}>
          Your smart<br />kitchen <span className="text-[#2dff7a]">assistant</span>
        </h2>
        <p className="text-[#6b8c74] text-[14px] mt-2.5 leading-relaxed">
          Three tools that work together to save you money every week.
        </p>
      </motion.div>

      <div className="flex flex-col gap-3">
        {features.map((f, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
            className="flex items-center gap-4 p-4 rounded-2xl border border-[#1e3024] bg-[#162018]">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[22px] flex-shrink-0"
              style={{ background: f.bg }}>
              {f.icon}
            </div>
            <div>
              <p className="font-bold text-[15px] text-[#e8f5ec]" style={{ fontFamily: "'Syne', sans-serif" }}>{f.title}</p>
              <p className="text-[13px] text-[#6b8c74] leading-snug mt-0.5">{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div>
        <StepDots total={3} current={0} />
        <button onClick={onNext}
          className="w-full h-14 rounded-[18px] font-bold text-[16px] text-[#0a1a0e] active:scale-[0.97] transition-transform mt-4"
          style={{ background: "#2dff7a", boxShadow: "0 4px 24px rgba(45,255,122,0.3)", fontFamily: "'Syne', sans-serif" }}>
          Got it, let's go →
        </button>
      </div>
    </div>
  );
}

// ─── Screen 3: Personalize ────────────────────────────────────────────────────
function PersonalizeScreen({ onNext }: { onNext: () => void }) {
  const [live, setLive] = useState("Alone");
  const [shop, setShop] = useState("Once a week");
  const [care, setCare] = useState("Saving money");

  return (
    <div className="flex flex-col justify-between flex-1 px-7 pt-14 pb-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <p className="text-[11px] font-semibold tracking-[2px] uppercase text-[#2dff7a] mb-3">Step 2 of 3</p>
        <h2 className="text-[30px] font-extrabold leading-[1.15] tracking-tight text-[#e8f5ec]"
          style={{ fontFamily: "'Syne', sans-serif" }}>
          Tell us a bit<br />about <span className="text-[#2dff7a]">you</span>
        </h2>
        <p className="text-[#6b8c74] text-[14px] mt-2 leading-relaxed">We'll set up Fresh Check to fit your life.</p>
      </motion.div>

      <motion.div className="flex flex-col gap-5"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div>
          <p className="text-[12px] font-medium tracking-[1.5px] uppercase text-[#6b8c74] mb-2.5">I live</p>
          <div className="flex flex-wrap gap-2">
            {["Alone", "With a partner", "With family", "With roommates"].map(o => (
              <Chip key={o} label={o} selected={live === o} onSelect={() => setLive(o)} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[12px] font-medium tracking-[1.5px] uppercase text-[#6b8c74] mb-2.5">I shop</p>
          <div className="flex flex-wrap gap-2">
            {["Daily", "Once a week", "Twice a week"].map(o => (
              <Chip key={o} label={o} selected={shop === o} onSelect={() => setShop(o)} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[12px] font-medium tracking-[1.5px] uppercase text-[#6b8c74] mb-2.5">I care most about</p>
          <div className="flex flex-wrap gap-2">
            {["Saving money", "Less food waste", "Meal planning"].map(o => (
              <Chip key={o} label={o} selected={care === o} onSelect={() => setCare(o)} />
            ))}
          </div>
        </div>
      </motion.div>

      <div>
        <StepDots total={3} current={1} />
        <button onClick={onNext}
          className="w-full h-14 rounded-[18px] font-bold text-[16px] text-[#0a1a0e] active:scale-[0.97] transition-transform mt-4"
          style={{ background: "#2dff7a", boxShadow: "0 4px 24px rgba(45,255,122,0.3)", fontFamily: "'Syne', sans-serif" }}>
          Continue →
        </button>
      </div>
    </div>
  );
}

// ─── Screen 4: Plan ───────────────────────────────────────────────────────────
function PlanScreen({ onComplete }: { onComplete: (plan: Plan) => void }) {
  const [plan, setPlan] = useState<Plan>("plus");
  const [billing, setBilling] = useState<Billing>("yearly");
  const [showNotif, setShowNotif] = useState(false);

  function handleCta() {
    if (plan === "plus") {
      setShowNotif(true);
    } else {
      onComplete(plan);
    }
  }

  return (
    <div className="flex flex-col flex-1 px-6 pt-12 pb-10 overflow-y-auto hide-scrollbar relative">
      <motion.div className="text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <p className="text-[11px] font-semibold tracking-[2px] uppercase text-[#2dff7a] mb-2">Step 3 of 3</p>
        <h2 className="text-[28px] font-extrabold tracking-tight text-[#e8f5ec]"
          style={{ fontFamily: "'Syne', sans-serif" }}>Choose your plan</h2>
        <p className="text-[#6b8c74] text-[13px] mt-1.5">Start free. Upgrade anytime.</p>
      </motion.div>

      {/* Billing toggle */}
      <motion.div className="flex bg-[#162018] border border-[#1e3024] rounded-xl p-1 gap-1 mt-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        {(["monthly", "yearly"] as Billing[]).map(b => (
          <button key={b} onClick={() => setBilling(b)}
            className={cn(
              "flex-1 text-center py-2 rounded-[9px] text-[13px] transition-all",
              billing === b ? "bg-[#2dff7a] text-[#0a1a0e] font-semibold" : "text-[#6b8c74] hover:text-[#e8f5ec]"
            )}>
            {b === "monthly" ? "Monthly" : <>Yearly <span className="text-[10px] bg-[#ff8c42] text-white font-bold px-1.5 py-0.5 rounded-md ml-1">-20%</span></>}
          </button>
        ))}
      </motion.div>

      {/* Plan cards */}
      <motion.div className="flex flex-col gap-3 mt-4"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>

        {/* Free */}
        <button onClick={() => setPlan("free")}
          className={cn(
            "w-full text-left rounded-[18px] border p-4 transition-all",
            plan === "free" ? "border-[#2dff7a] bg-[#2dff7a]/6" : "border-[#1e3024] bg-[#162018]"
          )}>
          <div className="flex justify-between items-start mb-2.5">
            <div>
              <p className="font-bold text-[17px] text-[#e8f5ec]" style={{ fontFamily: "'Syne', sans-serif" }}>Free</p>
              <p className="text-[12px] text-[#6b8c74] mt-0.5">Forever</p>
            </div>
            <div className="flex items-center gap-2.5">
              <p className="text-[22px] font-extrabold text-[#e8f5ec]" style={{ fontFamily: "'Syne', sans-serif" }}>$0</p>
              <PlanDot selected={plan === "free"} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {["Up to 50 items tracked", "Basic grocery list", "Expiry scanner"].map(f => (
              <PlanFeat key={f} label={f} />
            ))}
          </div>
        </button>

        {/* Plus */}
        <button onClick={() => setPlan("plus")}
          className={cn(
            "w-full text-left rounded-[18px] border p-4 pt-6 transition-all relative",
            plan === "plus" ? "border-[#2dff7a] bg-[#2dff7a]/6" : "border-[#1a9948] bg-[#162018]"
          )}>
          <div className="absolute -top-[11px] left-1/2 -translate-x-1/2 bg-[#2dff7a] text-[#0a1a0e] text-[10px] font-extrabold tracking-[1px] px-3 py-1 rounded-full uppercase whitespace-nowrap"
            style={{ fontFamily: "'Syne', sans-serif" }}>
            ⭐ Most Popular
          </div>
          <div className="flex justify-between items-start mb-2.5">
            <div>
              <p className="font-bold text-[17px] text-[#e8f5ec]" style={{ fontFamily: "'Syne', sans-serif" }}>Plus</p>
              <p className="text-[12px] text-[#6b8c74] mt-0.5">{PRICES[billing].plus.sub}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <div>
                <span className="text-[22px] font-extrabold text-[#2dff7a]" style={{ fontFamily: "'Syne', sans-serif" }}>
                  {PRICES[billing].plus.price}
                </span>
                <span className="text-[12px] text-[#6b8c74]">/mo</span>
              </div>
              <PlanDot selected={plan === "plus"} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {["Unlimited items", "AI chatbot assistant", "Smart price comparison", "Spending analytics", "WhatsApp sharing"].map(f => (
              <PlanFeat key={f} label={f} />
            ))}
          </div>
        </button>
      </motion.div>

      {/* CTA */}
      <motion.div className="flex flex-col items-center gap-2 mt-5"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <button onClick={handleCta}
          className="w-full h-14 rounded-[18px] font-bold text-[16px] text-[#0a1a0e] active:scale-[0.97] transition-transform"
          style={{ background: "#2dff7a", boxShadow: "0 4px 24px rgba(45,255,122,0.3)", fontFamily: "'Syne', sans-serif" }}>
          {plan === "free" ? "Start for Free →" : "Start with Plus →"}
        </button>
        <p className="text-[11px] text-[#6b8c74] text-center">Cancel anytime · No credit card to try free</p>
      </motion.div>

      {/* Notification overlay */}
      <AnimatePresence>
        {showNotif && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black z-50" onClick={() => { setShowNotif(false); onComplete(plan); }} />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="absolute bottom-0 left-0 right-0 z-50 bg-[#1a2a20] rounded-t-3xl border-t border-[#1e3024] p-7">
              <h3 className="text-[18px] font-bold text-[#e8f5ec] mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
                🔔 Never miss an expiry
              </h3>
              <p className="text-[13px] text-[#6b8c74] leading-relaxed mb-5">
                Fresh Check will alert you 3 days before items expire. That's the whole point — don't miss it.
              </p>
              <div className="flex gap-2.5">
                <button onClick={() => { setShowNotif(false); onComplete(plan); }}
                  className="flex-1 h-11 rounded-xl font-bold text-[14px] text-[#0a1a0e]"
                  style={{ background: "#2dff7a", fontFamily: "'Syne', sans-serif" }}>
                  Allow Notifications
                </button>
                <button onClick={() => { setShowNotif(false); onComplete(plan); }}
                  className="flex-1 h-11 rounded-xl text-[14px] text-[#6b8c74] bg-[#162018] border border-[#1e3024]">
                  Not now
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Screen 5: Done ───────────────────────────────────────────────────────────
function DoneScreen({ onEnterScan, onEnterList }: { onEnterScan: () => void; onEnterList: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8">
      <motion.div className="flex flex-col items-center gap-4 text-center"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 20, stiffness: 220, delay: 0.1 }}>
        <div className="w-24 h-24 rounded-full flex items-center justify-center text-[44px] border-2"
          style={{
            background: "rgba(45,255,122,0.15)",
            borderColor: "rgba(45,255,122,0.3)",
            boxShadow: "0 0 40px rgba(45,255,122,0.2)",
          }}>
          🎉
        </div>
        <h2 className="text-[32px] font-extrabold tracking-tight leading-[1.1] text-[#e8f5ec]"
          style={{ fontFamily: "'Syne', sans-serif" }}>
          You're all set,<br /><span className="text-[#2dff7a]">let's save some money</span>
        </h2>
        <p className="text-[#6b8c74] text-[14px] leading-relaxed">
          Your kitchen assistant is ready. Start by scanning your first product or building your grocery list.
        </p>

        <div className="flex gap-6 mt-2">
          {[
            { value: "$240", label: "avg saved/yr" },
            { value: "23kg",  label: "food rescued" },
            { value: "52kg",  label: "CO₂ saved" },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-[24px] font-extrabold text-[#2dff7a]" style={{ fontFamily: "'Syne', sans-serif" }}>{s.value}</p>
              <p className="text-[11px] text-[#6b8c74] tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 w-full mt-4">
          <button onClick={onEnterScan}
            className="w-full h-14 rounded-[18px] font-bold text-[16px] text-[#0a1a0e] active:scale-[0.97] transition-transform"
            style={{ background: "#2dff7a", boxShadow: "0 4px 24px rgba(45,255,122,0.3)", fontFamily: "'Syne', sans-serif" }}>
            Scan My First Product 📸
          </button>
          <button onClick={onEnterList}
            className="w-full h-11 rounded-[14px] border border-[#1e3024] text-[#6b8c74] text-[14px] hover:border-[#1a9948] hover:text-[#e8f5ec] transition-colors">
            Build My Grocery List
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Helper components ────────────────────────────────────────────────────────
function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex gap-1.5 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={cn(
          "h-1.5 rounded-full transition-all duration-300",
          i === current ? "w-5 bg-[#2dff7a]" : "w-1.5 bg-[#1e3024]"
        )} />
      ))}
    </div>
  );
}

function PlanDot({ selected }: { selected: boolean }) {
  return (
    <div className={cn(
      "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
      selected ? "border-[#2dff7a] bg-[#2dff7a]" : "border-[#1e3024] bg-transparent"
    )}>
      {selected && <span className="text-[10px] font-extrabold text-[#0a1a0e]">✓</span>}
    </div>
  );
}

function PlanFeat({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px] text-[#6b8c74]">
      <span className="text-[#2dff7a] font-bold text-[11px]">✓</span>
      {label}
    </div>
  );
}

// ─── Main Onboarding Component ────────────────────────────────────────────────
export function OnboardingPage() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);

  function finish() {
    localStorage.setItem("fc_onboarded", "1");
    setLocation("/");
  }

  function finishToScan() {
    localStorage.setItem("fc_onboarded", "1");
    setLocation("/chat");
  }

  function nextStep() {
    setStep(s => s + 1);
  }

  const pct = PROGRESS[step] ?? 0;

  return (
    <div className="fixed inset-0 flex items-center justify-center"
      style={{ background: "var(--background, #0d1a12)" }}>
      <div className="relative w-full max-w-[430px] h-[100dvh] overflow-hidden flex flex-col"
        style={{ background: "#0d1a12" }}>

        {/* Progress bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] z-50 bg-transparent">
          <motion.div
            className="h-full rounded-r-sm"
            style={{ background: "#2dff7a", boxShadow: "0 0 12px #2dff7a" }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>

        {/* Skip button */}
        <AnimatePresence>
          {step < 4 && (
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setStep(4)}
              className="absolute top-6 right-6 z-50 text-[13px] text-[#6b8c74] hover:text-[#e8f5ec] transition-colors tracking-wide bg-none border-none">
              Skip
            </motion.button>
          )}
        </AnimatePresence>

        {/* Screens */}
        <AnimatePresence mode="wait">
          <motion.div key={step}
            variants={screenVariants} initial="enter" animate="center" exit="exit"
            transition={transition}
            className="flex flex-col flex-1 overflow-hidden"
            style={{ background: step === 1 || step === 5
              ? "radial-gradient(ellipse 80% 60% at 50% 30%, rgba(45,255,122,0.08) 0%, transparent 70%), #0d1a12"
              : "#0d1a12" }}>

            {step === 1 && <SplashScreen onStart={nextStep} onLogin={() => finish()} />}
            {step === 2 && <FeaturesScreen onNext={nextStep} />}
            {step === 3 && <PersonalizeScreen onNext={nextStep} />}
            {step === 4 && <PlanScreen onComplete={() => setStep(5)} />}
            {step === 5 && <DoneScreen onEnterScan={finishToScan} onEnterList={finish} />}

          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
