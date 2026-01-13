import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { offlineStorage, type DownloadedRegion } from "./offline-storage";
import type { RegionPack, Gem, Rates } from "@shared/schema";

interface OfflineContextType {
  isOnline: boolean;
  downloadedRegions: DownloadedRegion[];
  getOfflineGems: () => Promise<Gem[]>;
  getOfflineRates: () => Promise<Rates | null>;
  getOfflineEmergency: () => Promise<Record<string, any> | null>;
  getOfflinePhrases: () => Promise<Record<string, any[]> | null>;
  refreshDownloadedRegions: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextType | null>(null);

export function OfflineProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [downloadedRegions, setDownloadedRegions] = useState<DownloadedRegion[]>([]);

  useEffect(() => {
    refreshDownloadedRegions();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const refreshDownloadedRegions = useCallback(async () => {
    const regions = await offlineStorage.getDownloadedRegions();
    setDownloadedRegions(regions);
  }, []);

  const getAllPacks = async (): Promise<RegionPack[]> => {
    const packs: RegionPack[] = [];
    for (const region of downloadedRegions) {
      const pack = await offlineStorage.getRegionPack(region.regionName);
      if (pack) packs.push(pack);
    }
    return packs;
  };

  const getOfflineGems = useCallback(async (): Promise<Gem[]> => {
    const packs = await getAllPacks();
    const allGems: Gem[] = [];
    for (const pack of packs) {
      if (pack.gems) allGems.push(...pack.gems);
    }
    return allGems;
  }, [downloadedRegions]);

  const getOfflineRates = useCallback(async (): Promise<Rates | null> => {
    const packs = await getAllPacks();
    for (const pack of packs) {
      if (pack.rates) return pack.rates;
    }
    return null;
  }, [downloadedRegions]);

  const getOfflineEmergency = useCallback(async (): Promise<Record<string, any> | null> => {
    const packs = await getAllPacks();
    const merged: Record<string, any> = {};
    for (const pack of packs) {
      if (pack.emergency) {
        Object.assign(merged, pack.emergency);
      }
    }
    return Object.keys(merged).length > 0 ? merged : null;
  }, [downloadedRegions]);

  const getOfflinePhrases = useCallback(async (): Promise<Record<string, any[]> | null> => {
    const packs = await getAllPacks();
    const merged: Record<string, any[]> = {};
    for (const pack of packs) {
      if (pack.phrases) {
        for (const [lang, phrases] of Object.entries(pack.phrases)) {
          if (!merged[lang]) merged[lang] = [];
          merged[lang].push(...(phrases as any[]));
        }
      }
    }
    return Object.keys(merged).length > 0 ? merged : null;
  }, [downloadedRegions]);

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        downloadedRegions,
        getOfflineGems,
        getOfflineRates,
        getOfflineEmergency,
        getOfflinePhrases,
        refreshDownloadedRegions,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error("useOffline must be used within an OfflineProvider");
  }
  return context;
}
