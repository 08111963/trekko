import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, MapPin, Phone, Languages, Coins, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import type { Region, RegionPack, Rates } from "@shared/schema";

export default function Offline() {
  const [downloadingRegion, setDownloadingRegion] = useState<string | null>(null);
  const [downloadedRegions, setDownloadedRegions] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: regions, isLoading: regionsLoading } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  const { data: rates } = useQuery<Rates>({
    queryKey: ["/api/rates"],
  });

  const { data: emergency } = useQuery<Record<string, any>>({
    queryKey: ["/api/emergency"],
  });

  const handleDownload = async (regionName: string) => {
    setDownloadingRegion(regionName);
    
    try {
      const response = await fetch(`/api/region_pack?region=${encodeURIComponent(regionName)}&langs=en,it,es`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const pack: RegionPack = await response.json();
      
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `viaggi-${regionName.toLowerCase().replace(/\s+/g, "-")}-pack.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setDownloadedRegions((prev) => new Set([...prev, regionName]));
      toast({
        title: "Pack downloaded!",
        description: `${regionName} offline pack is ready.`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setDownloadingRegion(null);
    }
  };

  const emergencyCountries = emergency ? Object.keys(emergency) : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Offline Kit</h1>
          <p className="text-muted-foreground">
            Download region packs for offline access - includes gems, phrases, emergency contacts, and more
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Region Packs
              </h2>
              
              {regionsLoading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6 space-y-4">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-10 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : regions && regions.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {regions.map((region) => (
                    <Card key={region.name} data-testid={`card-region-pack-${region.name}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg">{region.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {region.count} {region.count === 1 ? "gem" : "gems"} included
                            </p>
                          </div>
                          {downloadedRegions.has(region.name) && (
                            <Badge variant="secondary" className="gap-1">
                              <Check className="h-3 w-3" />
                              Downloaded
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          <Badge variant="outline" className="gap-1">
                            <MapPin className="h-3 w-3" />
                            Gems
                          </Badge>
                          <Badge variant="outline" className="gap-1">
                            <Languages className="h-3 w-3" />
                            Phrases
                          </Badge>
                          <Badge variant="outline" className="gap-1">
                            <Phone className="h-3 w-3" />
                            Emergency
                          </Badge>
                          <Badge variant="outline" className="gap-1">
                            <Coins className="h-3 w-3" />
                            Rates
                          </Badge>
                        </div>

                        <Button
                          className="w-full gap-2"
                          onClick={() => handleDownload(region.name)}
                          disabled={downloadingRegion === region.name}
                          data-testid={`button-download-${region.name}`}
                        >
                          {downloadingRegion === region.name ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4" />
                              Download Pack
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">No regions available yet.</p>
                </Card>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Coins className="h-5 w-5 text-primary" />
                  Currency Rates
                </CardTitle>
              </CardHeader>
              <CardContent>
                {rates ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground mb-3">
                      Base: {rates.base}
                    </p>
                    <div className="space-y-2">
                      {Object.entries(rates.map).map(([currency, rate]) => (
                        <div key={currency} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                          <span className="font-medium">{currency}</span>
                          <span className="text-muted-foreground">{rate.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    {rates.updatedAt && (
                      <p className="text-xs text-muted-foreground mt-4">
                        Updated: {new Date(rates.updatedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <Skeleton className="h-40" />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Phone className="h-5 w-5 text-destructive" />
                  Emergency Contacts
                </CardTitle>
              </CardHeader>
              <CardContent>
                {emergencyCountries.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full">
                    {emergencyCountries.map((country) => (
                      <AccordionItem key={country} value={country}>
                        <AccordionTrigger className="text-sm font-medium" data-testid={`accordion-${country}`}>
                          {country}
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 text-sm">
                            {emergency[country]?.police && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Police</span>
                                <span className="font-mono">{emergency[country].police}</span>
                              </div>
                            )}
                            {emergency[country]?.medical && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Medical</span>
                                <span className="font-mono">{emergency[country].medical}</span>
                              </div>
                            )}
                            {emergency[country]?.fire && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Fire</span>
                                <span className="font-mono">{emergency[country].fire}</span>
                              </div>
                            )}
                            {emergency[country]?.embassy && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Embassy</span>
                                <span className="font-mono text-xs">{emergency[country].embassy}</span>
                              </div>
                            )}
                            {emergency[country]?.notes && (
                              <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">
                                {emergency[country].notes}
                              </p>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <Skeleton className="h-40" />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
