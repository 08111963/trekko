import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Compass, Users, Download, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { GemCard } from "@/components/gem-card";
import { useOfflineGems } from "@/hooks/use-offline-query";
import { useOffline } from "@/lib/offline-provider";
import heroImage from "@assets/generated_images/dramatic_hidden_gem_coast.png";
import type { Region } from "@shared/schema";

export default function Home() {
  const { data: gems, isLoading: gemsLoading } = useOfflineGems();
  const { isOnline } = useOffline();

  const { data: regions, isLoading: regionsLoading } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
    enabled: isOnline,
  });

  const featuredGems = gems?.slice(0, 3) || [];
  const topRegions = regions?.slice(0, 6) || [];

  return (
    <div className="flex flex-col">
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Hidden gem destination"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/80" />
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <div className="mb-6 flex items-center justify-center gap-2">
            <Sparkles className="h-5 w-5 text-secondary" />
            <span className="text-secondary font-medium">Discover the Unexplored</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Find Your Next
            <span className="block text-secondary">Hidden Gem</span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto font-serif italic">
            Extraordinary destinations waiting to be discovered. 
            Travel beyond the ordinary, explore the undiscovered.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/discover">
              <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-explore-gems">
                <Compass className="h-5 w-5" />
                Explore Gems
              </Button>
            </Link>
            <Link href="/quests">
              <Button 
                size="lg" 
                variant="outline" 
                className="gap-2 w-full sm:w-auto bg-white/10 backdrop-blur-md border-white/30 text-white hover:bg-white/20"
                data-testid="button-find-companions"
              >
                <Users className="h-5 w-5" />
                Find Companions
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/50 flex items-start justify-center p-2">
            <div className="w-1 h-2 rounded-full bg-white/70" />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Your journey to discovering hidden gems starts here
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Compass,
                title: "Discover Gems",
                description: "Browse curated hidden destinations worldwide, filtered by region, type, and how secret they are.",
              },
              {
                icon: Users,
                title: "Find Travel Buddies",
                description: "Connect with like-minded travelers through our Quest Board. Share interests, split costs, make memories.",
              },
              {
                icon: Download,
                title: "Go Offline",
                description: "Download region packs with maps, phrases, emergency contacts, and currency rates for offline access.",
              },
            ].map((step, index) => (
              <Card key={index} className="text-center p-6">
                <CardContent className="pt-4">
                  <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <step.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-card/50">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Featured Gems</h2>
              <p className="text-muted-foreground">Recently discovered hidden destinations</p>
            </div>
            <Link href="/discover">
              <Button variant="ghost" className="gap-2" data-testid="link-view-all-gems">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gemsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[4/3]" />
                  <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))
            ) : (
              featuredGems.map((gem) => <GemCard key={gem.id} gem={gem} />)
            )}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Explore by Region</h2>
              <p className="text-muted-foreground">Browse destinations by their region</p>
            </div>
            <Link href="/discover">
              <Button variant="ghost" className="gap-2" data-testid="link-view-all-regions">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {regionsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-md" />
              ))
            ) : (
              topRegions.map((region) => (
                <Link key={region.name} href={`/discover?region=${encodeURIComponent(region.name)}`}>
                  <Card 
                    className="hover-elevate active-elevate-2 cursor-pointer"
                    data-testid={`card-region-${region.name}`}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{region.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {region.count} {region.count === 1 ? "gem" : "gems"}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-4xl px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready for Adventure?</h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
            Download offline region packs with everything you need: maps, local phrases, 
            emergency contacts, and currency conversion.
          </p>
          <Link href="/offline">
            <Button 
              size="lg" 
              variant="secondary" 
              className="gap-2"
              data-testid="button-get-offline-kit"
            >
              <Download className="h-5 w-5" />
              Get Offline Kit
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
