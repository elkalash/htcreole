export type BusinessPack = "barbershop" | "clinic" | "legal" | "restaurant" | "church" | "remittance" | "general";

export interface Business {
  id: string;
  name: string;
  pack: BusinessPack;
  hours: string;
  address: string;
  services: string;
  transferNumber: string;
  whatsapp: string;
  activeVoiceId: string | null;
  plan: "starter" | "pro" | "business";
  createdAt: string;
}

export interface VoicePersona {
  id: string; // Gemini voice_... id or preset:preset-name for prebuilt
  businessId: string;
  displayName: string;
  kind: "preset" | "designed" | "replicated";
  geminiVoice: string; // prebuilt name (Kore) or voice_... id
  style: string;
  description: string;
  gender?: string;
  sampleText?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  businessId: string;
  customerName: string;
  service: string;
  when: string;
  phone: string;
  raw: string;
  createdAt: string;
}

export interface Store {
  businesses: Business[];
  voices: VoicePersona[];
  bookings: Booking[];
}

export const PACK_LABELS: Record<BusinessPack, string> = {
  barbershop: "Barbershop / Salon",
  clinic: "Klinik / Dantis",
  legal: "Biwo Avoka / Imigrasyon",
  restaurant: "Restoran",
  church: "Legliz / Kominote",
  remittance: "Transfè / Shipping",
  general: "Lòt Biznis",
};

export const PACK_GLOSSARY: Record<BusinessPack, string> = {
  barbershop: "Mo enpòtan: koupe, bab, randevou, chèz lib, tan atant.",
  clinic: "Mo enpòtan: randevou, ordonans, asirans, sentòm (pa janm bay dyagnostik — transfere bay moun pou kesyon medikal).",
  legal: "Mo enpòtan: konsiltasyon, dokiman, TPS, randevou ak avoka (pa janm bay konsèy legal — pran mesaj epi transfere).",
  restaurant: "Mo enpòtan: rezèvasyon, tab, meni, lè livrezon, alèji.",
  church: "Mo enpòtan: sèvis, koral, aktivite, don, vizit pastoral.",
  remittance: "Mo enpòtan: transfè, to echanj, bwat/shipping, nimewo tracking, pyès didantite.",
  general: "Reponn kesyon pri, orè, adrès. Pran randevou ak mesaj.",
};
