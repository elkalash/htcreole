import { promises as fs } from "fs";
import path from "path";
import type { Store, Business } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "store.json");

const seedBusiness: Business = {
  id: "biz_demo",
  name: "Belle Coupe Barbershop",
  pack: "barbershop",
  hours: "Lun–Sam, 9am–7pm",
  address: "124 Flatbush Ave, Brooklyn, NY",
  services: "Koupe cheve — $25\nBab + koupe — $35\nKoupe timoun — $18",
  transferNumber: "",
  whatsapp: "",
  activeVoiceId: null,
  plan: "starter",
  createdAt: new Date().toISOString(),
};

async function readStore(): Promise<Store> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    const store: Store = { businesses: [seedBusiness], voices: [], bookings: [] };
    await writeStore(store);
    return store;
  }
}

async function writeStore(store: Store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function getStore() { return readStore(); }

export async function getBusiness(id?: string) {
  const s = await readStore();
  return s.businesses.find((b) => b.id === id) || s.businesses[0];
}

export async function upsertBusiness(input: Partial<Business> & { name: string }) {
  const s = await readStore();
  const id = input.id || `biz_${Date.now().toString(36)}`;
  const existing = s.businesses.find((b) => b.id === id);
  const biz: Business = {
    id,
    name: input.name,
    pack: input.pack || existing?.pack || "general",
    hours: input.hours ?? existing?.hours ?? "",
    address: input.address ?? existing?.address ?? "",
    services: input.services ?? existing?.services ?? "",
    transferNumber: input.transferNumber ?? existing?.transferNumber ?? "",
    whatsapp: input.whatsapp ?? existing?.whatsapp ?? "",
    activeVoiceId: input.activeVoiceId ?? existing?.activeVoiceId ?? null,
    plan: input.plan || existing?.plan || "starter",
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  s.businesses = existing ? s.businesses.map((b) => (b.id === id ? biz : b)) : [biz, ...s.businesses];
  await writeStore(s);
  return biz;
}

export async function saveVoice(v: Store["voices"][number]) {
  const s = await readStore();
  s.voices = [v, ...s.voices.filter((x) => x.id !== v.id)];
  if (v.id) {
    s.businesses = s.businesses.map((b) => (b.id === v.businessId ? { ...b, activeVoiceId: v.geminiVoice } : b));
  }
  await writeStore(s);
  return v;
}

export async function addBooking(b: Store["bookings"][number]) {
  const s = await readStore();
  s.bookings = [b, ...s.bookings].slice(0, 200);
  await writeStore(s);
  return b;
}
