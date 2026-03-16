import { useLocation, Link } from "wouter";
import { ListTodo, PackageSearch, Receipt, History, MessageSquare, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: ListTodo, label: "List" },
    { path: "/storage", icon: PackageSearch, label: "Storage" },
    { path: "/chat", icon: MessageSquare, label: "Chat", isCenter: true },
    { path: "/receipts", icon: Receipt, label: "Receipts" },
    { path: "/history", icon: History, label: "History" },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 pb-safe">
      {/* Decorative top border glow */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      
      <div className="bg-[#102a24]/95 backdrop-blur-xl border-t border-white/5 px-2 pt-2 pb-6 flex items-center justify-around rounded-t-3xl shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          
          if (item.isCenter) {
            return (
              <div key={item.path} className="relative -top-8 px-2">
                <Link href={item.path} className="block group">
                  <div className="w-16 h-16 rounded-full bg-[#102a24] p-1.5 border border-white/5 shadow-xl flex items-center justify-center relative z-10 group-hover:-translate-y-1 transition-transform duration-300">
                    <div className="w-full h-full rounded-full bg-primary flex items-center justify-center shadow-[0_0_15px_rgba(44,182,138,0.5)] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
                      <Leaf className="w-7 h-7 text-[#0a1a16] fill-[#0a1a16] relative z-10" />
                    </div>
                  </div>
                </Link>
              </div>
            );
          }

          return (
            <Link key={item.path} href={item.path} className="flex-1">
              <div className="flex flex-col items-center justify-center gap-1 py-2 relative">
                {isActive && (
                  <motion.div 
                    layoutId="navIndicator" 
                    className="absolute -top-2 w-10 h-1 bg-primary rounded-full box-glow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
                <item.icon className={cn("w-6 h-6 transition-colors duration-300", isActive ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[10px] font-medium transition-colors duration-300", isActive ? "text-primary" : "text-muted-foreground")}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
