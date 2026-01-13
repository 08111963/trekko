import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, MapPin, Phone, Languages, Coins, Check, Loader2, Trash2, WifiOff, HardDrive, RefreshCw } from "lucide-react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { offlineStorage, type DownloadedRegion } from "@/lib/offline-storage";
import type { Region, RegionPack, Rates } from "@shared/schema";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function Offline() {
  const [downloadingRegion, setDownloadingRegion] = useState<string | null>(null);
  const [deletingRegion, setDeletingRegion] = useState<string | null>(null);
  const [downloadedRegions, setDownloadedRegions] = useState<DownloadedRegion[]>([]);
  const [totalSize, setTotalSize] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();

  const { data: regions, isLoading: regionsLoading } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  const { data: rates } = useQuery<Rates>({
    queryKey: ["/api/rates"],
  });

  const { data: emergency } = useQuery<Record<string, { police?: string; medical?: string; fire?: string; embassy?: string; notes?: string }>>({
    queryKey: ["/api/emergency"],
  });

  useEffect(() => {
    loadDownloadedRegions();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const loadDownloadedRegions = async () => {
    const regions = await offlineStorage.getDownloadedRegions();
    setDownloadedRegions(regions);
    const size = await offlineStorage.getTotalSize();
    setTotalSize(size);
  };

  const isRegionDownloaded = (regionName: string): boolean => {
    return downloadedRegions.some((r) => r.regionName === regionName);
  };

  const getRegionMetadata = (regionName: string): DownloadedRegion | undefined => {
    return downloadedRegions.find((r) => r.regionName === regionName);
  };

  const handleDownload = async (regionName: string) => {
    setDownloadingRegion(regionName);
    
    try {
      const response = await fetch(`/api/region_pack?region=${encodeURIComponent(regionName)}&langs=en,it,es`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const pack: RegionPack = await response.json();
      
      await offlineStorage.saveRegionPack(regionName, pack);
      await loadDownloadedRegions();
      
      toast({
        title: "Pack saved for offline use!",
        description: `${regionName} is now available offline.`,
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

  const handleDelete = async (regionName: string) => {
    setDeletingRegion(regionName);
    
    try {
      await offlineStorage.deleteRegionPack(regionName);
      await loadDownloadedRegions();
      
      toast({
        title: "Pack removed",
        description: `${regionName} has been removed from offline storage.`,
      });
    } catch (error) {
      toast({
        title: "Failed to remove pack",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingRegion(null);
    }
  };

  const emergencyCountries = emergency ? Object.keys(emergency) : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Offline Kit</h1>
              <p className="text-muted-foreground">
                Download region packs for offline access - works in airplane mode
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={isOnline ? "secondary" : "destructive"} className="gap-1">
                {isOnline ? (
                  <>
                    <RefreshCw className="h-3 w-3" />
                    Online
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" />
                    Offline
                  </>
                )}
              </Badge>
              {totalSize > 0 && (
                <Badge variant="outline" className="gap-1">
                  <HardDrive className="h-3 w-3" />
                  {formatBytes(totalSize)} saved
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-6 py-8">
        {downloadedRegions.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Check className="h-5 w-5 text-green-500" />
              Downloaded Regions ({downloadedRegions.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {downloadedRegions.map((region) => (
                <Card key={region.regionName} className="border-green-500/30 bg-green-500/5" data-testid={`card-downloaded-${region.regionName}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold">{region.regionName}</h3>
                        <p className="text-xs text-muted-foreground">
                          {region.gemCount} gems, {region.phraseCount} phrases
                        </p>
                      </div>
                      <Badge variant="secondary" className="gap-1 text-green-600 dark:text-green-400">
                        <WifiOff className="h-3 w-3" />
                        Offline
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground">
                        {formatBytes(region.sizeBytes)} · {new Date(region.downloadedAt).toLocaleDateString()}
                      </span>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            disabled={deletingRegion === region.regionName}
                            data-testid={`button-delete-${region.regionName}`}
                          >
                            {deletingRegion === region.regionName ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete offline pack?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will remove {region.regionName} from your offline storage. You can download it again anytime.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(region.regionName)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Available Region Packs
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
                  {regions.map((region) => {
                    const downloaded = isRegionDownloaded(region.name);
                    const metadata = getRegionMetadata(region.name);
                    
                    return (
                      <Card key={region.name} data-testid={`card-region-pack-${region.name}`}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{region.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {region.count} {region.count === 1 ? "gem" : "gems"} included
                              </p>
                            </div>
                            {downloaded && (
                              <Badge variant="secondary" className="gap-1 text-green-600 dark:text-green-400">
                                <Check className="h-3 w-3" />
                                Saved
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

                          {downloaded ? (
                            <div className="flex gap-2">
                              <Button
                                className="flex-1 gap-2"
                                variant="outline"
                                onClick={() => handleDownload(region.name)}
                                disabled={downloadingRegion === region.name}
                                data-testid={`button-update-${region.name}`}
                              >
                                {downloadingRegion === region.name ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Updating...
                                  </>
                                ) : (
                                  <>
                                    <RefreshCw className="h-4 w-4" />
                                    Update
                                  </>
                                )}
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="icon" data-testid={`button-remove-${region.name}`}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete offline pack?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will remove {region.name} from your offline storage.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(region.name)}>
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          ) : (
                            <Button
                              className="w-full gap-2"
                              onClick={() => handleDownload(region.name)}
                              disabled={downloadingRegion === region.name || !isOnline}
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
                                  Download for Offline
                                </>
                              )}
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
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
                {emergencyCountries.length > 0 && emergency ? (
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
