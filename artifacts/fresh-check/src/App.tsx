import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/layout/BottomNav";
import { useEffect } from "react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { AuthGate } from "@/components/AuthGate";

import { LoginPage } from "./pages/Login";
import { SignupPage } from "./pages/Signup";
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
import { PreviewInputPage } from "./pages/preview/PreviewInput";
import { PreviewLoadingPage } from "./pages/preview/PreviewLoading";
import { PreviewSuccessPage } from "./pages/preview/PreviewSuccess";
import { PreviewPartialPage } from "./pages/preview/PreviewPartial";
import { PreviewErrorPage } from "./pages/preview/PreviewError";
import { AutomationsListPage } from "./pages/automations/AutomationsList";
import { AutomationsNewPage } from "./pages/automations/AutomationsNew";
import { AutomationsDetailPage } from "./pages/automations/AutomationsDetail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

const PUBLIC_PATHS = ["/login", "/signup"];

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

function ProtectedRoutes() {
  return (
    <AuthGate>
      <OnboardingGuard />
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
        <Route path="/preview" component={PreviewInputPage} />
        <Route path="/preview/loading" component={PreviewLoadingPage} />
        <Route path="/preview/success" component={PreviewSuccessPage} />
        <Route path="/preview/partial" component={PreviewPartialPage} />
        <Route path="/preview/error-invalid" component={() => <PreviewErrorPage kind="invalid" />} />
        <Route path="/preview/error-metadata" component={() => <PreviewErrorPage kind="metadata" />} />
        <Route path="/preview/error-timeout" component={() => <PreviewErrorPage kind="timeout" />} />
        <Route path="/automations" component={AutomationsListPage} />
        <Route path="/automations/new" component={AutomationsNewPage} />
        <Route path="/automations/:id" component={({ params }) => <AutomationsDetailPage id={params.id} />} />
        <Route component={NotFound} />
      </Switch>
    </AuthGate>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
              <BottomNavGuard />
            </WouterRouter>
            <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function BottomNavGuard() {
  const [location] = useLocation();
  if (PUBLIC_PATHS.includes(location) || location === "/onboarding") return null;
  return <BottomNav />;
}

export default App;
