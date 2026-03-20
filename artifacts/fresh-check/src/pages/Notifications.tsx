import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Leaf, Bell, ShoppingCart, BarChart3, Users, Wallet, ChefHat, CheckCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── Notification types ───────────────────────────────────────────────────────
type NotifKind = "expiry" | "shopping" | "report" | "partner" | "budget" | "foody" | "system";

type Notif = {
  id: number;
  kind: NotifKind;
  title: string;
  body: string;
  time: string;   // display string
  ts: number;     // sort key (ms)
  read: boolean;
};

const KIND_STYLE: Record<NotifKind, { bg: string; icon: React.ElementType; color: string }> = {
  expiry:   { bg: "bg-red-500/20",     icon: Leaf,         color: "text-red-400" },
  shopping: { bg: "bg-blue-500/20",    icon: ShoppingCart, color: "text-blue-400" },
  report:   { bg: "bg-purple-500/20",  icon: BarChart3,    color: "text-purple-400" },
  partner:  { bg: "bg-green-500/20",   icon: Users,        color: "text-green-400" },
  budget:   { bg: "bg-yellow-500/20",  icon: Wallet,       color: "text-yellow-400" },
  foody:    { bg: "bg-orange-500/20",  icon: ChefHat,      color: "text-orange-400" },
  system:   { bg: "bg-primary/20",     icon: Bell,         color: "text-primary" },
};

const INITIAL: Notif[] = [
  // ── Today ────────────────────────────────────────────────────────────────────
  { id: 1,  kind: "expiry",   title: "Milk expires tomorrow 🥛",       body: "Your Milk will expire in 1 day. Use it before it goes bad!",                                    time: "2m ago",      ts: Date.now() - 2*60*1000,          read: false },
  { id: 2,  kind: "expiry",   title: "Tomatoes expire today ⚠️",       body: "Tomatoes are expiring today — cook them or they'll be wasted.",                                time: "45m ago",     ts: Date.now() - 45*60*1000,         read: false },
  { id: 3,  kind: "partner",  title: "Sarah added items to your list", body: "Sarah added 5 new items to the shared grocery list.",                                           time: "1h ago",      ts: Date.now() - 60*60*1000,         read: false },
  { id: 4,  kind: "report",   title: "Your weekly report is ready 📊", body: "This week you spent $703 across 8 stores. Tap to view the full breakdown.",                    time: "3h ago",      ts: Date.now() - 3*60*60*1000,       read: true  },
  { id: 5,  kind: "expiry",   title: "Sourdough expires in 2 days 🍞", body: "Don't forget about your Sourdough bread — it expires March 22.",                               time: "5h ago",      ts: Date.now() - 5*60*60*1000,       read: true  },
  // ── Yesterday ────────────────────────────────────────────────────────────────
  { id: 6,  kind: "shopping", title: "Time to restock! 🛒",            body: "You haven't added anything to your grocery list in 5 days. Running low?",                     time: "Yesterday, 9:00 AM",  ts: Date.now() - 27*60*60*1000,      read: true  },
  { id: 7,  kind: "expiry",   title: "Eggs expire in 3 days 🥚",       body: "Your Eggs will expire on March 22. Plan a recipe soon!",                                       time: "Yesterday, 2:30 PM",  ts: Date.now() - 21*60*60*1000,      read: true  },
  { id: 8,  kind: "budget",   title: "Weekly budget alert 💸",         body: "You've spent $312 this week, which is 15% above your usual average.",                          time: "Yesterday, 6:15 PM",  ts: Date.now() - 18*60*60*1000,      read: true  },
  // ── Earlier ───────────────────────────────────────────────────────────────────
  { id: 9,  kind: "foody",    title: "New recipe suggestion 🍝",       body: "Foody found a new TikTok recipe that matches ingredients you already have at home.",            time: "Mar 18",      ts: Date.now() - 2*24*60*60*1000,    read: true  },
  { id: 10, kind: "expiry",   title: "Cucumber expiring soon 🥒",      body: "Cucumber expires in 5 days (March 25). Tzatziki dip is a great idea!",                         time: "Mar 17",      ts: Date.now() - 3*24*60*60*1000,    read: true  },
  { id: 11, kind: "shopping", title: "Shared list synced ✅",          body: "Your grocery list was synced with Sarah's account. 12 items are now shared.",                  time: "Mar 15",      ts: Date.now() - 5*24*60*60*1000,    read: true  },
  { id: 12, kind: "report",   title: "February summary ready 📅",      body: "Your February spending report is ready. Total: $1,892 across 14 store visits.",                time: "Mar 1",       ts: Date.now() - 19*24*60*60*1000,   read: true  },
  { id: 13, kind: "system",   title: "Welcome to Fresh Check! 🎉",    body: "Thanks for joining! Track your fridge, manage your groceries, and never waste food again.",    time: "Feb 28",      ts: Date.now() - 20*24*60*60*1000,   read: true  },
];

