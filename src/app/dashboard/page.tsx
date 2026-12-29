"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PRESET_PERSONAS, PLAN_LIMITS, SAMPLE_SCRIPTS } from "@/lib/personas";
import { PACK_LABELS, type Business, type VoicePersona, type Booking } from "@/lib/types";

type Tab = "biznis" | "vwa" | "teste" | "randevou" | "plan";
interface Msg { who: "ai" | "user" | "sys"; text: string }

async function playTTS(text: string, voice: string, style?: string) {
  const res = await fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice, style }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "TTS echwe");
  const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
  await audio.play();
  return data.model as string;
}
function playB64(b64: string) { const a = new Audio(`data:audio/wav;base64,${b64}`); a.play().catch(() => {}); }

export default function Dashboard() {
  const [tab, setTab] = useState<Tab>("biznis");
  const [biz, setBiz] = useState<Business | null>(null);
  const [voices, setVoices] = useState<VoicePersona[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  async function load() {
    const res = await fetch("/api/business"); const d = await res.json();
    setBiz(d.business); setVoices(d.voices || []); setBookings(d.bookings || []); setConfigured(d.geminiConfigured);
  }
  useEffect(() => { load(); }, []);

  async function saveBiz(patch: Partial<Business>) {
    if (!biz) return;
    const next = { ...biz, ...patch }; setBiz(next);
    await fetch("/api/business", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
  }

  if (!biz) return <main className="p-8">N ap chaje…</main>;
  const limits = PLAN_LIMITS[biz.plan];
  const designedCount = voices.filter((v) => v.businessId === biz.id && v.kind === "designed").length;

  return (
    <main className="min-h-screen">
      <header className="bg-[#17201c] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Link href="/" className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e9a426]">🇭🇹</span><span className="font-display text-lg font-bold">Rele — Dashboard</span></Link>
          <span className={`rounded-full px-3 py-1 font-mono text-xs ${configured ? "bg-emerald-900 text-emerald-100" : "bg-amber-400 text-black"}`}>
            {configured === null ? "…" : configured ? "GEMINI KONEKTE (sèvè)" : "GEMINI PA KONFIGIRE — mete .env.local"}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-5">
        {!configured && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed">
            <b>Pou aktive Gemini:</b> kreye fichye <code className="rounded bg-white px-1">.env.local</code> nan rasin pwojè a ak liy <code className="rounded bg-white px-1">GEMINI_API_KEY=kle_ou_a</code>, apre rekòmanse <code className="rounded bg-white px-1">npm run dev</code>. Kle a rete sou sèvè a sèlman.
          </div>
        )}
        {notice && <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">{notice}</div>}

        <div className="mt-4 flex flex-wrap gap-2">
          {([["biznis", "🏢 Biznis mwen"], ["vwa", "🎙️ Kreye vwa ou"], ["teste", "📞 Teste asistan an"], ["randevou", `📅 Randevou (${bookings.length})`], ["plan", "💳 Plan mwen"]] as [Tab, string][]).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === k ? "bg-[#0e5e4a] text-white" : "border bg-white"}`}>{label}</button>
          ))}
        </div>

        {tab === "biznis" && <BiznisTab biz={biz} saveBiz={saveBiz} setNotice={setNotice} />}
        {tab === "vwa" && <VwaTab biz={biz} voices={voices} limits={limits} designedCount={designedCount} reload={load} setNotice={setNotice} busy={busy} setBusy={setBusy} />}
        {tab === "teste" && <TesteTab biz={biz} reload={load} />}
        {tab === "randevou" && <RandevouTab bookings={bookings} />}
        {tab === "plan" && <PlanTab biz={biz} saveBiz={saveBiz} />}
      </div>
    </main>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return <section className="mt-4 rounded-xl border bg-[#fffdf8]"><div className="flex items-center justify-between border-b px-5 py-3"><h2 className="font-mono text-xs uppercase tracking-widest">{title}</h2>{sub && <span className="text-xs text-neutral-500">{sub}</span>}</div><div className="p-5">{children}</div></section>;
}
const inputCls = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0e5e4a]";
const labelCls = "mb-1 mt-4 block text-xs font-bold uppercase tracking-wide text-neutral-500 first:mt-0";

function BiznisTab({ biz, saveBiz, setNotice }: { biz: Business; saveBiz: (p: Partial<Business>) => Promise<void>; setNotice: (s: string) => void }) {
  const [form, setForm] = useState(biz);
  useEffect(() => { setForm(biz); }, [biz]);
  return (
    <Card title="Biznis mwen" sub="sa asistan an ap di kliyan yo">
      <label className={labelCls}>Non biznis la</label>
      <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={labelCls}>Kalite biznis (pack)</label>
          <select className={inputCls} value={form.pack} onChange={(e) => setForm({ ...form, pack: e.target.value as Business["pack"] })}>
            {Object.entries(PACK_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></div>
        <div><label className={labelCls}>Orè</label><input className={inputCls} value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></div>
      </div>
      <label className={labelCls}>Sèvis + pri (yon pa liy)</label>
      <textarea className={inputCls} rows={4} value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className={labelCls}>Adrès</label><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div><label className={labelCls}>Nimewo transfè ijans</label><input className={inputCls} value={form.transferNumber} onChange={(e) => setForm({ ...form, transferNumber: e.target.value })} placeholder="+1…" /></div>
        <div><label className={labelCls}>WhatsApp pwopriyetè (rezime)</label><input className={inputCls} value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+1…" /></div>
      </div>
      <button className="mt-5 rounded-lg bg-[#0e5e4a] px-5 py-2.5 font-bold text-white" onClick={async () => { await saveBiz(form); setNotice("✅ Biznis la anrejistre. Teste asistan an kounye a."); }}>Anrejistre biznis la</button>
    </Card>
  );
}

function VwaTab({ biz, voices, limits, designedCount, reload, setNotice, busy, setBusy }: {
  biz: Business; voices: VoicePersona[]; limits: (typeof PLAN_LIMITS)[keyof typeof PLAN_LIMITS]; designedCount: number;
  reload: () => Promise<void>; setNotice: (s: string) => void; busy: string; setBusy: (s: string) => void;
}) {
  const [name, setName] = useState("Vwa Belle Coupe");
  const [gender, setGender] = useState("female");
  const [region, setRegion] = useState("Port-au-Prince");
  const [personality, setPersonality] = useState("warm, friendly, professional, unhurried");
  const [age, setAge] = useState("late 30s");
  const mine = voices.filter((v) => v.businessId === biz.id);
  const description = `A Haitian Creole receptionist voice: ${gender === "female" ? "woman" : "man"} in her/his ${age}, from ${region}, Haiti. Personality: ${personality}. Speaks natural Haitian Creole clearly and warmly.`;
  async function audition(voice: string, style?: string) {
    setBusy("tts"); try { await playTTS(SAMPLE_SCRIPTS[0], voice, style); } catch (e) { setNotice("❌ " + (e as Error).message); } finally { setBusy(""); }
  }
  async function createDesigned() {
    if (designedCount >= limits.designedVoices) { setNotice(`❌ Plan ${limits.label} la pèmèt ${limits.designedVoices} vwa ou dekri. Monte plan an pou w kreye plis.`); return; }
    setBusy("design");
    try {
      const res = await fetch("/api/voices/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId: biz.id, displayName: name, description, gender }) });
      const d = await res.json(); if (!res.ok) throw new Error(d.error);
      if (d.sampleBase64) playB64(d.sampleBase64);
      await reload(); setNotice(`✅ Vwa "${name}" kreye! ID: ${d.voice.geminiVoice}. Li aktif kounye a — teste l nan "Teste asistan an".`);
    } catch (e) { setNotice("❌ Kreye vwa a echwe: " + (e as Error).message + " — Si Gemini rejte language_code 'ht', n ap ajiste l nan pwochen iterasyon an."); }
    finally { setBusy(""); }
  }
  async function activate(geminiVoice: string) {
    await fetch("/api/voices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "activate", businessId: biz.id, businessName: biz.name, geminiVoice }) });
    await reload(); setNotice("✅ Vwa sa a aktif pou asistan w lan.");
  }
  return (
    <div id="vwa">
      <Card title="Kreye vwa ou — dekri l" sub={`${designedCount}/${limits.designedVoices} vwa nan plan ${limits.label}`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={labelCls}>Non vwa a</label><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className={labelCls}>Sèks</label><select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}><option value="female">Fanm</option><option value="male">Gason</option></select></div>
          <div><label className={labelCls}>Laj</label><select className={inputCls} value={age} onChange={(e) => setAge(e.target.value)}><option>mid 20s</option><option>late 30s</option><option>late 40s</option><option>early 60s</option></select></div>
          <div><label className={labelCls}>Rejyon / aksan</label><select className={inputCls} value={region} onChange={(e) => setRegion(e.target.value)}><option>Port-au-Prince</option><option>Cap-Haïtien</option><option>Brooklyn diaspora</option><option>Miami diaspora</option></select></div>
        </div>
        <label className={labelCls}>Pèsonalite</label>
        <input className={inputCls} value={personality} onChange={(e) => setPersonality(e.target.value)} />
        <p className="mt-2 rounded-lg bg-neutral-50 p-3 font-mono text-xs leading-relaxed">{description}</p>
        <button disabled={busy === "design"} className="mt-4 rounded-lg bg-[#e9a426] px-5 py-2.5 font-bold text-[#231a00] disabled:opacity-50" onClick={createDesigned}>{busy === "design" ? "Gemini ap kreye vwa a…" : "✨ Kreye vwa mwen an ak Gemini"}</button>
        <p className="mt-2 text-xs text-neutral-500">Gemini ap retounen yon nouvo <code>voice_…</code> ID epi yon echantiyon pou w koute. Ou ka rekriye l jiskaske w renmen l.</p>
      </Card>

      <Card title="Pèsonaj Kreyòl pare" sub="koute epi aktive">
        <div className="grid gap-3 sm:grid-cols-2">
          {PRESET_PERSONAS.map((p) => (
            <div key={p.slug} className="rounded-xl border bg-white p-4">
              <div className="flex items-center justify-between"><b>{p.displayName}</b><span className="font-mono text-xs text-neutral-400">{p.geminiVoice}</span></div>
              <p className="mt-1 text-sm text-neutral-600">{p.description}</p>
              <p className="mt-1 text-xs text-neutral-400">Pi bon pou: {p.bestFor}</p>
              <div className="mt-3 flex gap-2">
                <button className="rounded-lg border px-3 py-1.5 text-sm font-bold" onClick={() => audition(p.geminiVoice, p.style)}>🔊 Koute</button>
                <button className="rounded-lg bg-[#0e5e4a] px-3 py-1.5 text-sm font-bold text-white" onClick={() => activate(p.geminiVoice)}>Aktive</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Vwa ou yo" sub={biz.activeVoiceId ? `aktif: ${biz.activeVoiceId}` : "okenn vwa aktif"}>
        {mine.length === 0 ? <p className="text-sm text-neutral-500">Ou poko kreye vwa. Dekri premye vwa w anwo a.</p> : mine.map((v) => (
          <div key={v.id} className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white p-3 text-sm">
            <span><b>{v.displayName}</b> <span className="text-neutral-400">({v.kind})</span><br /><span className="font-mono text-xs">{v.geminiVoice}</span></span>
            <span className="flex gap-2"><button className="rounded-lg border px-3 py-1.5 font-bold" onClick={() => audition(v.geminiVoice, v.style)}>🔊 Koute</button><button className="rounded-lg bg-[#0e5e4a] px-3 py-1.5 font-bold text-white" onClick={() => activate(v.geminiVoice)}>Aktive</button></span>
          </div>
        ))}
        <p className="mt-3 text-xs leading-relaxed text-neutral-500"><b>Pwochen:</b> klone vwa reyèl ou (anrejistre 10–30 segonn + fraz konsantman) ap disponib sou plan Pro. Gemini egzije konsantman vokal mèt vwa a.</p>
      </Card>
    </div>
  );
}

function TesteTab({ biz, reload }: { biz: Business; reload: () => Promise<void> }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [history, setHistory] = useState<{ role: string; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => { boxRef.current?.scrollTo({ top: 999999 }); }, [msgs]);
  const voice = biz.activeVoiceId || "Kore";
  async function speak(text: string) { if (!voiceOn) return; try { await playTTS(text, voice); } catch {} }
  async function start() {
    setMsgs([]); setHistory([]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId: biz.id, history: [], userText: "Bonjou" }) });
      const d = await res.json(); if (!res.ok) throw new Error(d.error);
      setMsgs([{ who: "ai", text: d.text }]); setHistory([{ role: "user", text: "Bonjou" }, { role: "model", text: d.rawText }]); speak(d.text);
    } catch (e) { setMsgs([{ who: "sys", text: "Erè: " + (e as Error).message }]); }
    finally { setSending(false); }
  }
  async function send(text: string) {
    const clean = text.trim(); if (!clean || sending) return;
    setInput(""); setMsgs((m) => [...m, { who: "user", text: clean }]); setSending(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId: biz.id, history, userText: clean }) });
      const d = await res.json(); if (!res.ok) throw new Error(d.error);
      setMsgs((m) => [...m, { who: "ai", text: d.text }]);
      setHistory((h) => [...h, { role: "user", text: clean }, { role: "model", text: d.rawText }]);
      if (d.booking) { setMsgs((m) => [...m, { who: "sys", text: `✅ Randevou anrejistre: ${d.booking.customerName} · ${d.booking.service} · ${d.booking.when}` }]); reload(); }
      speak(d.text);
    } catch (e) { setMsgs((m) => [...m, { who: "sys", text: "Erè: " + (e as Error).message }]); }
    finally { setSending(false); }
  }
  return (
    <Card title="Teste asistan an" sub={`vwa aktif: ${voice}`}>
      <div className="mb-3 flex flex-wrap gap-2">
        <button className="rounded-lg bg-[#0e5e4a] px-4 py-2 font-bold text-white" onClick={start} disabled={sending}>📞 Kòmanse apèl tès</button>
        <button className="rounded-lg border bg-white px-4 py-2 font-bold" onClick={() => setVoiceOn((v) => !v)}>{voiceOn ? "🔊 Vwa Gemini: ON" : "🔇 Vwa: OFF"}</button>
      </div>
      <div ref={boxRef} className="h-80 space-y-2 overflow-auto rounded-xl bg-[#fbf9f3] p-4">
        {msgs.length === 0 && <p className="text-sm text-neutral-500">Peze “Kòmanse apèl tès”. Asistan an ap salye w an Kreyòl epi l ap pale ak vwa ou chwazi a.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-xl p-3 text-sm leading-relaxed ${m.who === "user" ? "ml-auto bg-[#0e5e4a] text-white" : m.who === "sys" ? "mx-auto bg-amber-100 text-center" : "border bg-white"}`}>{m.text}</div>
        ))}
        {sending && <p className="text-sm text-neutral-400">… ap reponn</p>}
      </div>
      <div className="mt-3 flex gap-2">
        <input className={inputCls} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} placeholder="Ekri tankou yon kliyan… eg: Mwen ta renmen yon randevou demen a 3h" />
        <button className="rounded-lg bg-[#0e5e4a] px-4 font-bold text-white" onClick={() => send(input)} disabled={sending}>Voye</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Bonjou, mwen ta renmen pran yon randevou pou yon koupe cheve demen a 3h. Non mwen se Jean Pierre, telefòn mwen se 718-555-0142.", "Konbyen yon koupe cheve koute?", "Hello, I need to reschedule my appointment please.", "Mwen gen yon ijans, mwen bezwen pale ak yon moun toutswit."].map((q) => (
          <button key={q} className="rounded-full border bg-white px-3 py-1 text-xs font-bold" onClick={() => send(q)}>{q.slice(0, 42)}…</button>
        ))}
      </div>
    </Card>
  );
}

