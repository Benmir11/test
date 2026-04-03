import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { AutomationCard } from "@/components/automations/AutomationCard";
import { MOCK_AUTOMATIONS } from "@/data/automationsMock";
import { Plus, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export function AutomationsListPage() {
  const [, setLocation] = useLocation();
  const activeCount = MOCK_AUTOMATIONS.filter((a) => a.status === "active").length;

  return (
    <MobileContainer>
      <Header title="Automations" />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-5 space-y-5"
        >
          {/* Summary + CTA */}
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-white/40 leading-snug">
                {activeCount} active · {MOCK_AUTOMATIONS.length - activeCount} paused
              </p>
              <p className="text-xs text-white/25 mt-0.5">Automate actions based on events</p>
            </div>
            <button
              onClick={() => setLocation("/automations/new")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-black text-xs font-bold active:scale-95 transition-transform shadow-lg shadow-primary/25"
            >
              <Plus className="w-3.5 h-3.5" />
              Create
            </button>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-card border border-white/8 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold text-primary">{activeCount}</p>
              <p className="text-[11px] text-white/35 mt-0.5">Active</p>
            </div>
            <div className="bg-card border border-white/8 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{MOCK_AUTOMATIONS.length}</p>
              <p className="text-[11px] text-white/35 mt-0.5">Total</p>
            </div>
          </div>

          {/* List */}
          <div className="space-y-2.5">
            {MOCK_AUTOMATIONS.length === 0 ? (
              <div className="flex flex-col items-center py-20 gap-3">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                  <Zap className="w-7 h-7 text-white/20" />
                </div>
                <p className="text-sm text-white/30">No automations yet</p>
                <button
                  onClick={() => setLocation("/automations/new")}
                  className="text-sm text-primary font-semibold"
                >
                  Create your first
                </button>
              </div>
            ) : (
              MOCK_AUTOMATIONS.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <AutomationCard automation={a} />
                </motion.div>
              ))
            )}
          </div>

          {/* Bottom CTA */}
          <button
            onClick={() => setLocation("/automations/new")}
            className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-lg shadow-primary/25"
          >
            <Plus className="w-4 h-4" />
            Create Automation
          </button>
        </motion.div>
      </main>
    </MobileContainer>
  );
}
