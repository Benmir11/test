import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { Link } from "wouter";
import { Shield } from "lucide-react";

export function PrivacyPage() {
  return (
    <MobileContainer>
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-white/5">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-card hover:bg-white/10 transition-colors">
          ←
        </Link>
        <h1 className="text-lg font-bold">Privacy Policy</h1>
        <div className="w-10"></div>
      </div>
      
      <Sidebar />
      
      <main className="flex-1 px-5 py-8 overflow-y-auto">
        <div className="w-16 h-16 rounded-2xl bg-teal-500/20 flex items-center justify-center text-teal-400 mb-6 mx-auto">
          <Shield className="w-8 h-8" />
        </div>
        
        <article className="prose prose-invert prose-teal max-w-none">
          <p className="text-muted-foreground lead">
            Last updated: May 1, 2025
          </p>
          
          <h3 className="text-white mt-8 mb-4">1. Data Collection</h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            We collect information you provide directly to us when you use FreshCheck, including your grocery lists, storage inventory, and receipt images. Your data is stored securely and is only used to provide the service.
          </p>

          <h3 className="text-white mb-4">2. AI Features</h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            When you use our Chatbot or Image Scanning features, data is processed temporarily to generate responses and identify products. We do not use your personal inventory to train our global AI models.
          </p>

          <h3 className="text-white mb-4">3. Sharing</h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            If you opt into a Family plan, your inventory and lists are shared with the members you explicitly invite. We do not sell your personal data to third-party advertisers.
          </p>
          
          <h3 className="text-white mb-4">4. Local Storage</h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-6">
            For maximum privacy, basic application data can be stored locally on your device. Clearing your browser data may result in data loss if not synced to an account.
          </p>
        </article>
      </main>
    </MobileContainer>
  );
}
