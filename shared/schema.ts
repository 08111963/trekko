import { pgTable, text, integer, real, boolean, timestamp, jsonb, varchar, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Transport info type for gems
export const transportSchema = z.object({
  from: z.string(),
  costLocal: z.string(),
  departures: z.array(z.string()),
  notes: z.string()
});
export type Transport = z.infer<typeof transportSchema>;

// ============ DRIZZLE TABLES ============

// Gems table
export const gems = pgTable("gems", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  region: text("region").notNull(),
  type: text("type").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  image: text("image"),
  hiddenScore: integer("hidden_score").notNull().default(3),
  visitorsYear: integer("visitors_year").default(0),
  bestSeason: text("best_season"),
  difficulty: text("difficulty"),
  budget: text("budget"),
  accessibility: text("accessibility"),
  contributor: text("contributor").default("Anon"),
  description: text("description"),
  transport: jsonb("transport").$type<Transport>(),
});

// Photos table
export const photos = pgTable("photos", {
  id: varchar("id", { length: 50 }).primaryKey(),
  gemId: varchar("gem_id", { length: 50 }).notNull().references(() => gems.id),
  filename: text("filename").notNull(),
  url: text("url"),
  verified: boolean("verified").default(false),
  verificationReason: text("verification_reason"),
  photoLat: real("photo_lat"),
  photoLng: real("photo_lng"),
  takenAt: text("taken_at"),
  exif: jsonb("exif"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Quests table
export const quests = pgTable("quests", {
  id: varchar("id", { length: 50 }).primaryKey(),
  title: text("title").notNull(),
  country: text("country").notNull(),
  region: text("region").notNull(),
  date: text("date"),
  budgetPerPerson: integer("budget_per_person").default(0),
  interests: text("interests").array().default([]),
  languages: text("languages").array().default([]),
  locationName: text("location_name"),
  lat: real("lat"),
  lng: real("lng"),
  createdBy: text("created_by").default("Anon"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id", { length: 50 }).primaryKey(),
  questId: varchar("quest_id", { length: 50 }).notNull().references(() => quests.id),
  sender: text("sender").notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Rates table (singleton for currency rates)
export const rates = pgTable("rates", {
  id: serial("id").primaryKey(),
  base: text("base").notNull().default("EUR"),
  updatedAt: timestamp("updated_at").defaultNow(),
  map: jsonb("map").$type<Record<string, number>>().notNull().default({}),
});

// Emergency contacts table
export const emergency = pgTable("emergency", {
  id: serial("id").primaryKey(),
  country: text("country").notNull().unique(),
  police: text("police"),
  medical: text("medical"),
  fire: text("fire"),
  embassy: text("embassy"),
  notes: text("notes"),
});

// ============ INSERT SCHEMAS ============

export const insertGemSchema = createInsertSchema(gems).omit({ id: true });
export const insertPhotoSchema = createInsertSchema(photos).omit({ id: true, createdAt: true });
export const insertQuestSchema = createInsertSchema(quests).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });

// ============ TYPES ============

export type Gem = typeof gems.$inferSelect;
export type InsertGem = z.infer<typeof insertGemSchema>;

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;

export type Quest = typeof quests.$inferSelect;
export type InsertQuest = z.infer<typeof insertQuestSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type RatesRecord = typeof rates.$inferSelect;

export type EmergencyContact = {
  police?: string;
  medical?: string;
  fire?: string;
  embassy?: string;
  notes?: string;
};

// ============ ZOD SCHEMAS FOR VALIDATION ============

export const gemSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  region: z.string(),
  type: z.string(),
  lat: z.number(),
  lng: z.number(),
  image: z.string().nullable().optional(),
  hiddenScore: z.number().min(1).max(5),
  visitorsYear: z.number().nullable().default(0),
  bestSeason: z.string().nullable().optional(),
  difficulty: z.string().nullable().optional(),
  budget: z.string().nullable().optional(),
  accessibility: z.string().nullable().optional(),
  contributor: z.string().nullable().default("Anon"),
  description: z.string().nullable().optional(),
  transport: transportSchema.nullable().optional()
});

export const photoSchema = z.object({
  id: z.string(),
  gemId: z.string(),
  filename: z.string(),
  url: z.string().nullable().optional(),
  verified: z.boolean().nullable().default(false),
  verificationReason: z.string().nullable().optional(),
  photoLat: z.number().nullable().optional(),
  photoLng: z.number().nullable().optional(),
  takenAt: z.string().nullable().optional(),
  exif: z.any().nullable(),
  createdAt: z.union([z.string(), z.date()]).transform(v => v instanceof Date ? v.toISOString() : v)
});

export const questSchema = z.object({
  id: z.string(),
  title: z.string(),
  country: z.string(),
  region: z.string(),
  date: z.string().nullable().optional(),
  budgetPerPerson: z.number().nullable().default(0),
  interests: z.array(z.string()).nullable().default([]),
  languages: z.array(z.string()).nullable().default([]),
  locationName: z.string().nullable().optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  createdBy: z.string().nullable().default("Anon"),
  createdAt: z.union([z.string(), z.date()]).transform(v => v instanceof Date ? v.toISOString() : v)
});

export const messageSchema = z.object({
  id: z.string(),
  questId: z.string(),
  sender: z.string(),
  text: z.string(),
  createdAt: z.union([z.string(), z.date()]).transform(v => v instanceof Date ? v.toISOString() : v)
});

// ============ RATES TYPE FOR API ============

export const ratesSchema = z.object({
  base: z.string(),
  updatedAt: z.string().nullable(),
  map: z.record(z.string(), z.number())
});
export type Rates = z.infer<typeof ratesSchema>;

// ============ REGION PACK (OFFLINE) ============

export const emergencyContactSchema = z.object({
  police: z.string().optional(),
  medical: z.string().optional(),
  fire: z.string().optional(),
  embassy: z.string().optional(),
  notes: z.string().optional()
});

export const regionPackSchema = z.object({
  version: z.number(),
  region: z.string(),
  generatedAt: z.string(),
  gems: z.array(gemSchema),
  emergency: z.record(z.string(), emergencyContactSchema.nullable()),
  phrases: z.record(z.string(), z.array(z.object({
    phrase: z.string(),
    translation: z.string(),
    category: z.string().optional()
  }))),
  rates: ratesSchema
});
export type RegionPack = z.infer<typeof regionPackSchema>;

// Region summary
export const regionSchema = z.object({
  name: z.string(),
  count: z.number()
});
export type Region = z.infer<typeof regionSchema>;
