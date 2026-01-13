import fs from "node:fs";
import path from "node:path";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

const DB_PATH = path.join(process.cwd(), "db.json");
const SEED_PATH = path.join(process.cwd(), "data", "seed.json");

export async function initDB() {
  const adapter = new JSONFile(DB_PATH);
  const db = new Low(adapter, {
    gems: [],
    quests: [],
    messages: [],
    photos: [],
    rates: { base: "EUR", updatedAt: null, map: { EUR: 1, USD: 1.08, GBP: 0.86 } },
    emergency: {},
    meta: { seeded: false }
  });

  await db.read();
  db.data ||= {
    gems: [],
    quests: [],
    messages: [],
    photos: [],
    rates: { base: "EUR", updatedAt: null, map: { EUR: 1, USD: 1.08, GBP: 0.86 } },
    emergency: {},
    meta: { seeded: false }
  };

  if (!db.data.meta?.seeded || db.data.gems.length === 0) {
    const seed = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
    db.data.gems = seed.gems || [];
    db.data.quests = seed.quests || [];
    db.data.messages = seed.messages || [];
    db.data.photos = seed.photos || [];
    db.data.emergency = seed.emergency || {};
    db.data.rates = seed.rates || db.data.rates;
    db.data.meta = { seeded: true, seededAt: new Date().toISOString() };
    await db.write();
  }

  return db;
}
