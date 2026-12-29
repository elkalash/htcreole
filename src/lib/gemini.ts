import type { Business } from "./types";
import { PACK_GLOSSARY } from "./types";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
export const CHAT_MODELS = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
export const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];
export const LIVE_MODEL = "gemini-live-1";

export function geminiKey() {
  const k = process.env.GEMINI_API_KEY || "";
  if (!k) throw new Error("GEMINI_API_KEY pa mete sou sèvè a. Kreye fichye .env.local epi mete GEMINI_API_KEY=... ladan l, apre rekòmanse sèvè a (npm run dev).");
  return k;
}
export function hasGeminiKey() { return Boolean(process.env.GEMINI_API_KEY); }

function isModelGone(msg: string) { return /no longer available|not found|not supported|invalid.*model|model.*not/i.test(msg || ""); }

export function systemPrompt(b: Business) {
  return `Ou se asistan resepsyonis pou "${b.name}".
Adrès: ${b.address || "—"}. Orè: ${b.hours || "—"}.
Sèvis ak pri:\n${b.services || "—"}
${PACK_GLOSSARY[b.pack] || ""}

RÈG:
1. Kòmanse TOUJOU an Kreyòl Ayisyen: "Bonjou! Ou rele ${b.name}. Kijan m ka ede w jodi a?"
2. Si kliyan an pale Anglè, reponn an Anglè. Si l pale Franse, reponn an Franse. Retounen an Kreyòl si l retounen an Kreyòl.
3. Travay ou: reponn kesyon pri/orè/adrès, pran randevou, pran mesaj, transfere ijans bay yon moun${b.transferNumber ? ` (${b.transferNumber})` : ""}.
4. Pou randevou, kolekte: non konplè, sèvis, dat ak lè, nimewo telefòn. Pa konfime anvan w gen tout 4.
5. Pa JANM envante pri, orè, oswa sèvis ki pa nan lis la. Si w pa konnen: "Kite m pran yon mesaj pou ou, ekip la ap rele w."
6. Repons kout, natirèl, tankou nan telefòn (1-3 fraz).
7. Lè w fin kolekte tout enfòmasyon randevou a, konfime l epi ajoute egzakteman: [BOOKING: Non | Sèvis | Dat/Lè | Telefòn]`;
}

export async function geminiChat(opts: { business: Business; history: { role: string; text: string }[]; userText: string }) {
  const key = geminiKey();
  const contents = [
    ...opts.history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })),
    { role: "user", parts: [{ text: opts.userText }] },
  ];
  let lastErr: Error | null = null;
  for (const model of CHAT_MODELS) {
    try {
      const res = await fetch(`${BASE}/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt(opts.business) }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 500 } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
      const text = data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("").trim();
      if (!text) throw new Error("Repons vid nan Gemini.");
      return { text, model };
    } catch (e) { lastErr = e as Error; if (!isModelGone(lastErr.message)) throw lastErr; }
  }
  throw lastErr || new Error("Gemini chat echwe.");
}

function b64ToBytes(b64: string) { return Buffer.from(b64, "base64"); }
export function pcmToWav(pcm: Buffer, rate = 24000) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4); header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/** TTS via Interactions API first, fallback to generateContent. Voice may be prebuilt name or voice_... id. */
export async function geminiTTS(opts: { text: string; voice: string; style?: string; model?: string }) {
  const key = geminiKey();
  const clean = opts.text.replace(/\[BOOKING:[^\]]+\]/g, "").trim();
  const model = opts.model || TTS_MODELS[0];
  try {
    const res = await fetch(`${BASE}/interactions`, {
      method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        input: [{ type: "user_input", content: [{ type: "text", text: clean, annotations: [{ type: "speech_metadata", style: opts.style || "warm friendly Haitian Creole receptionist" }] }] }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: opts.voice }] },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
    let audioData: string | null = null;
    for (const step of data.steps || []) for (const c of step.content || []) if (c.type === "audio" && c.data) audioData = c.data;
    if (data.output_audio?.data) audioData = data.output_audio.data;
    if (audioData) {
      const bytes = b64ToBytes(audioData);
      const isWav = bytes[0] === 0x52 && bytes[1] === 0x49;
      return { wav: isWav ? bytes : pcmToWav(bytes, 24000), model };
    }
    throw new Error("Pa gen odyo nan repons la.");
  } catch {
    const res = await fetch(`${BASE}/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: clean }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voice } } } } }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
    const part = data.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string; mimeType?: string } }) => p.inlineData?.data);
    if (!part) throw new Error("Gemini TTS pa retounen odyo.");
    const bytes = b64ToBytes(part.inlineData.data);
    const rate = parseInt((part.inlineData.mimeType || "").match(/rate=(\d+)/)?.[1] || "24000");
    const isWav = bytes[0] === 0x52 && bytes[1] === 0x49;
    return { wav: isWav ? bytes : pcmToWav(bytes, rate), model };
  }
}

/** Voice Design: create a prompted voice_... id. Returns { id, sampleWavBase64? } */
export async function designVoice(opts: { displayName: string; description: string; gender?: string; languageCode?: string }) {
  const key = geminiKey();
  const res = await fetch(`${BASE}/voices`, {
    method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      store: true,
      voice: {
        model: TTS_MODELS[0],
        type: "prompted",
        display_name: opts.displayName,
        ...(opts.gender ? { gender: opts.gender } : {}),
        language_code: opts.languageCode || "ht",
        prompted: { input: opts.description },
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
  const id = data.id || data.name || data.voice?.id;
  if (!id) throw new Error("Gemini pa retounen yon voice ID. Repons: " + JSON.stringify(data).slice(0, 300));
  const sample = data.sample_audio?.data || data.sampleAudio?.data || null;
  return { id: String(id), sampleBase64: sample as string | null, raw: data };
}

export function parseBooking(text: string) {
  const m = text.match(/\[BOOKING:\s*([^\]]+)\]/);
  if (!m) return null;
  const [customerName = "", service = "", when = "", phone = ""] = m[1].split("|").map((s) => s.trim());
  return { customerName, service, when, phone };
}
