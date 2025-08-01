import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing-modern";
import Practice from "@/pages/practice";
import Progress from "@/pages/progress";
import Questions from "@/pages/questions";
import AiTutor from "@/pages/ai-tutor";
import NMTPractice from "@/pages/nmt-practice";
import NMTResults from "@/pages/nmt-results";
import SATPractice from "@/pages/sat-practice";
import SATResults from "@/pages/sat-results";
import MaturaPractice from "@/pages/matura-practice";
import MaturaResults from "@/pages/matura-results";
import CanadaPractice from "@/pages/canada-practice";
import CanadaResults from "@/pages/canada-results";
import Results from "@/pages/results";
import CountrySelection from "@/pages/country-selection";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public pages - accessible without authentication */}
      <Route path="/select-country" component={CountrySelection} />
      <Route path="/questions" component={Questions} />
      <Route path="/progress" component={Progress} />
      <Route path="/ai-tutor" component={AiTutor} />
      <Route path="/nmt-practice" component={NMTPractice} />
      <Route path="/nmt-results" component={NMTResults} />
      <Route path="/sat-practice" component={SATPractice} />
      <Route path="/sat-results" component={SATResults} />
      <Route path="/matura-practice" component={MaturaPractice} />
      <Route path="/matura-results" component={MaturaResults} />
      <Route path="/canada-practice" component={CanadaPractice} />
      <Route path="/canada-results" component={CanadaResults} />
      <Route path="/results" component={Results} />
      
      {/* Home page - shows Landing for non-auth, Home for auth */}
      <Route path="/">
        {isAuthenticated ? <Home /> : <Landing />}
      </Route>
      
      {/* Legacy protected routes if needed */}
      {isAuthenticated && (
        <Route path="/practice" component={Practice} />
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
