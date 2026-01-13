import type { 
  Gem, InsertGem, 
  Quest, InsertQuest, 
  Message, InsertMessage, 
  Photo, InsertPhoto,
  Rates,
  Region,
  EmergencyContact
} from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

export interface IStorage {
  // Gems
  getGems(): Promise<Gem[]>;
  getGemById(id: string): Promise<Gem | undefined>;
  getGemsByRegion(region: string): Promise<Gem[]>;
  createGem(gem: InsertGem): Promise<Gem>;
  
  // Regions
  getRegions(): Promise<Region[]>;
  
  // Photos
  getPhotosByGemId(gemId: string): Promise<Photo[]>;
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  
  // Quests
  getQuests(): Promise<Quest[]>;
  getQuestById(id: string): Promise<Quest | undefined>;
  getQuestsByRegion(region: string): Promise<Quest[]>;
  createQuest(quest: InsertQuest): Promise<Quest>;
  
  // Messages
  getMessagesByQuestId(questId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Rates
  getRates(): Promise<Rates>;
  updateRates(rates: Rates): Promise<Rates>;
  
  // Emergency
  getEmergency(): Promise<Record<string, EmergencyContact | null>>;
  getEmergencyByCountry(country: string): Promise<EmergencyContact | null>;
}

export class MemStorage implements IStorage {
  private gems: Map<string, Gem>;
  private photos: Map<string, Photo>;
  private quests: Map<string, Quest>;
  private messages: Map<string, Message>;
  private rates: Rates;
  private emergency: Record<string, EmergencyContact | null>;
  private seeded: boolean = false;

  constructor() {
    this.gems = new Map();
    this.photos = new Map();
    this.quests = new Map();
    this.messages = new Map();
    this.rates = {
      base: "EUR",
      updatedAt: null,
      map: { EUR: 1, USD: 1.08, GBP: 0.86 }
    };
    this.emergency = {};
    this.loadSeedData();
  }

  private loadSeedData() {
    if (this.seeded) return;
    
    try {
      const seedPath = path.join(process.cwd(), "data", "seed.json");
      if (fs.existsSync(seedPath)) {
        const seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));
        
        if (seed.gems) {
          for (const gem of seed.gems) {
            this.gems.set(gem.id, gem);
          }
        }
        
        if (seed.quests) {
          for (const quest of seed.quests) {
            this.quests.set(quest.id, quest);
          }
        }
        
        if (seed.messages) {
          for (const msg of seed.messages) {
            this.messages.set(msg.id, msg);
          }
        }
        
        if (seed.photos) {
          for (const photo of seed.photos) {
            this.photos.set(photo.id, photo);
          }
        }
        
        if (seed.rates) {
          this.rates = seed.rates;
        }
        
        if (seed.emergency) {
          this.emergency = seed.emergency;
        }
        
        this.seeded = true;
      }
    } catch (error) {
      console.error("Failed to load seed data:", error);
    }
  }

  // Gems
  async getGems(): Promise<Gem[]> {
    return Array.from(this.gems.values());
  }

  async getGemById(id: string): Promise<Gem | undefined> {
    return this.gems.get(id);
  }

  async getGemsByRegion(region: string): Promise<Gem[]> {
    return Array.from(this.gems.values()).filter(g => g.region === region);
  }

  async createGem(insertGem: InsertGem): Promise<Gem> {
    const id = `gem_${randomUUID().slice(0, 10)}`;
    const gem: Gem = { 
      ...insertGem, 
      id,
      visitorsYear: 0,
      transport: insertGem.transport || { from: "", costLocal: "", departures: [], notes: "" }
    };
    this.gems.set(id, gem);
    return gem;
  }

  // Regions
  async getRegions(): Promise<Region[]> {
    const regions: Record<string, number> = {};
    for (const gem of this.gems.values()) {
      regions[gem.region] = (regions[gem.region] || 0) + 1;
    }
    return Object.entries(regions)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // Photos
  async getPhotosByGemId(gemId: string): Promise<Photo[]> {
    return Array.from(this.photos.values()).filter(p => p.gemId === gemId);
  }

  async createPhoto(insertPhoto: InsertPhoto): Promise<Photo> {
    const id = `ph_${randomUUID().slice(0, 10)}`;
    const photo: Photo = {
      ...insertPhoto,
      id,
      createdAt: new Date().toISOString()
    };
    this.photos.set(id, photo);
    return photo;
  }

  // Quests
  async getQuests(): Promise<Quest[]> {
    return Array.from(this.quests.values())
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }

  async getQuestById(id: string): Promise<Quest | undefined> {
    return this.quests.get(id);
  }

  async getQuestsByRegion(region: string): Promise<Quest[]> {
    return Array.from(this.quests.values())
      .filter(q => q.region === region)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }

  async createQuest(insertQuest: InsertQuest): Promise<Quest> {
    const id = `quest_${randomUUID().slice(0, 10)}`;
    const quest: Quest = {
      ...insertQuest,
      id,
      createdAt: new Date().toISOString()
    };
    this.quests.set(id, quest);
    return quest;
  }

  // Messages
  async getMessagesByQuestId(questId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.questId === questId)
      .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = `msg_${randomUUID().slice(0, 10)}`;
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date().toISOString()
    };
    this.messages.set(id, message);
    return message;
  }

  // Rates
  async getRates(): Promise<Rates> {
    return this.rates;
  }

  async updateRates(rates: Rates): Promise<Rates> {
    this.rates = { ...rates, updatedAt: new Date().toISOString() };
    return this.rates;
  }

  // Emergency
  async getEmergency(): Promise<Record<string, EmergencyContact | null>> {
    return this.emergency;
  }

  async getEmergencyByCountry(country: string): Promise<EmergencyContact | null> {
    return this.emergency[country] || null;
  }
}

export const storage = new MemStorage();
