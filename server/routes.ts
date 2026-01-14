import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGemSchema, insertQuestSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";
import fs from "fs";
import path from "path";
import rateLimit from "express-rate-limit";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "Too many creation requests, please slow down" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: "Too many uploads, please wait before uploading more" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await storage.seedFromFile();
  
  registerObjectStorageRoutes(app);
  
  app.use("/api/", generalLimiter);
  
  // ===== REGIONS =====
  app.get("/api/regions", async (req, res) => {
    try {
      const regions = await storage.getRegions();
      res.json(regions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch regions" });
    }
  });

  // ===== GEMS =====
  app.get("/api/gems", async (req, res) => {
    try {
      const { region, country, type, minHidden, maxHidden } = req.query;
      let gems = await storage.getGems();

      if (region && typeof region === "string") {
        gems = gems.filter(g => g.region === region);
      }
      if (country && typeof country === "string") {
        gems = gems.filter(g => g.country === country);
      }
      if (type && typeof type === "string") {
        gems = gems.filter(g => g.type === type);
      }
      
      const minH = minHidden ? Number(minHidden) : null;
      const maxH = maxHidden ? Number(maxHidden) : null;
      if (minH != null) gems = gems.filter(g => g.hiddenScore >= minH);
      if (maxH != null) gems = gems.filter(g => g.hiddenScore <= maxH);

      res.json(gems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gems" });
    }
  });

  app.post("/api/gems", createLimiter, async (req, res) => {
    try {
      const result = insertGemSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid gem data", details: result.error.flatten() });
      }
      
      const gem = await storage.createGem(result.data);
      res.json(gem);
    } catch (error) {
      res.status(500).json({ error: "Failed to create gem" });
    }
  });

  app.get("/api/gems/:id/photos", async (req, res) => {
    try {
      const photos = await storage.getPhotosByGemId(req.params.id);
      res.json(photos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch photos" });
    }
  });

  app.post("/api/gems/:id/photos", uploadLimiter, async (req, res) => {
    try {
      const gemId = req.params.id;
      const gem = await storage.getGemById(gemId);
      if (!gem) {
        return res.status(404).json({ error: "Gem not found" });
      }

      const { filename, imageData, photoLat, photoLng, takenAt, exif } = req.body;

      if (!filename) {
        return res.status(400).json({ error: "Filename required" });
      }

      // Save image to disk if imageData is provided (base64 data URL)
      let savedUrl = imageData;
      if (imageData && imageData.startsWith("data:image")) {
        const uploadsDir = path.join(process.cwd(), "client", "public", "uploads");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");
        
        // Validate file size (max 5MB - matches client limit)
        const MAX_SIZE = 5 * 1024 * 1024;
        if (buffer.length > MAX_SIZE) {
          return res.status(400).json({ error: `Image too large (${(buffer.length / 1024 / 1024).toFixed(1)}MB). Max 5MB.` });
        }

        const savedFilename = `${gemId}_${Date.now()}.jpg`;
        const filePath = path.join(uploadsDir, savedFilename);
        fs.writeFileSync(filePath, buffer);
        savedUrl = `/uploads/${savedFilename}`;
      }

      let verified = false;
      let verificationReason = "No GPS data in photo";

      if (photoLat != null && photoLng != null) {
        const distance = calculateDistance(gem.lat, gem.lng, photoLat, photoLng);
        const MAX_DISTANCE_METERS = 300;

        if (distance > MAX_DISTANCE_METERS) {
          verificationReason = `Photo taken ${Math.round(distance)}m from location (max ${MAX_DISTANCE_METERS}m)`;
        } else if (!takenAt) {
          verificationReason = `GPS OK (${Math.round(distance)}m) but no timestamp - cannot verify`;
        } else {
          const photoDate = new Date(takenAt);
          const now = new Date();
          const minDate = new Date("2015-01-01");

          if (photoDate > now) {
            verificationReason = "Photo timestamp is in the future";
          } else if (photoDate < minDate) {
            verificationReason = "Photo timestamp is too old (before 2015)";
          } else {
            verified = true;
            verificationReason = `Verified: ${Math.round(distance)}m from gem, taken ${photoDate.toLocaleDateString()}`;
          }
        }
      }

      // Use the actual saved filename for consistency
      const actualFilename = savedUrl.startsWith('/uploads/') 
        ? savedUrl.replace('/uploads/', '') 
        : filename;

      const photo = await storage.createPhoto({
        gemId,
        filename: actualFilename,
        url: savedUrl,
        verified,
        verificationReason,
        photoLat: photoLat ?? null,
        photoLng: photoLng ?? null,
        takenAt: takenAt ?? null,
        exif: exif ?? null,
      });

      res.json(photo);
    } catch (error) {
      console.error("Photo upload error:", error);
      res.status(500).json({ error: "Failed to upload photo" });
    }
  });

  // ===== QUESTS =====
  app.get("/api/quests", async (req, res) => {
    try {
      const { region, country } = req.query;
      let quests = await storage.getQuests();

      if (region && typeof region === "string") {
        quests = quests.filter(q => q.region === region);
      }
      if (country && typeof country === "string") {
        quests = quests.filter(q => q.country === country);
      }

      res.json(quests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quests" });
    }
  });

  app.post("/api/quests", createLimiter, async (req, res) => {
    try {
      const result = insertQuestSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid quest data", details: result.error.flatten() });
      }

      const quest = await storage.createQuest(result.data);
      res.json(quest);
    } catch (error) {
      res.status(500).json({ error: "Failed to create quest" });
    }
  });

  app.get("/api/quests/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesByQuestId(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/quests/:id/messages", createLimiter, async (req, res) => {
    try {
      const questId = req.params.id;
      const quest = await storage.getQuestById(questId);
      if (!quest) {
        return res.status(404).json({ error: "Quest not found" });
      }

      const result = insertMessageSchema.safeParse({ ...req.body, questId });
      if (!result.success) {
        return res.status(400).json({ error: "Invalid message data", details: result.error.flatten() });
      }

      const message = await storage.createMessage(result.data);
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  // ===== OFFLINE PACKS =====
  app.get("/api/region_pack", async (req, res) => {
    try {
      const { region, langs = "it,en,es" } = req.query;
      if (!region || typeof region !== "string") {
        return res.status(400).json({ error: "Missing region" });
      }

      const gems = await storage.getGemsByRegion(region);
      const countries = Array.from(new Set(gems.map(g => g.country)));
      const emergency: Record<string, any> = {};
      
      for (const c of countries) {
        emergency[c] = await storage.getEmergencyByCountry(c);
      }

      // Load phrases
      let phrases: Record<string, any[]> = {};
      try {
        const phrasesPath = path.join(process.cwd(), "data", "phrases.json");
        if (fs.existsSync(phrasesPath)) {
          const allPhrases = JSON.parse(fs.readFileSync(phrasesPath, "utf-8"));
          const langList = String(langs).split(",").map(s => s.trim()).filter(Boolean);
          phrases = Object.fromEntries(langList.map(l => [l, allPhrases[l] || []]));
        }
      } catch (e) {
        console.error("Failed to load phrases:", e);
      }

      const rates = await storage.getRates();

      const pack = {
        version: 1,
        region,
        generatedAt: new Date().toISOString(),
        gems,
        emergency,
        phrases,
        rates
      };

      res.json(pack);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate region pack" });
    }
  });

  // ===== RATES =====
  app.get("/api/rates", async (req, res) => {
    try {
      const rates = await storage.getRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rates" });
    }
  });

  app.post("/api/rates", async (req, res) => {
    try {
      const { base, map } = req.body;
      if (!base || !map || typeof map !== "object") {
        return res.status(400).json({ error: "Expected { base, map }" });
      }
      
      const rates = await storage.updateRates({ base, map, updatedAt: null });
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to update rates" });
    }
  });

  // ===== EMERGENCY =====
  app.get("/api/emergency", async (req, res) => {
    try {
      const { country } = req.query;
      if (!country || typeof country !== "string") {
        const emergency = await storage.getEmergency();
        return res.json(emergency);
      }
      const contact = await storage.getEmergencyByCountry(country);
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch emergency contacts" });
    }
  });

  return httpServer;
}
