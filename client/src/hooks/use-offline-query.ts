import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useOffline } from "@/lib/offline-provider";
import { offlineStorage } from "@/lib/offline-storage";
import type { Gem, Rates, RegionPack } from "@shared/schema";

export function useOfflineGems(): UseQueryResult<Gem[], Error> & { isOfflineData: boolean } {
  const { isOnline, getOfflineGems, downloadedRegions } = useOffline();
  const [offlineGems, setOfflineGems] = useState<Gem[] | null>(null);
  const [isOfflineData, setIsOfflineData] = useState(false);

  const query = useQuery<Gem[]>({
    queryKey: ["/api/gems"],
    enabled: isOnline,
    retry: isOnline ? 3 : 0,
  });

  useEffect(() => {
    if (!isOnline || (query.isError && downloadedRegions.length > 0)) {
      getOfflineGems().then((gems) => {
        if (gems.length > 0) {
          setOfflineGems(gems);
          setIsOfflineData(true);
        }
      });
    } else if (isOnline && query.data) {
      setIsOfflineData(false);
    }
  }, [isOnline, query.isError, query.data, downloadedRegions, getOfflineGems]);

  if (isOfflineData && offlineGems) {
    return {
      ...query,
      data: offlineGems,
      isLoading: false,
      isError: false,
      isOfflineData: true,
    } as UseQueryResult<Gem[], Error> & { isOfflineData: boolean };
  }

  return { ...query, isOfflineData: false };
}

export function useOfflineRates(): UseQueryResult<Rates, Error> & { isOfflineData: boolean } {
  const { isOnline, getOfflineRates, downloadedRegions } = useOffline();
  const [offlineRates, setOfflineRates] = useState<Rates | null>(null);
  const [isOfflineData, setIsOfflineData] = useState(false);

  const query = useQuery<Rates>({
    queryKey: ["/api/rates"],
    enabled: isOnline,
    retry: isOnline ? 3 : 0,
  });

  useEffect(() => {
    if (!isOnline || (query.isError && downloadedRegions.length > 0)) {
      getOfflineRates().then((rates) => {
        if (rates) {
          setOfflineRates(rates);
          setIsOfflineData(true);
        }
      });
    } else if (isOnline && query.data) {
      setIsOfflineData(false);
    }
  }, [isOnline, query.isError, query.data, downloadedRegions, getOfflineRates]);

  if (isOfflineData && offlineRates) {
    return {
      ...query,
      data: offlineRates,
      isLoading: false,
      isError: false,
      isOfflineData: true,
    } as UseQueryResult<Rates, Error> & { isOfflineData: boolean };
  }

  return { ...query, isOfflineData: false };
}

export function useOfflineEmergency(): UseQueryResult<Record<string, any>, Error> & { isOfflineData: boolean } {
  const { isOnline, getOfflineEmergency, downloadedRegions } = useOffline();
  const [offlineEmergency, setOfflineEmergency] = useState<Record<string, any> | null>(null);
  const [isOfflineData, setIsOfflineData] = useState(false);

  const query = useQuery<Record<string, any>>({
    queryKey: ["/api/emergency"],
    enabled: isOnline,
    retry: isOnline ? 3 : 0,
  });

  useEffect(() => {
    if (!isOnline || (query.isError && downloadedRegions.length > 0)) {
      getOfflineEmergency().then((emergency) => {
        if (emergency) {
          setOfflineEmergency(emergency);
          setIsOfflineData(true);
        }
      });
    } else if (isOnline && query.data) {
      setIsOfflineData(false);
    }
  }, [isOnline, query.isError, query.data, downloadedRegions, getOfflineEmergency]);

  if (isOfflineData && offlineEmergency) {
    return {
      ...query,
      data: offlineEmergency,
      isLoading: false,
      isError: false,
      isOfflineData: true,
    } as UseQueryResult<Record<string, any>, Error> & { isOfflineData: boolean };
  }

  return { ...query, isOfflineData: false };
}

export function useOfflineGemById(gemId: string | undefined): { gem: Gem | null; isLoading: boolean; isOfflineData: boolean } {
  const { isOnline, downloadedRegions } = useOffline();
  const [offlineGem, setOfflineGem] = useState<Gem | null>(null);
  const [isOfflineData, setIsOfflineData] = useState(false);
  const [loadingOffline, setLoadingOffline] = useState(false);

  const { data: gems, isLoading: gemsLoading } = useQuery<Gem[]>({
    queryKey: ["/api/gems"],
    enabled: isOnline && !!gemId,
    retry: isOnline ? 3 : 0,
  });

  useEffect(() => {
    const findOfflineGem = async () => {
      if (!gemId) return;
      
      if (!isOnline || !gems) {
        setLoadingOffline(true);
        for (const region of downloadedRegions) {
          const pack = await offlineStorage.getRegionPack(region.regionName);
          if (pack?.gems) {
            const found = pack.gems.find((g: Gem) => g.id === gemId);
            if (found) {
              setOfflineGem(found);
              setIsOfflineData(true);
              setLoadingOffline(false);
              return;
            }
          }
        }
        setLoadingOffline(false);
      }
    };

    findOfflineGem();
  }, [gemId, isOnline, gems, downloadedRegions]);

  const onlineGem = gems?.find((g) => g.id === gemId) || null;

  if (isOnline && onlineGem) {
    return { gem: onlineGem, isLoading: gemsLoading, isOfflineData: false };
  }

  if (offlineGem) {
    return { gem: offlineGem, isLoading: false, isOfflineData: true };
  }

  return { gem: null, isLoading: gemsLoading || loadingOffline, isOfflineData: false };
}
