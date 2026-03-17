import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Bell, Camera, ChevronRight, Crown, Edit3,
  Globe, HelpCircle, LogOut, Moon, Shield, Star,
  Trash2, User, Users, Check, X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AVATAR_COLORS = [
  "from-emerald-500 to-teal-600",
  "from-purple-500 to-indigo-600",
  "from-orange-400 to-pink-500",
  "from-blue-500 to-cyan-600",
];

type Toggle = { expiry: boolean; shopping: boolean; deals: boolean; weekly: boolean };

export function ProfilePage() {
  const [, setLocation] = useLocation();

  // ── Editable profile state ──
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Alex Johnson");
  const [email, setEmail] = useState("alex@example.com");
  const [phone, setPhone] = useState("+1 555-0123");
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email);
  const [draftPhone, setDraftPhone] = useState(phone);
  const [avatarColor, setAvatarColor] = useState(0);

  // ── Toggles ──
  const [notifs, setNotifs] = useState<Toggle>({ expiry: true, shopping: true, deals: false, weekly: true });
  const [darkMode] = useState(true);
  const [plan] = useState<"free" | "plus" | "family">("plus");

  // ── Household members ──
  const [members] = useState([
    { name: "Alex Johnson", role: "Owner", initials: "AJ", color: "from-emerald-500 to-teal-600" },
    { name: "Sam Johnson", role: "Member", initials: "SJ", color: "from-purple-500 to-indigo-600" },
    { name: "Jordan", role: "Member", initials: "J", color: "from-orange-400 to-pink-500" },
  ]);

  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const saveEdit = () => {
    setName(draftName.trim() || name);
    setEmail(draftEmail.trim() || email);
    setPhone(draftPhone.trim() || phone);
    setEditing(false);
  };

  const cancelEdit = () => {
    setDraftName(name);
    setDraftEmail(email);
    setDraftPhone(phone);
    setEditing(false);
  };

  const toggle = (key: keyof Toggle) => setNotifs(n => ({ ...n, [key]: !n[key] }));

  const planMeta = {
    free: { label: "Free", color: "text-white/60 bg-white/10", icon: null },
    plus: { label: "Plus", color: "text-primary bg-primary/15", icon: <Star className="w-3 h-3" /> },
    family: { label: "Family", color: "text-purple-400 bg-purple-400/15", icon: <Crown className="w-3 h-3" /> },
  }[plan];

  // ── My Stats ──
  const stats = [
    { emoji: "📦", value: "156", label: "Items tracked" },
    { emoji: "💰", value: "$920", label: "Money saved" },
    { emoji: "🛒", value: "43", label: "Lists created" },
    { emoji: "📅", value: "14 mo", label: "Member since" },
  ];

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">

        {/* ── Hero / Avatar ── */}
        <div className="relative bg-gradient-to-b from-[#0f3324] to-transparent pt-6 pb-10 flex flex-col items-center gap-3 mx-4 mt-3 rounded-3xl border border-white/8">
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/15 rounded-full blur-3xl" />
            <div className="absolute -bottom-5 -right-5 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
          </div>

          {/* Avatar */}
          <div className="relative z-10">
            <div className={cn(
              "w-24 h-24 rounded-full bg-gradient-to-br flex items-center justify-center text-3xl font-bold text-white shadow-xl",
              AVATAR_COLORS[avatarColor]
            )}>
              {initials}
            </div>
            <button
              onClick={() => setAvatarColor(c => (c + 1) % AVATAR_COLORS.length)}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg border-2 border-[#0e1a16]"
            >
              <Camera className="w-4 h-4 text-black" />
            </button>
          </div>

          {/* Name + plan badge */}
          <div className="text-center z-10">
            <div className="flex items-center gap-2 justify-center">
              <h1 className="text-xl font-bold text-white">{name}</h1>
              <span className={cn("flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full", planMeta.color)}>
                {planMeta.icon} {planMeta.label}
              </span>
            </div>
            <p className="text-sm text-white/50 mt-0.5">{email}</p>
          </div>

          {/* Edit / Save buttons */}
          <div className="flex gap-2 z-10">
            {editing ? (
              <>
                <button onClick={saveEdit} className="flex items-center gap-1 px-4 py-2 rounded-xl bg-primary text-black text-sm font-bold active:scale-95 transition-transform">
                  <Check className="w-3.5 h-3.5" /> Save
                </button>
                <button onClick={cancelEdit} className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold active:scale-95 transition-transform">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => { setDraftName(name); setDraftEmail(email); setDraftPhone(phone); setEditing(true); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white text-sm font-semibold active:scale-95 transition-transform hover:bg-white/15"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* ── Edit form (animated) ── */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mx-4 mt-3"
            >
              <div className="bg-card border border-white/8 rounded-2xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-white/60 uppercase tracking-wide">Personal Details</h3>
                {[
                  { label: "Full Name", value: draftName, set: setDraftName, placeholder: "Your name" },
                  { label: "Email", value: draftEmail, set: setDraftEmail, placeholder: "your@email.com" },
                  { label: "Phone", value: draftPhone, set: setDraftPhone, placeholder: "+1 555-0000" },
                ].map(f => (
                  <div key={f.label}>
                    <label className="text-xs text-white/40 mb-1 block">{f.label}</label>
                    <input
                      type="text"
                      value={f.value}
                      onChange={e => f.set(e.target.value)}
                      placeholder={f.placeholder}
                      className="w-full bg-[#0d1a15] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 transition-colors"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── My Stats ── */}
        <div className="mx-4 mt-4 grid grid-cols-2 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-card border border-white/8 rounded-2xl p-3.5 flex items-center gap-3">
              <span className="text-2xl">{s.emoji}</span>
              <div>
                <p className="text-lg font-bold text-white leading-none">{s.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Current Plan ── */}
        <div className="mx-4 mt-4">
          <SectionHeader title="My Plan" />
          <div className={cn(
            "bg-card border rounded-2xl p-4",
            plan === "plus" ? "border-primary/30" : plan === "family" ? "border-purple-500/30" : "border-white/8"
          )}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn("text-lg font-bold", plan === "plus" ? "text-primary" : plan === "family" ? "text-purple-400" : "text-white/60")}>
                    {plan === "plus" ? "Plus Plan" : plan === "family" ? "Family Plan" : "Free Plan"}
                  </span>
                  {plan !== "free" && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold">ACTIVE</span>}
                </div>
                <p className="text-xs text-white/40">
                  {plan === "plus" ? "$5.99/month · renews Apr 17" : plan === "family" ? "$9.99/month · renews Apr 17" : "Upgrade for more features"}
                </p>
              </div>
              <button
                onClick={() => setLocation("/subscription")}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-primary/15 text-primary border border-primary/25 hover:bg-primary/20 active:scale-95 transition-all"
              >
                {plan === "free" ? "Upgrade" : "Manage"}
              </button>
            </div>
            {plan !== "free" && (
              <div className="mt-3 flex gap-2 flex-wrap">
                {(plan === "plus"
                  ? ["Unlimited items", "AI Chatbot", "Price compare", "PDF export"]
                  : ["Everything in Plus", "5 members", "Sync devices", "Family analytics"]
                ).map(f => (
                  <span key={f} className="text-[10px] bg-white/5 border border-white/8 text-white/60 px-2 py-1 rounded-full">{f}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Household ── */}
        {plan === "family" && (
          <div className="mx-4 mt-4">
            <SectionHeader title="Household Members" />
            <div className="bg-card border border-white/8 rounded-2xl divide-y divide-white/[0.06]">
              {members.map((m, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <div className={cn("w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white flex-shrink-0", m.color)}>
                    {m.initials}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">{m.name}</p>
                    <p className="text-xs text-white/40">{m.role}</p>
                  </div>
                  {i > 0 && (
                    <button className="text-xs text-red-400/60 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button className="w-full py-3 px-4 flex items-center gap-2 text-primary text-sm font-semibold hover:bg-white/5 transition-colors rounded-b-2xl">
                <Users className="w-4 h-4" /> + Invite member
              </button>
            </div>
          </div>
        )}

        {/* ── Notifications ── */}
        <div className="mx-4 mt-4">
          <SectionHeader title="Notifications" />
          <div className="bg-card border border-white/8 rounded-2xl divide-y divide-white/[0.06]">
            {([
              { key: "expiry", icon: "⏰", label: "Expiry Alerts", desc: "Get notified before items expire" },
              { key: "shopping", icon: "🛒", label: "Shopping Reminders", desc: "Remind me to buy from my list" },
              { key: "deals", icon: "💸", label: "Deals & Discounts", desc: "Price drop alerts from stores" },
              { key: "weekly", icon: "📊", label: "Weekly Summary", desc: "Spending recap every Sunday" },
            ] as { key: keyof Toggle; icon: string; label: string; desc: string }[]).map(n => (
              <div key={n.key} className="flex items-center gap-3 px-4 py-3.5">
                <span className="text-xl flex-shrink-0">{n.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{n.label}</p>
                  <p className="text-xs text-white/40">{n.desc}</p>
                </div>
                <ToggleSwitch on={notifs[n.key]} onToggle={() => toggle(n.key)} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Preferences ── */}
        <div className="mx-4 mt-4">
          <SectionHeader title="Preferences" />
          <div className="bg-card border border-white/8 rounded-2xl divide-y divide-white/[0.06]">
            <NavRow icon={<Moon className="w-4 h-4" />} label="Dark Mode" value={darkMode ? "On" : "Off"} iconBg="bg-slate-700" />
            <NavRow icon={<Globe className="w-4 h-4" />} label="Language" value="English" iconBg="bg-green-800" onTap={() => {}} />
            <NavRow icon={<span className="text-sm font-bold">$</span>} label="Currency" value="USD" iconBg="bg-emerald-800" onTap={() => {}} />
          </div>
        </div>

        {/* ── Account & Security ── */}
        <div className="mx-4 mt-4">
          <SectionHeader title="Account & Security" />
          <div className="bg-card border border-white/8 rounded-2xl divide-y divide-white/[0.06]">
            <NavRow icon={<Shield className="w-4 h-4" />} label="Privacy Policy" iconBg="bg-teal-800" onTap={() => setLocation("/privacy")} />
            <NavRow icon={<HelpCircle className="w-4 h-4" />} label="Help & Support" iconBg="bg-blue-800" onTap={() => {}} />
            <NavRow icon={<User className="w-4 h-4" />} label="Change Password" iconBg="bg-indigo-800" onTap={() => {}} />
          </div>
        </div>

        {/* ── App info ── */}
        <div className="mx-4 mt-4 bg-card border border-white/8 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-lg">🌿</div>
              <div>
                <p className="text-sm font-bold text-white">Fresh Check</p>
                <p className="text-xs text-white/40">v1.4.2 · © 2026</p>
              </div>
            </div>
            <span className="text-[10px] bg-primary/15 text-primary px-2 py-1 rounded-full font-bold">Up to date</span>
          </div>
        </div>

        {/* ── Sign Out / Delete ── */}
        <div className="mx-4 mt-4 space-y-3 pb-2">
          <button className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/8 active:scale-95 transition-all">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
          <button className="w-full py-3 rounded-2xl text-red-400/50 text-sm font-medium flex items-center justify-center gap-2 hover:text-red-400 transition-colors">
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return <h2 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 px-1">{title}</h2>;
}

function ToggleSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative w-11 h-6 rounded-full transition-colors flex-shrink-0",
        on ? "bg-primary" : "bg-white/15"
      )}
    >
      <motion.span
        animate={{ x: on ? 22 : 2 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow block"
      />
    </button>
  );
}

function NavRow({
  icon, label, value, iconBg, onTap,
}: {
  icon: React.ReactNode; label: string; value?: string; iconBg?: string; onTap?: () => void;
}) {
  return (
    <button
      onClick={onTap}
      className={cn("w-full flex items-center gap-3 px-4 py-3.5 text-left", onTap ? "hover:bg-white/5 active:bg-white/8" : "cursor-default")}
    >
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white flex-shrink-0", iconBg ?? "bg-white/10")}>
        {icon}
      </div>
      <span className="flex-1 text-sm font-semibold text-white">{label}</span>
      {value && <span className="text-xs text-white/40">{value}</span>}
      {onTap && <ChevronRight className="w-4 h-4 text-white/25 flex-shrink-0" />}
    </button>
  );
}
