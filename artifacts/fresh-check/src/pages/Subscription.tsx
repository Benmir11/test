import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { Link } from "wouter";
import { Star, Check, Crown, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function SubscriptionPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Free",
      price: 0,
      features: ["Basic inventory tracking", "Up to 50 items", "Standard grocery list", "Basic scanner"],
      badge: null,
      color: "border-white/10",
      buttonClass: "bg-secondary text-white hover:bg-white/10",
    },
    {
      name: "Plus",
      price: billing === "monthly" ? 5.99 : 49.99,
      features: ["Unlimited items", "Smart price comparison", "Advanced AI Chatbot", "Priority support"],
      badge: "Most Popular",
      color: "border-primary shadow-[0_0_30px_rgba(44,182,138,0.2)]",
      buttonClass: "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90",
    },
    {
      name: "Family",
      price: billing === "monthly" ? 9.99 : 89.99,
      features: ["Everything in Plus", "Share with 5 members", "Household analytics", "Sync across devices"],
      badge: "Premium",
      color: "border-purple-500/50",
      buttonClass: "bg-purple-600 text-white shadow-lg shadow-purple-500/25 hover:bg-purple-700",
    },
  ];

  return (
    <MobileContainer>
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl px-4 py-3 flex items-center gap-3 border-b border-white/5">
        <Link href="/">
          <button className="w-9 h-9 flex items-center justify-center rounded-full bg-card hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </Link>
        <span className="font-bold text-lg">Choose Your Plan</span>
      </div>

      <Sidebar />

      <main className="flex-1 px-4 pb-12 overflow-y-auto hide-scrollbar">

        {/* Hero */}
        <div className="text-center my-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 mx-auto flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(250,204,21,0.3)]">
            <Star className="w-8 h-8 text-white fill-white" />
          </div>
          <p className="text-muted-foreground text-sm">Save more food, waste less money.</p>
        </div>

        {/* Billing Toggle */}
        <div className="flex bg-card rounded-full p-1 border border-white/5 max-w-[240px] mx-auto mb-6">
          <button
            onClick={() => setBilling("monthly")}
            className={cn("flex-1 py-2 rounded-full text-sm font-bold transition-all", billing === "monthly" ? "bg-white text-black shadow-md" : "text-muted-foreground")}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={cn("flex-1 py-2 rounded-full text-sm font-bold transition-all", billing === "yearly" ? "bg-white text-black shadow-md" : "text-muted-foreground")}
          >
            Yearly <span className="text-[10px] text-primary ml-1 font-black">-20%</span>
          </button>
        </div>

        {/* Plans */}
        <div className="space-y-4">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={cn("bg-card rounded-3xl p-5 border relative overflow-hidden", plan.color)}
            >
              {plan.badge && (
                <div className={cn(
                  "absolute top-0 right-0 px-4 py-1.5 text-xs font-bold rounded-bl-xl",
                  plan.name === "Plus" ? "bg-primary text-primary-foreground" : "bg-purple-500 text-white"
                )}>
                  {plan.badge}
                </div>
              )}

              <div className="flex items-center gap-2 mb-1">
                {plan.name === "Family" && <Crown className="w-4 h-4 text-purple-400" />}
                <h3 className="text-lg font-bold">{plan.name}</h3>
              </div>

              <div className="flex items-end gap-1 mb-5">
                <span className="text-3xl font-bold">
                  {plan.price === 0 ? "Free" : `$${plan.price.toFixed(2)}`}
                </span>
                {plan.price > 0 && (
                  <span className="text-muted-foreground mb-1 text-sm">/{billing === "monthly" ? "mo" : "yr"}</span>
                )}
              </div>

              <div className="space-y-2.5 mb-6">
                {plan.features.map(f => (
                  <div key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-sm text-white/90">{f}</span>
                  </div>
                ))}
              </div>

              <button className={cn("w-full py-3.5 rounded-xl font-bold transition-all active:scale-95", plan.buttonClass)}>
                {plan.price === 0 ? "Current Plan" : `Get ${plan.name}`}
              </button>
            </motion.div>
          ))}
        </div>
      </main>
    </MobileContainer>
  );
}
