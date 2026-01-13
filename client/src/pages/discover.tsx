import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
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
import { HiddenScore } from "@/components/hidden-score";
import type { Gem, Region } from "@shared/schema";

const GEM_TYPES = ["Beach", "Nature", "Cultural", "Adventure", "Urban"];

export default function Discover() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialRegion = params.get("region") || "";

  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(initialRegion);
  const [selectedType, setSelectedType] = useState("");
  const [hiddenScoreRange, setHiddenScoreRange] = useState<[number, number]>([1, 5]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data: gems, isLoading: gemsLoading } = useQuery<Gem[]>({
    queryKey: ["/api/gems"],
  });

  const { data: regions } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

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

      return matchesSearch && matchesRegion && matchesType && matchesScore;
    });
  }, [gems, search, selectedRegion, selectedType, hiddenScoreRange]);

  const hasActiveFilters = (selectedRegion && selectedRegion !== "all") || (selectedType && selectedType !== "all") || hiddenScoreRange[0] > 1 || hiddenScoreRange[1] < 5;

  const clearFilters = () => {
    setSearch("");
    setSelectedRegion("");
    setSelectedType("");
    setHiddenScoreRange([1, 5]);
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
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Discover Hidden Gems</h1>
          <p className="text-muted-foreground">
            Explore extraordinary destinations waiting to be discovered
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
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
                        {[selectedRegion, selectedType, hiddenScoreRange[0] > 1 || hiddenScoreRange[1] < 5].filter(Boolean).length}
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
                {selectedRegion && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedRegion}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setSelectedRegion("")}
                    />
                  </Badge>
                )}
                {selectedType && (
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
              </div>
            )}

            <div className="text-sm text-muted-foreground mb-4">
              {filteredGems.length} {filteredGems.length === 1 ? "gem" : "gems"} found
            </div>

            {gemsLoading ? (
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
            ) : filteredGems.length === 0 ? (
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
                  <GemCard key={gem.id} gem={gem} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
