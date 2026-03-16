import { MobileContainer } from "@/components/layout/MobileContainer";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <MobileContainer className="items-center justify-center text-center p-6">
      <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-6">
        <AlertCircle className="w-10 h-10" />
      </div>
      <h1 className="text-3xl font-bold mb-3">404</h1>
      <p className="text-muted-foreground mb-8">The page you are looking for doesn't exist or has been moved.</p>
      <Link href="/" className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25">
        Return Home
      </Link>
    </MobileContainer>
  );
}