function group(notifs: Notif[]) {
  const today: Notif[] = [];
  const yesterday: Notif[] = [];
  const earlier: Notif[] = [];
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;

  for (const n of notifs) {
    const diff = now - n.ts;
    if (diff < DAY) today.push(n);
    else if (diff < 2 * DAY) yesterday.push(n);
    else earlier.push(n);
  }
  return { today, yesterday, earlier };
}

// ─── Single notification banner ───────────────────────────────────────────────
function NotifCard({ n, onDismiss, onRead }: { n: Notif; onDismiss: (id: number) => void; onRead: (id: number) => void }) {
  const { bg, icon: Icon, color } = KIND_STYLE[n.kind];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 60, scale: 0.95 }}
      transition={{ type: "spring", damping: 22, stiffness: 260 }}
      onClick={() => onRead(n.id)}
      className={cn(
        "relative flex items-start gap-3 px-4 py-3.5 rounded-2xl border transition-colors cursor-pointer active:scale-[0.98]",
        n.read
          ? "bg-card/60 border-white/5"
          : "bg-card border-white/10 shadow-lg shadow-black/20"
      )}
    >
      {/* Unread dot */}
      {!n.read && (
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
      )}

      {/* App icon */}
      <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5", bg)}>
        <Icon className={cn("w-4 h-4", color)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <p className={cn("text-[13px] font-semibold leading-snug", n.read ? "text-white/70" : "text-white")}>
            {n.title}
          </p>
          <span className="text-[10px] text-white/30 flex-shrink-0 mt-0.5">{n.time}</span>
        </div>
        <p className="text-[12px] text-white/40 leading-snug line-clamp-2">{n.body}</p>
      </div>
    </motion.div>
  );
}

function GroupLabel({ label }: { label: string }) {
  return (
    <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest px-1 pt-2 pb-1">{label}</p>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notif[]>(INITIAL);

  const unreadCount = notifs.filter(n => !n.read).length;

  const markAllRead = () => setNotifs(ns => ns.map(n => ({ ...n, read: true })));
  const dismiss = (id: number) => setNotifs(ns => ns.filter(n => n.id !== id));
  const markRead = (id: number) => setNotifs(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));

  const { today, yesterday, earlier } = group(notifs);

  return (
    <MobileContainer>
      <Header title="Notifications" />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                {unreadCount}
              </span>
            )}
            <p className="text-[13px] text-white/40">
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-[12px] text-primary font-semibold"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark all read
            </button>
          )}
        </div>

        {/* Notification list */}
        <div className="px-4 space-y-1.5">
          <AnimatePresence mode="popLayout">
            {today.length > 0 && (
              <motion.div key="today-group" layout>
                <GroupLabel label="Today" />
                <div className="space-y-1.5">
                  {today.map(n => (
                    <NotifCard key={n.id} n={n} onDismiss={dismiss} onRead={markRead} />
                  ))}
                </div>
              </motion.div>
            )}

            {yesterday.length > 0 && (
              <motion.div key="yesterday-group" layout>
                <GroupLabel label="Yesterday" />
                <div className="space-y-1.5">
                  {yesterday.map(n => (
                    <NotifCard key={n.id} n={n} onDismiss={dismiss} onRead={markRead} />
                  ))}
                </div>
              </motion.div>
            )}

            {earlier.length > 0 && (
              <motion.div key="earlier-group" layout>
                <GroupLabel label="Earlier" />
                <div className="space-y-1.5">
                  {earlier.map(n => (
                    <NotifCard key={n.id} n={n} onDismiss={dismiss} onRead={markRead} />
                  ))}
                </div>
              </motion.div>
            )}

            {notifs.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 gap-3"
              >
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                  <Bell className="w-7 h-7 text-white/20" />
                </div>
                <p className="text-sm text-white/30">No notifications</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </MobileContainer>
  );
}
