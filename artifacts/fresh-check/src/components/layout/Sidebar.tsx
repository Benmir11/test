import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import { 
  X, ChefHat, BarChart3, Star, Bell, 
  Globe, Shield, HelpCircle, User, MessageSquare
} from "lucide-react";
import { useLocalStore } from "@/hooks/use-local-store";

export function Sidebar() {
  const { isSidebarOpen, setSidebarOpen } = useLocalStore();
  const [, setLocation] = useLocation();

  const handleNav = (path: string) => {
    setSidebarOpen(false);
    if (path && path !== "#") setLocation(path);
  };

  const menuItems = [
    { icon: MessageSquare, label: "AI Chat", path: "/chat", color: "text-primary" },
    { icon: ChefHat, label: "Foody", path: "/foody", badge: "NEW", color: "text-orange-400" },
    { icon: BarChart3, label: "Annual Report", path: "/annual", color: "text-blue-400" },
    { icon: Star, label: "Subscription", path: "/subscription", color: "text-yellow-400" },
    { icon: Bell, label: "Notifications", path: "/notifications", color: "text-purple-400" },
    { icon: Globe, label: "Language", path: "#", color: "text-green-400" },
    { icon: Shield, label: "Privacy Policy", path: "/privacy", color: "text-teal-400" },
    { icon: HelpCircle, label: "Help & Support", path: "/help", color: "text-pink-400" },
    { icon: User, label: "My Profile", path: "/profile", color: "text-white" },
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
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 w-full max-w-[430px] mx-auto"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[80%] max-w-[340px] bg-[#102a24] z-50 border-l border-white/10 shadow-2xl flex flex-col"
            // Ensure it aligns with mobile container if on desktop
            style={{ right: 'max(0px, calc(50% - 215px))' }} 
          >
            <div className="p-6 pb-8 border-b border-white/10 bg-card/50 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/20 blur-3xl rounded-full" />
              
              <button 
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1 mb-6">
                <h2 className="text-xl font-display font-bold text-white">Fresh</h2>
                <h2 className="text-xl font-display font-bold text-primary">Check</h2>
                <Leaf className="w-5 h-5 text-primary fill-primary/20 ml-1" />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-blue-500 p-[2px]">
                  <div className="w-full h-full rounded-full bg-card border-2 border-transparent flex items-center justify-center text-lg">
                    👋
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Welcome back,</p>
                  <p className="text-lg font-bold text-white">שלום, בנמיר</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 px-3 hide-scrollbar">
              <div className="space-y-1">
                {menuItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => handleNav(item.path)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-lg bg-black/40 flex items-center justify-center ${item.color}`}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium text-white/90 group-hover:text-white">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold tracking-wider">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-white/10">
              <button className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-destructive/10 text-destructive/80 hover:text-destructive transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center group-hover:bg-destructive/20">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="font-medium">Log Out</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
