import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Leaf } from "lucide-react";

export function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !session) {
      setLocation("/login");
    }
  }, [loading, session, setLocation]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[100dvh] bg-background gap-4">
        <div className="w-10 h-10 rounded-2xl bg-primary/15 flex items-center justify-center">
          <Leaf className="w-5 h-5 text-primary fill-primary/30" />
        </div>
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  return <>{children}</>;
}
