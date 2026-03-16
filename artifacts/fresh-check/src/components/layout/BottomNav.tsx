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
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="bg-[#0e2820]/95 backdrop-blur-xl border-t border-white/5 px-3 pt-2 pb-5 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));

          if (item.isCenter) {
            return (
              <div key={item.path} className="relative -top-5 px-1">
                <Link href={item.path} className="block">
                  <div className="w-[54px] h-[54px] rounded-full bg-primary flex items-center justify-center shadow-[0_4px_20px_rgba(44,182,138,0.45)] active:scale-95 transition-transform relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent" />
                    <Leaf className="w-6 h-6 text-[#061a12] fill-[#061a12] relative z-10" />
                  </div>
                  <span className={cn("block text-center text-[10px] font-medium mt-1 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>
                    Chat
                  </span>
                </Link>
              </div>
            );
          }

          return (
            <Link key={item.path} href={item.path} className="flex-1">
              <div className="flex flex-col items-center justify-center gap-1 py-1 relative">
                {isActive && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute -top-2 w-8 h-[3px] bg-primary rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  />
                )}
                <item.icon className={cn("w-5 h-5 transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[10px] font-medium transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")}>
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
