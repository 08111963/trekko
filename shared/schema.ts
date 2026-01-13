import { z } from "zod";

// Gem (Hidden Travel Destination)
export const gemSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  region: z.string(),
  type: z.string(),
  lat: z.number(),
  lng: z.number(),
  image: z.string().optional(),
  hiddenScore: z.number().min(1).max(5),
  visitorsYear: z.number().default(0),
  bestSeason: z.string().optional(),
  difficulty: z.string().optional(),
  budget: z.string().optional(),
  accessibility: z.string().optional(),
  contributor: z.string().default("Anon"),
  description: z.string().optional(),
  transport: z.object({
    from: z.string(),
    costLocal: z.string(),
    departures: z.array(z.string()),
    notes: z.string()
  }).optional()
});

export const insertGemSchema = gemSchema.omit({ id: true });
export type Gem = z.infer<typeof gemSchema>;
export type InsertGem = z.infer<typeof insertGemSchema>;

// Photo with EXIF verification
export const photoSchema = z.object({
  id: z.string(),
  gemId: z.string(),
  filename: z.string(),
  url: z.string().optional(),
  verified: z.boolean().default(false),
  verificationReason: z.string().optional(),
  photoLat: z.number().nullable().optional(),
  photoLng: z.number().nullable().optional(),
  takenAt: z.string().nullable().optional(),
  exif: z.any().nullable(),
  createdAt: z.string()
});

export const insertPhotoSchema = photoSchema.omit({ id: true, createdAt: true });
export type Photo = z.infer<typeof photoSchema>;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;

// Quest (Travel Request)
export const questSchema = z.object({
  id: z.string(),
  title: z.string(),
  country: z.string(),
  region: z.string(),
  date: z.string().nullable().optional(),
  budgetPerPerson: z.number().default(0),
  interests: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  locationName: z.string().optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  createdBy: z.string().default("Anon"),
  createdAt: z.string()
});

export const insertQuestSchema = questSchema.omit({ id: true, createdAt: true });
export type Quest = z.infer<typeof questSchema>;
export type InsertQuest = z.infer<typeof insertQuestSchema>;

// Message
export const messageSchema = z.object({
  id: z.string(),
  questId: z.string(),
  sender: z.string(),
  text: z.string(),
  createdAt: z.string()
});

export const insertMessageSchema = messageSchema.omit({ id: true, createdAt: true });
export type Message = z.infer<typeof messageSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Currency Rates
export const ratesSchema = z.object({
  base: z.string(),
  updatedAt: z.string().nullable(),
  map: z.record(z.string(), z.number())
});
export type Rates = z.infer<typeof ratesSchema>;

// Emergency Contact
export const emergencyContactSchema = z.object({
  police: z.string().optional(),
  medical: z.string().optional(),
  fire: z.string().optional(),
  embassy: z.string().optional(),
  notes: z.string().optional()
});
export type EmergencyContact = z.infer<typeof emergencyContactSchema>;

// Region Pack (Offline)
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
