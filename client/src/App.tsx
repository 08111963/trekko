import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { OfflineProvider } from "@/lib/offline-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Home from "@/pages/home";
import Discover from "@/pages/discover";
import Quests from "@/pages/quests";
import Offline from "@/pages/offline";
import Guide from "@/pages/guide";
import GemDetail from "@/pages/gem-detail";
import QuestDetail from "@/pages/quest-detail";
import AddGem from "@/pages/add-gem";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/discover" component={Discover} />
      <Route path="/quests" component={Quests} />
      <Route path="/offline" component={Offline} />
      <Route path="/guide" component={Guide} />
      <Route path="/gem/:id" component={GemDetail} />
      <Route path="/quest/:id" component={QuestDetail} />
      <Route path="/add-gem" component={AddGem} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="viaggi-theme">
        <OfflineProvider>
          <TooltipProvider>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Router />
              </main>
              <Footer />
            </div>
            <Toaster />
          </TooltipProvider>
        </OfflineProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
