import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { ChevronLeft, ChevronDown } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  TRIGGER_OPTIONS,
  CONDITION_OPTIONS,
  ACTION_OPTIONS,
  CHANNEL_OPTIONS,
} from "@/data/automationsMock";

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">{label}</p>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-card border border-white/10 rounded-xl px-4 py-3 pr-10 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
        >
          {options.map((o) => (
            <option key={o} value={o} className="bg-[#0b1a13]">{o}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
      </div>
    </div>
  );
}

function DelayField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Delay</p>
      <div className="flex gap-2">
        {["Immediate", "5 min", "10 min", "1 hour", "1 day"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onChange(d)}
            className={`flex-1 py-2.5 rounded-xl text-[11px] font-semibold transition-all ${
              value === d
                ? "bg-primary text-black shadow-lg shadow-primary/25"
                : "bg-card border border-white/10 text-white/45"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AutomationsNewPage() {
  const [, setLocation] = useLocation();
  const [trigger, setTrigger] = useState(TRIGGER_OPTIONS[0]);
  const [condition, setCondition] = useState(CONDITION_OPTIONS[0]);
  const [action, setAction] = useState(ACTION_OPTIONS[0]);
  const [channel, setChannel] = useState(CHANNEL_OPTIONS[0]);
  const [delay, setDelay] = useState("Immediate");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLocation("/automations");
  }

  return (
    <MobileContainer>
      <header className="px-4 py-3 flex items-center gap-3 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5 z-20">
        <button onClick={() => setLocation("/automations")} className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-white/10">
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
        <p className="text-sm font-bold text-white">New Automation</p>
      </header>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.form
          onSubmit={handleSave}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-5 space-y-5"
        >
          <SelectField label="Trigger" value={trigger} options={TRIGGER_OPTIONS} onChange={setTrigger} />
          <SelectField label="Condition" value={condition} options={CONDITION_OPTIONS} onChange={setCondition} />
          <SelectField label="Action" value={action} options={ACTION_OPTIONS} onChange={setAction} />
          <SelectField label="Channel" value={channel} options={CHANNEL_OPTIONS} onChange={setChannel} />
          <DelayField value={delay} onChange={setDelay} />

          {/* Live summary */}
          <div className="bg-primary/8 border border-primary/20 rounded-2xl p-4">
            <p className="text-xs font-bold text-primary/70 uppercase tracking-wider mb-2">Preview</p>
            <p className="text-[13px] text-white/70 leading-relaxed">
              When <span className="text-white font-semibold">"{trigger}"</span>,{" "}
              if <span className="text-white font-semibold">"{condition}"</span>,{" "}
              then <span className="text-white font-semibold">"{action}"</span>{" "}
              via <span className="text-white font-semibold">{channel}</span>
              {delay !== "Immediate" && (
                <> after <span className="text-white font-semibold">{delay}</span></>
              )}.
            </p>
          </div>

          {/* Save button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
          >
            Save Automation
          </button>
        </motion.form>
      </main>
    </MobileContainer>
  );
}
