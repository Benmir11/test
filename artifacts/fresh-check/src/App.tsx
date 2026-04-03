import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/layout/BottomNav";
import { useEffect } from "react";
import { LanguageProvider } from "@/contexts/LanguageContext";

import { ListPage } from "./pages/List";
import { StoragePage } from "./pages/Storage";
import { ChatPage } from "./pages/Chat";
import { ReceiptsPage } from "./pages/Receipts";
import { HistoryPage } from "./pages/History";
import { FoodyPage } from "./pages/Foody";
import { SubscriptionPage } from "./pages/Subscription";
import { PrivacyPage } from "./pages/Privacy";
import { ProfilePage } from "./pages/Profile";
import { NotificationsPage } from "./pages/Notifications";
import { HelpPage } from "./pages/Help";
import { AnnualStatsPage } from "./pages/AnnualStats";
import { OnboardingPage } from "./pages/Onboarding";
import { LanguagePage } from "./pages/Language";
import NotFound from "./pages/not-found";
import { AuthGate } from "./components/AuthGate";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function OnboardingGuard() {
  const [location, setLocation] = useLocation();
  const onboarded = localStorage.getItem("fc_onboarded");

  useEffect(() => {
    if (!onboarded && location !== "/onboarding") {
      setLocation("/onboarding");
    }
  }, [onboarded, location, setLocation]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/" component={ListPage} />
      <Route path="/storage" component={StoragePage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/receipts" component={ReceiptsPage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/foody" component={FoodyPage} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/help" component={HelpPage} />
      <Route path="/annual" component={AnnualStatsPage} />
      <Route path="/language" component={LanguagePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <AuthGate>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <OnboardingGuard />
              <Router />
              <BottomNavGuard />
            </WouterRouter>
            <Toaster />
          </AuthGate>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function BottomNavGuard() {
  const [location] = useLocation();
  if (location === "/onboarding") return null;
  return <BottomNav />;
}

export default App;
