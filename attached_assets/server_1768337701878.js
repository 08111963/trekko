import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { nanoid } from "nanoid";
import { initDB } from "./db.js";

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(process.cwd(), "public", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(process.cwd(), "public")));

const db = await initDB();

function kmBetween(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* ------------------------- API: Regions & Gems ------------------------- */

app.get("/api/regions", async (req, res) => {
  await db.read();
  const regions = {};
  for (const g of db.data.gems) {
    regions[g.region] = (regions[g.region] || 0) + 1;
  }
  res.json(
    Object.entries(regions)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name))
  );
});

app.get("/api/gems", async (req, res) => {
  await db.read();
  const {
    region,
    country,
    type,
    minHidden,
    maxHidden,
    lat,
    lng,
    withinKm
  } = req.query;

  let gems = [...db.data.gems];

  if (region) gems = gems.filter((g) => g.region === region);
  if (country) gems = gems.filter((g) => g.country === country);
  if (type) gems = gems.filter((g) => g.type === type);

  const minH = minHidden ? Number(minHidden) : null;
  const maxH = maxHidden ? Number(maxHidden) : null;
  if (minH != null) gems = gems.filter((g) => Number(g.hiddenScore) >= minH);
  if (maxH != null) gems = gems.filter((g) => Number(g.hiddenScore) <= maxH);

  if (lat && lng && withinKm) {
    const la = Number(lat);
    const ln = Number(lng);
    const wk = Number(withinKm);
    gems = gems
      .map((g) => ({
        ...g,
        distanceKm: kmBetween(la, ln, g.lat, g.lng)
      }))
      .filter((g) => g.distanceKm <= wk)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  res.json(gems);
});

app.post("/api/gems", async (req, res) => {
  const {
    name,
    country,
    region,
    type,
    lat,
    lng,
    hiddenScore = 3,
    bestSeason = "",
    difficulty = "",
    budget = "",
    accessibility = "",
    description = "",
    contributor = "Anon"
  } = req.body || {};

  if (!name || !country || !region || !type || lat == null || lng == null) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  await db.read();
  const gem = {
    id: `gem_${nanoid(10)}`,
    name,
    country,
    region,
    type,
    lat: Number(lat),
    lng: Number(lng),
    hiddenScore: Math.max(1, Math.min(5, Number(hiddenScore) || 3)),
    visitorsYear: 0,
    bestSeason,
    difficulty,
    budget,
    accessibility,
    contributor,
    description,
    transport: { from: "", costLocal: "", departures: [], notes: "" }
  };
  db.data.gems.push(gem);
  await db.write();
  res.json(gem);
});

app.post("/api/gems/:id/photos", upload.single("photo"), async (req, res) => {
  const gemId = req.params.id;
  const exif = req.body?.exif ? safeJson(req.body.exif) : null;

  await db.read();
  const gem = db.data.gems.find((g) => g.id === gemId);
  if (!gem) return res.status(404).json({ error: "Gem not found." });

  if (!req.file) return res.status(400).json({ error: "No file uploaded." });

  const ext = path.extname(req.file.originalname).toLowerCase() || ".jpg";
  const newName = `${req.file.filename}${ext}`;
  fs.renameSync(req.file.path, path.join(uploadDir, newName));

  const photo = {
    id: `ph_${nanoid(10)}`,
    gemId,
    filename: `/uploads/${newName}`,
    exif: exif || null,
    createdAt: new Date().toISOString()
  };

  db.data.photos.push(photo);
  await db.write();
  res.json(photo);
});

app.get("/api/gems/:id/photos", async (req, res) => {
  const gemId = req.params.id;
  await db.read();
  res.json(db.data.photos.filter((p) => p.gemId === gemId));
});

/* ------------------------- API: Offline Packs -------------------------- */

app.get("/api/region_pack", async (req, res) => {
  const { region, langs = "it,en,es" } = req.query;
  if (!region) return res.status(400).json({ error: "Missing region." });

  await db.read();
  const gems = db.data.gems.filter((g) => g.region === region);
  const countries = [...new Set(gems.map((g) => g.country))];
  const emergency = {};
  for (const c of countries) emergency[c] = db.data.emergency?.[c] || null;

  const phrases = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "data", "phrases.json"), "utf-8")
  );
  const langList = String(langs)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const pack = {
    version: 1,
    region,
    generatedAt: new Date().toISOString(),
    gems,
    emergency,
    phrases: Object.fromEntries(langList.map((l) => [l, phrases[l] || []])),
    rates: db.data.rates
  };

  res.json(pack);
});

/* ------------------------- API: Quest Board ---------------------------- */

app.get("/api/quests", async (req, res) => {
  await db.read();
  const { region, country } = req.query;
  let quests = [...db.data.quests];
  if (region) quests = quests.filter((q) => q.region === region);
  if (country) quests = quests.filter((q) => q.country === country);
  quests.sort((a, b) => (b.createdAt || "").localeCompare(b.createdAt || ""));
  res.json(quests);
});

app.post("/api/quests", async (req, res) => {
  const {
    title,
    country,
    region,
    date,
    budgetPerPerson,
    interests = [],
    languages = [],
    locationName = "",
    lat,
    lng,
    createdBy = "Anon"
  } = req.body || {};

  if (!title || !country || !region) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  await db.read();
  const quest = {
    id: `quest_${nanoid(10)}`,
    title,
    country,
    region,
    date: date || null,
    budgetPerPerson: Number(budgetPerPerson) || 0,
    interests: Array.isArray(interests) ? interests : [],
    languages: Array.isArray(languages) ? languages : [],
    locationName,
    lat: lat != null ? Number(lat) : null,
    lng: lng != null ? Number(lng) : null,
    createdBy,
    createdAt: new Date().toISOString()
  };

  db.data.quests.push(quest);
  await db.write();
  res.json(quest);
});

app.get("/api/quests/:id/messages", async (req, res) => {
  const questId = req.params.id;
  await db.read();
  const msgs = db.data.messages
    .filter((m) => m.questId === questId)
    .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
  res.json(msgs);
});

app.post("/api/quests/:id/messages", async (req, res) => {
  const questId = req.params.id;
  const { sender = "Anon", text } = req.body || {};
  if (!text) return res.status(400).json({ error: "Missing text." });

  await db.read();
  const exists = db.data.quests.some((q) => q.id === questId);
  if (!exists) return res.status(404).json({ error: "Quest not found." });

  const msg = {
    id: `msg_${nanoid(10)}`,
    questId,
    sender,
    text: String(text).slice(0, 2000),
    createdAt: new Date().toISOString()
  };
  db.data.messages.push(msg);
  await db.write();
  res.json(msg);
});

/* ------------------------- API: Offline Kit ---------------------------- */

app.get("/api/rates", async (req, res) => {
  await db.read();
  res.json(db.data.rates);
});

app.post("/api/rates", async (req, res) => {
  const { base, map } = req.body || {};
  if (!base || !map || typeof map !== "object") {
    return res.status(400).json({ error: "Expected { base, map }." });
  }
  await db.read();
  db.data.rates = { base: String(base), map, updatedAt: new Date().toISOString() };
  await db.write();
  res.json(db.data.rates);
});

app.get("/api/emergency", async (req, res) => {
  const { country } = req.query;
  await db.read();
  if (!country) return res.json(db.data.emergency || {});
  res.json(db.data.emergency?.[country] || null);
});

/* ------------------------------ Helpers -------------------------------- */

function safeJson(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

app.listen(PORT, () => {
  console.log(`✅ Viaggi MVP running on http://localhost:${PORT}`);
});
