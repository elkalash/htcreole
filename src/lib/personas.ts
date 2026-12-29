export interface PresetPersona {
  slug: string;
  displayName: string;
  geminiVoice: string;
  style: string;
  description: string;
  bestFor: string;
}

export const PRESET_PERSONAS: PresetPersona[] = [
  { slug: "manmie", displayName: "Manmie", geminiVoice: "Sulafat", style: "warm, caring Haitian Creole motherly receptionist, unhurried and reassuring", description: "Vwa cho, kalm, ki enspire konfyans. Tankou yon manman k ap resevwa w.", bestFor: "Klinik, legliz, swen granmoun" },
  { slug: "tonton-jean", displayName: "Tonton Jean", geminiVoice: "Charon", style: "calm, formal Haitian Creole gentleman, clear and respectful", description: "Vwa gason kalm, fòmèl, respekte. Pafè pou dokiman ak randevou serye.", bestFor: "Biwo avoka, imigrasyon, bank" },
  { slug: "cherie", displayName: "Chérie", geminiVoice: "Aoede", style: "young, energetic, friendly Haitian Creole receptionist, quick and cheerful", description: "Vwa jèn, rapid, jovyal. Enèji salon ak restoran.", bestFor: "Salon, barbershop, restoran" },
  { slug: "paste-marc", displayName: "Pastè Marc", geminiVoice: "Kore", style: "warm, measured Haitian Creole community voice, welcoming and dignified", description: "Vwa kominote, cho, dign. Pou mesaj legliz ak evènman.", bestFor: "Legliz, òganizasyon kominote" },
];

export const PLAN_LIMITS = {
  starter: { label: "Starter", price: 49, designedVoices: 1, replicatedVoices: 0, minutes: 300, whatsapp: false },
  pro: { label: "Pro", price: 149, designedVoices: 3, replicatedVoices: 1, minutes: 1000, whatsapp: true },
  business: { label: "Business", price: 399, designedVoices: 10, replicatedVoices: 3, minutes: 3000, whatsapp: true },
} as const;

export const SAMPLE_SCRIPTS = [
  "Bonjou! Ou rele Belle Coupe. Kijan m ka ede w jodi a?",
  "Pafè, randevou w konfime pou samdi a dizè nan maten. N ap wè w byento!",
  "Yon koupe cheve koute vennsenk dola. Nou louvri nèvè nan maten rive sèt è nan aswè.",
];
