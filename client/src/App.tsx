import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Students from "@/pages/students";
import Classes from "@/pages/classes";
import Kiosk from "@/pages/kiosk";
import Memberships from "@/pages/memberships";
import Billing from "@/pages/billing";
import Events from "@/pages/events";
import Programs from "@/pages/programs";
import Media from "@/pages/media";
import Announcements from "@/pages/announcements";
import Settings from "@/pages/settings";
import AISuggestions from "@/pages/ai-suggestions";
import StudentProgress from "@/pages/student-progress";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/students" component={Students} />
          <Route path="/student-progress" component={StudentProgress} />
          <Route path="/classes" component={Classes} />
          <Route path="/kiosk" component={Kiosk} />
          <Route path="/memberships" component={Memberships} />
          <Route path="/billing" component={Billing} />
          <Route path="/events" component={Events} />
          <Route path="/programs" component={Programs} />
          <Route path="/media" component={Media} />
          <Route path="/announcements" component={Announcements} />
          <Route path="/ai-suggestions" component={AISuggestions} />
          <Route path="/settings" component={Settings} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
