import localforage from "localforage";
import type { RegionPack } from "@shared/schema";

const PACKS_STORE = localforage.createInstance({
  name: "viaggi",
  storeName: "region_packs",
});

const META_STORE = localforage.createInstance({
  name: "viaggi",
  storeName: "metadata",
});

export interface DownloadedRegion {
  regionName: string;
  downloadedAt: string;
  sizeBytes: number;
  gemCount: number;
  phraseCount: number;
}

export const offlineStorage = {
  async saveRegionPack(regionName: string, pack: RegionPack): Promise<void> {
    await PACKS_STORE.setItem(regionName, pack);
    
    const metadata: DownloadedRegion = {
      regionName,
      downloadedAt: new Date().toISOString(),
      sizeBytes: new Blob([JSON.stringify(pack)]).size,
      gemCount: pack.gems?.length || 0,
      phraseCount: Object.keys(pack.phrases || {}).reduce((acc, lang) => 
        acc + (pack.phrases?.[lang]?.length || 0), 0
      ),
    };
    
    const existing = await META_STORE.getItem<DownloadedRegion[]>("downloaded") || [];
    const filtered = existing.filter(r => r.regionName !== regionName);
    await META_STORE.setItem("downloaded", [...filtered, metadata]);
  },

  async getRegionPack(regionName: string): Promise<RegionPack | null> {
    return PACKS_STORE.getItem<RegionPack>(regionName);
  },

  async getDownloadedRegions(): Promise<DownloadedRegion[]> {
    const result = await META_STORE.getItem<DownloadedRegion[]>("downloaded");
    return result || [];
  },

  async isRegionDownloaded(regionName: string): Promise<boolean> {
    const pack = await PACKS_STORE.getItem(regionName);
    return pack !== null;
  },

  async deleteRegionPack(regionName: string): Promise<void> {
    await PACKS_STORE.removeItem(regionName);
    
    const existing = await META_STORE.getItem<DownloadedRegion[]>("downloaded") || [];
    const filtered = existing.filter(r => r.regionName !== regionName);
    await META_STORE.setItem("downloaded", filtered);
  },

  async clearAllPacks(): Promise<void> {
    await PACKS_STORE.clear();
    await META_STORE.setItem("downloaded", []);
  },

  async getTotalSize(): Promise<number> {
    const regions = await this.getDownloadedRegions();
    return regions.reduce((acc, r) => acc + r.sizeBytes, 0);
  },
};
