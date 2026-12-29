# Rele — Asistan Kreyòl pou Biznis Ou

SaaS resepsyonis IA an Kreyòl Ayisyen, bati sou Gemini. Biznis yo kreye asistan yo, **kreye vwa pa yo**, epi asistan an reponn apèl, pran randevou, epi pale ak kliyan an Kreyòl (li chanje an Anglè/Franse si kliyan an chanje lang).

> **Vèsyon 0.1 — fondasyon.** Dashboard + Voice Studio + tès asistan an mache ak Gemini sou sèvè a. Telefoni reyèl (Twilio + Gemini Live), auth, PostgreSQL, ak Stripe ap vini nan pwochen faz yo.

## Kouri l lokalman

```bash
cp .env.example .env.local   # mete GEMINI_API_KEY ou a ladan l
npm install
npm run dev                  # http://localhost:3000
```

Apre, ouvri [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

**San kle Gemini**, paj yo ap chaje epi w ap wè mesaj ki eksplike w kisa pou w fè. Kle a rete sou sèvè a (`src/lib/gemini.ts`) — li pa janm ale nan navigatè a.

## Sa k gen ladan l (v0.1)

| Pati | Fichye |
|---|---|
| Biznis + packs (klinik, avoka, barbershop…) | [dashboard](src/app/dashboard/page.tsx), [types](src/lib/types.ts) |
| **Kreye vwa ou** (Voice Design Gemini) | `POST /api/voices/design` → `POST /v1beta/voices` |
| Pèsonaj Kreyòl pare (Manmie, Tonton Jean…) | [personas](src/lib/personas.ts) |
| Tès asistan (chat + vwa TTS) | `POST /api/chat`, `POST /api/tts` |
| Randevou otomatik `[BOOKING: …]` | [gemini.ts](src/lib/gemini.ts) `parseBooking` |
| Plan + limit vwa pa plan | [personas](src/lib/personas.ts) `PLAN_LIMITS` |

Done demo yo sere nan `data/store.json` (lokal, pa komite). Nan pwodiksyon sa ap vin PostgreSQL ak yon liy pa biznis (multi-tenant).

## Roadmap

1. **Faz 2 — Telefòn reyèl:** Twilio Media Streams → sèvè WebSocket → Gemini Live (`gemini-live-1`), nimewo pa biznis
2. **Faz 3 — WhatsApp vwa:** menm asistan an reponn nòt vokal, rapèl anti no-show, rezime maten pou pwopriyetè a
3. **Faz 4 — Kont + peman:** auth, Stripe Billing pa plan, limit minit/vwa
4. **Faz 5 — Klone vwa:** anrejistreman 10–30s + konsantman (Gemini Voice Replication, plan Pro)
5. **Faz 6 — Kalite Kreyòl:** tès avèg ak natif natal, leksik pa pack, fallback imen lè IA a pa sèten

## GitHub

Repo sa a pare pou GitHub. `gh` pa enstale sou machin sa a, kidonk:

```bash
# 1. Kreye yon repo vid sou github.com (san README)
# 2. Apre:
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```
