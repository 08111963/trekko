import { 
  gems, photos, quests, messages, rates, emergency,
  type Gem, type InsertGem, 
  type Quest, type InsertQuest, 
  type Message, type InsertMessage, 
  type Photo, type InsertPhoto,
  type Rates,
  type EmergencyContact
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, sql, count } from "drizzle-orm";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

export interface Region {
  name: string;
  count: number;
}

export interface IStorage {
  getGems(): Promise<Gem[]>;
  getGemById(id: string): Promise<Gem | undefined>;
  getGemsByRegion(region: string): Promise<Gem[]>;
  createGem(gem: InsertGem): Promise<Gem>;
  
  getRegions(): Promise<Region[]>;
  
  getPhotosByGemId(gemId: string): Promise<Photo[]>;
  createPhoto(photo: InsertPhoto): Promise<Photo>;
  
  getQuests(): Promise<Quest[]>;
  getQuestById(id: string): Promise<Quest | undefined>;
  getQuestsByRegion(region: string): Promise<Quest[]>;
  createQuest(quest: InsertQuest): Promise<Quest>;
  
  getMessagesByQuestId(questId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  getRates(): Promise<Rates>;
  updateRates(rates: Rates): Promise<Rates>;
  
  getEmergency(): Promise<Record<string, EmergencyContact | null>>;
  getEmergencyByCountry(country: string): Promise<EmergencyContact | null>;
  
  seedFromFile(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  private seeded = false;

  async seedFromFile(): Promise<void> {
    if (this.seeded) return;
    
    const existingGems = await db.select({ count: count() }).from(gems);
    if (existingGems[0]?.count > 0) {
      this.seeded = true;
      return;
    }
    
    try {
      const seedPath = path.join(process.cwd(), "data", "seed.json");
      if (!fs.existsSync(seedPath)) {
        console.log("No seed.json found, skipping seed");
        return;
      }
      
      const seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));
      
      if (seed.gems?.length) {
        for (const gem of seed.gems) {
          await db.insert(gems).values({
            id: gem.id,
            name: gem.name,
            country: gem.country,
            region: gem.region,
            type: gem.type,
            lat: gem.lat,
            lng: gem.lng,
            image: gem.image || null,
            hiddenScore: gem.hiddenScore,
            visitorsYear: gem.visitorsYear || 0,
            bestSeason: gem.bestSeason || null,
            difficulty: gem.difficulty || null,
            budget: gem.budget || null,
            accessibility: gem.accessibility || null,
            contributor: gem.contributor || "Anon",
            description: gem.description || null,
            transport: gem.transport || null,
          }).onConflictDoNothing();
        }
        console.log(`Seeded ${seed.gems.length} gems`);
      }
      
      if (seed.quests?.length) {
        for (const quest of seed.quests) {
          await db.insert(quests).values({
            id: quest.id,
            title: quest.title,
            country: quest.country,
            region: quest.region,
            date: quest.date || null,
            budgetPerPerson: quest.budgetPerPerson || 0,
            interests: quest.interests || [],
            languages: quest.languages || [],
            locationName: quest.locationName || null,
            lat: quest.lat || null,
            lng: quest.lng || null,
            createdBy: quest.createdBy || "Anon",
          }).onConflictDoNothing();
        }
        console.log(`Seeded ${seed.quests.length} quests`);
      }
      
      if (seed.messages?.length) {
        for (const msg of seed.messages) {
          await db.insert(messages).values({
            id: msg.id,
            questId: msg.questId,
            sender: msg.sender,
            text: msg.text,
          }).onConflictDoNothing();
        }
        console.log(`Seeded ${seed.messages.length} messages`);
      }
      
      if (seed.rates) {
        await db.insert(rates).values({
          base: seed.rates.base || "EUR",
          map: seed.rates.map || { EUR: 1, USD: 1.08, GBP: 0.86 },
        }).onConflictDoNothing();
        console.log("Seeded rates");
      }
      
      if (seed.emergency) {
        for (const [country, contact] of Object.entries(seed.emergency)) {
          if (contact) {
            const c = contact as EmergencyContact;
            await db.insert(emergency).values({
              country,
              police: c.police || null,
              medical: c.medical || null,
              fire: c.fire || null,
              embassy: c.embassy || null,
              notes: c.notes || null,
            }).onConflictDoNothing();
          }
        }
        console.log("Seeded emergency contacts");
      }
      
      this.seeded = true;
    } catch (error) {
      console.error("Failed to seed database:", error);
    }
  }

  async getGems(): Promise<Gem[]> {
    return db.select().from(gems);
  }

  async getGemById(id: string): Promise<Gem | undefined> {
    const [gem] = await db.select().from(gems).where(eq(gems.id, id));
    return gem || undefined;
  }

