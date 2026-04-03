import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { 
  X, ChefHat, BarChart3, Star, Bell, 
  Globe, Shield, HelpCircle, User, Leaf,
  Link2, Zap, LogOut
} from "lucide-react";
import { useLocalStore } from "@/hooks/use-local-store";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

export function Sidebar() {
  const { isSidebarOpen, setSidebarOpen } = useLocalStore();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { signOut, user } = useAuth();

  const handleNav = (path: string) => {
    setSidebarOpen(false);
    if (path && path !== "#") setLocation(path);
  };

  const handleSignOut = async () => {
    setSidebarOpen(false);
    await signOut();
    setLocation("/login");
  };

  const menuItems = [
    { icon: ChefHat, label: t("sidebar_foody"),         path: "/foody",         badge: "NEW", color: "text-orange-400" },
    { icon: BarChart3, label: t("sidebar_annual"),       path: "/annual",        color: "text-blue-400" },
    { icon: Link2, label: "Preview Tools",               path: "/preview",       color: "text-cyan-400" },
    { icon: Zap, label: "Automations",                   path: "/automations",   color: "text-amber-400" },
    { icon: Star, label: t("sidebar_subscription"),      path: "/subscription",  color: "text-yellow-400" },
    { icon: Bell, label: t("sidebar_notifications"),     path: "/notifications", color: "text-purple-400" },
    { icon: Globe, label: t("sidebar_language"),         path: "/language",      color: "text-green-400" },
    { icon: Shield, label: t("sidebar_privacy"),         path: "/privacy",       color: "text-teal-400" },
    { icon: HelpCircle, label: t("sidebar_help"),        path: "/help",          color: "text-pink-400" },
    { icon: User, label: t("sidebar_profile"),           path: "/profile",       color: "text-white" },
  ];

  return (
    <AnimatePresence>
      {isSidebarOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-[#0d1f17] border-l border-white/8 flex flex-col shadow-2xl"
            style={{ maxWidth: "85vw" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-14 pb-5 border-b border-white/8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-primary fill-primary/30" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-none">Fresh Check</p>
                  {user?.email && (
                    <p className="text-[10px] text-white/35 mt-0.5 truncate max-w-[140px]">{user.email}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>

            {/* Menu items */}
            <div className="flex-1 overflow-y-auto py-3 hide-scrollbar">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  className="w-full flex items-center gap-3.5 px-5 py-3.5 hover:bg-white/5 active:bg-white/8 transition-colors text-left group"
                >
                  <div className={`w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors ${item.color}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors flex-1">
                    {item.label}
                  </span>
                  {(item as any).badge && (
                    <span className="text-[9px] font-bold bg-primary text-black px-1.5 py-0.5 rounded-full">
                      {(item as any).badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Footer — sign out */}
            <div className="px-5 py-4 border-t border-white/8 space-y-3">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-red-500/10 border border-white/8 hover:border-red-500/20 transition-colors group"
              >
                <LogOut className="w-4 h-4 text-white/35 group-hover:text-red-400 transition-colors" />
                <span className="text-sm font-medium text-white/45 group-hover:text-red-400 transition-colors">Sign Out</span>
              </button>
              <p className="text-[11px] text-white/20 text-center">Fresh Check v1.0 · Made with 💚</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