function RandevouTab({ bookings }: { bookings: Booking[] }) {
  return (
    <Card title="Randevou yo" sub="sa asistan an anrejistre">
      {bookings.length === 0 ? <p className="text-sm text-neutral-500">Pok gen randevou. Fè yon apèl tès epi pran yon randevou.</p> : bookings.map((b) => (
        <div key={b.id} className="mb-2 rounded-lg border bg-white p-3 text-sm"><b>{b.customerName || "—"}</b> · {b.service || "—"} · {b.when || "—"}<br /><span className="text-neutral-500">{b.phone || ""} · {new Date(b.createdAt).toLocaleString()}</span></div>
      ))}
    </Card>
  );
}

function PlanTab({ biz, saveBiz }: { biz: Business; saveBiz: (p: Partial<Business>) => Promise<void> }) {
  return (
    <Card title="Plan mwen" sub="Stripe ap konekte nan pwochen faz la">
      <div className="grid gap-3 md:grid-cols-3">
        {(Object.entries(PLAN_LIMITS) as [Business["plan"], (typeof PLAN_LIMITS)[keyof typeof PLAN_LIMITS]][]).map(([k, v]) => (
          <div key={k} className={`rounded-xl border p-4 ${biz.plan === k ? "border-[#0e5e4a] bg-emerald-50" : "bg-white"}`}>
            <b>{v.label}</b><p className="font-display text-2xl font-black">${v.price}/mwa</p>
            <ul className="mt-2 space-y-1 text-sm text-neutral-600"><li>{v.minutes} minit</li><li>{v.designedVoices} vwa dekri</li><li>{v.replicatedVoices} vwa klone</li><li>WhatsApp: {v.whatsapp ? "wi" : "non"}</li></ul>
            <button className="mt-3 rounded-lg bg-[#0e5e4a] px-3 py-1.5 text-sm font-bold text-white" onClick={() => saveBiz({ plan: k })}>{biz.plan === k ? "Plan aktyèl" : "Chwazi"}</button>
          </div>
        ))}
      </div>
    </Card>
  );
}

