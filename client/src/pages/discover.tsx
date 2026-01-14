import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { Search, Filter, X, SlidersHorizontal, List, Map, Navigation, Loader2, WifiOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { GemCard } from "@/components/gem-card";
import { GemMap } from "@/components/gem-map";
import { HiddenScore } from "@/components/hidden-score";
import { useOfflineGems } from "@/hooks/use-offline-query";
import { useOffline } from "@/lib/offline-provider";
import type { Region } from "@shared/schema";

const GEM_TYPES = ["Beach", "Nature", "Cultural", "Adventure", "Urban"];
const DISTANCE_OPTIONS = [25, 50, 100, 250, 500];

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function Discover() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialRegion = params.get("region") || "";

  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(initialRegion);
  const [selectedType, setSelectedType] = useState("");
  const [hiddenScoreRange, setHiddenScoreRange] = useState<[number, number]>([1, 5]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [nearbyMode, setNearbyMode] = useState(false);
  const [nearbyRadius, setNearbyRadius] = useState(100);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const { data: gems, isLoading: gemsLoading, isOfflineData } = useOfflineGems();
  const { isOnline, downloadedRegions } = useOffline();
  
  const savedRegions = useMemo(() => 
    new Set(downloadedRegions.map(r => r.regionName)), 
    [downloadedRegions]
  );

  const { data: regions } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
    enabled: isOnline,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setLocationLoading(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationLoading(false);
        setNearbyMode(true);
        setViewMode("map");
      },
      (error) => {
        setLocationLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location access denied. Please enable location in your browser settings.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location information unavailable.");
            break;
          case error.TIMEOUT:
            setLocationError("Location request timed out.");
            break;
          default:
            setLocationError("An unknown error occurred.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  const disableNearbyMode = useCallback(() => {
    setNearbyMode(false);
    setUserLocation(null);
  }, []);

  const filteredGems = useMemo(() => {
    if (!gems) return [];
    
    return gems.filter((gem) => {
      const matchesSearch = !search || 
        gem.name.toLowerCase().includes(search.toLowerCase()) ||
        gem.country.toLowerCase().includes(search.toLowerCase()) ||
        gem.description?.toLowerCase().includes(search.toLowerCase());
      
      const matchesRegion = !selectedRegion || selectedRegion === "all" || gem.region === selectedRegion;
      const matchesType = !selectedType || selectedType === "all" || gem.type === selectedType;
      const matchesScore = gem.hiddenScore >= hiddenScoreRange[0] && 
        gem.hiddenScore <= hiddenScoreRange[1];

      let matchesNearby = true;
      if (nearbyMode && userLocation) {
        const distance = calculateDistance(userLocation.lat, userLocation.lng, gem.lat, gem.lng);
        matchesNearby = distance <= nearbyRadius;
      }

      return matchesSearch && matchesRegion && matchesType && matchesScore && matchesNearby;
    });
  }, [gems, search, selectedRegion, selectedType, hiddenScoreRange, nearbyMode, userLocation, nearbyRadius]);

  const hasActiveFilters = (selectedRegion && selectedRegion !== "all") || (selectedType && selectedType !== "all") || hiddenScoreRange[0] > 1 || hiddenScoreRange[1] < 5 || nearbyMode;

  const clearFilters = () => {
    setSearch("");
    setSelectedRegion("");
    setSelectedType("");
    setHiddenScoreRange([1, 5]);
    disableNearbyMode();
  };

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-2 block">Region</label>
        <Select value={selectedRegion} onValueChange={setSelectedRegion}>
          <SelectTrigger data-testid="select-region">
            <SelectValue placeholder="All regions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All regions</SelectItem>
            {regions?.map((region) => (
              <SelectItem key={region.name} value={region.name}>
                {region.name} ({region.count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Type</label>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger data-testid="select-type">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {GEM_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium">Hidden Score</label>
          <span className="text-sm text-muted-foreground">
            {hiddenScoreRange[0]} - {hiddenScoreRange[1]}
          </span>
        </div>
        <Slider
          value={hiddenScoreRange}
          onValueChange={(value) => setHiddenScoreRange(value as [number, number])}
          min={1}
          max={5}
          step={1}
          data-testid="slider-hidden-score"
        />
        <div className="flex justify-between mt-2">
          <HiddenScore score={hiddenScoreRange[0]} size="sm" />
          <HiddenScore score={hiddenScoreRange[1]} size="sm" />
        </div>
      </div>

      <div className="border-t pt-6">
        <label className="text-sm font-medium mb-3 block">Near Me</label>
        {nearbyMode ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <Navigation className="h-4 w-4" />
              <span>Location enabled</span>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-2 block">Distance: {nearbyRadius} km</label>
              <Select value={String(nearbyRadius)} onValueChange={(v) => setNearbyRadius(Number(v))}>
                <SelectTrigger data-testid="select-distance">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DISTANCE_OPTIONS.map((d) => (
                    <SelectItem key={d} value={String(d)}>{d} km</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={disableNearbyMode} className="w-full">
              Disable Near Me
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={requestLocation}
            disabled={locationLoading}
            className="w-full gap-2"
            data-testid="button-nearby"
          >
            {locationLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            {locationLoading ? "Finding location..." : "Find gems near me"}
          </Button>
        )}
        {locationError && (
          <p className="text-xs text-destructive mt-2">{locationError}</p>
        )}
      </div>

      {hasActiveFilters && (
        <Button 
          variant="outline" 
          onClick={clearFilters} 
          className="w-full gap-2"
          data-testid="button-clear-filters"
        >
          <X className="h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Discover Hidden Gems</h1>
              <p className="text-muted-foreground">
                Explore extraordinary destinations waiting to be discovered
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isOfflineData && (
                <Badge variant="secondary" className="gap-1 text-amber-600 dark:text-amber-400">
                  <WifiOff className="h-3 w-3" />
                  Offline Data
                </Badge>
              )}
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="gap-2"
                data-testid="button-view-list"
              >
                <List className="h-4 w-4" />
                List
              </Button>
              <Button
                variant={viewMode === "map" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("map")}
                className="gap-2"
                data-testid="button-view-map"
              >
                <Map className="h-4 w-4" />
                Map
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
        {!isOnline && downloadedRegions.length > 0 && (
          <Card className="mb-6 border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
            <CardContent className="p-4 flex items-start gap-3">
              <WifiOff className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-200">You're offline</p>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Gems with the <span className="font-medium">"Saved"</span> badge are guaranteed to work offline. 
                  Other gems may show from browser cache but are not guaranteed.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
        
        {!isOnline && downloadedRegions.length === 0 && (
          <Card className="mb-6 border-destructive/50 bg-destructive/10">
            <CardContent className="p-4 flex items-start gap-3">
              <WifiOff className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive">You're offline with no saved data</p>
                <p className="text-sm text-muted-foreground">
                  Go to Offline Kit when online to download regions for reliable offline access.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="h-5 w-5" />
                  <h2 className="font-semibold">Filters</h2>
                </div>
                <FilterContent />
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search gems by name, country..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-gems"
                />
              </div>
              
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden gap-2" data-testid="button-mobile-filters">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-1 px-1.5">
                        {[selectedRegion && selectedRegion !== "all", selectedType && selectedType !== "all", hiddenScoreRange[0] > 1 || hiddenScoreRange[1] < 5, nearbyMode].filter(Boolean).length}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedRegion && selectedRegion !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedRegion}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setSelectedRegion("")}
                    />
                  </Badge>
                )}
                {selectedType && selectedType !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedType}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setSelectedType("")}
                    />
                  </Badge>
                )}
                {(hiddenScoreRange[0] > 1 || hiddenScoreRange[1] < 5) && (
                  <Badge variant="secondary" className="gap-1">
                    Score: {hiddenScoreRange[0]}-{hiddenScoreRange[1]}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setHiddenScoreRange([1, 5])}
                    />
                  </Badge>
                )}
                {nearbyMode && (
                  <Badge variant="secondary" className="gap-1">
                    Within {nearbyRadius} km
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={disableNearbyMode}
                    />
                  </Badge>
                )}
              </div>
            )}

            <div className="text-sm text-muted-foreground mb-4">
              {filteredGems.length} {filteredGems.length === 1 ? "gem" : "gems"} found
            </div>

            {gemsLoading ? (
              viewMode === "list" ? (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-[4/3]" />
                      <CardContent className="p-4 space-y-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Skeleton className="w-full h-[600px] rounded-lg" />
              )
            ) : viewMode === "list" ? (
              filteredGems.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No gems found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your filters or search terms
                  </p>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </Card>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredGems.map((gem) => (
                    <GemCard 
                      key={gem.id} 
                      gem={gem} 
                      isSavedOffline={savedRegions.has(gem.region)}
                    />
                  ))}
                </div>
              )
            ) : (
              <GemMap 
                gems={filteredGems} 
                userLocation={userLocation}
                nearbyRadius={nearbyMode ? nearbyRadius : undefined}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