  async getGemsByRegion(region: string): Promise<Gem[]> {
    return db.select().from(gems).where(eq(gems.region, region));
  }

  async createGem(insertGem: InsertGem): Promise<Gem> {
    const id = `gem_${randomUUID().slice(0, 10)}`;
    const [gem] = await db.insert(gems).values({
      id,
      name: insertGem.name,
      country: insertGem.country,
      region: insertGem.region,
      type: insertGem.type,
      lat: insertGem.lat,
      lng: insertGem.lng,
      image: insertGem.image || null,
      hiddenScore: insertGem.hiddenScore || 3,
      visitorsYear: 0,
      bestSeason: insertGem.bestSeason || null,
      difficulty: insertGem.difficulty || null,
      budget: insertGem.budget || null,
      accessibility: insertGem.accessibility || null,
      contributor: insertGem.contributor || "Anon",
      description: insertGem.description || null,
      transport: insertGem.transport as any || null,
    }).returning();
    return gem;
  }

  async getRegions(): Promise<Region[]> {
    const result = await db
      .select({ 
        name: gems.region, 
        count: count() 
      })
      .from(gems)
      .groupBy(gems.region)
      .orderBy(gems.region);
    
    return result.map(r => ({ name: r.name, count: Number(r.count) }));
  }

  async getPhotosByGemId(gemId: string): Promise<Photo[]> {
    return db.select().from(photos).where(eq(photos.gemId, gemId));
  }

  async createPhoto(insertPhoto: InsertPhoto): Promise<Photo> {
    const id = `ph_${randomUUID().slice(0, 10)}`;
    const [photo] = await db.insert(photos).values({
      ...insertPhoto,
      id,
    }).returning();
    return photo;
  }

  async getQuests(): Promise<Quest[]> {
    return db.select().from(quests).orderBy(desc(quests.createdAt));
  }

  async getQuestById(id: string): Promise<Quest | undefined> {
    const [quest] = await db.select().from(quests).where(eq(quests.id, id));
    return quest || undefined;
  }

  async getQuestsByRegion(region: string): Promise<Quest[]> {
    return db.select().from(quests)
      .where(eq(quests.region, region))
      .orderBy(desc(quests.createdAt));
  }

  async createQuest(insertQuest: InsertQuest): Promise<Quest> {
    const id = `quest_${randomUUID().slice(0, 10)}`;
    const [quest] = await db.insert(quests).values({
      ...insertQuest,
      id,
    }).returning();
    return quest;
  }

  async getMessagesByQuestId(questId: string): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.questId, questId))
      .orderBy(asc(messages.createdAt));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = `msg_${randomUUID().slice(0, 10)}`;
    const [message] = await db.insert(messages).values({
      ...insertMessage,
      id,
    }).returning();
    return message;
  }

  async getRates(): Promise<Rates> {
    const [ratesRow] = await db.select().from(rates).limit(1);
    if (!ratesRow) {
      return {
        base: "EUR",
        updatedAt: null,
        map: { EUR: 1, USD: 1.08, GBP: 0.86 }
      };
    }
    return {
      base: ratesRow.base,
      updatedAt: ratesRow.updatedAt?.toISOString() || null,
      map: ratesRow.map || {}
    };
  }

  async updateRates(newRates: Rates): Promise<Rates> {
    const [existing] = await db.select().from(rates).limit(1);
    
    if (existing) {
      await db.update(rates)
        .set({
          base: newRates.base,
          map: newRates.map,
          updatedAt: new Date(),
        })
        .where(eq(rates.id, existing.id));
    } else {
      await db.insert(rates).values({
        base: newRates.base,
        map: newRates.map,
      });
    }
    
    return {
      ...newRates,
      updatedAt: new Date().toISOString()
    };
  }

  async getEmergency(): Promise<Record<string, EmergencyContact | null>> {
    const rows = await db.select().from(emergency);
    const result: Record<string, EmergencyContact | null> = {};
    
    for (const row of rows) {
      result[row.country] = {
        police: row.police || undefined,
        medical: row.medical || undefined,
        fire: row.fire || undefined,
        embassy: row.embassy || undefined,
        notes: row.notes || undefined,
      };
    }
    
    return result;
  }

  async getEmergencyByCountry(country: string): Promise<EmergencyContact | null> {
    const [row] = await db.select().from(emergency).where(eq(emergency.country, country));
    if (!row) return null;
    
    return {
      police: row.police || undefined,
      medical: row.medical || undefined,
      fire: row.fire || undefined,
      embassy: row.embassy || undefined,
      notes: row.notes || undefined,
    };
  }
}

export const storage = new DatabaseStorage();
