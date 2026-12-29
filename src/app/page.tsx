import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="bg-[#17201c] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#e9a426] text-xl">🇭🇹</div>
            <div>
              <p className="font-display text-xl font-bold leading-none">Rele</p>
              <p className="text-xs text-emerald-100/70">Asistan Kreyòl pou biznis ou</p>
            </div>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="#pri" className="hidden sm:inline text-emerald-50/80 hover:text-white">Pri</Link>
            <Link href="/dashboard" className="rounded-lg bg-[#e9a426] px-4 py-2 font-bold text-[#231a00]">Kòmanse gratis</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#0e5e4a]">Resepsyonis IA · Kreyòl an premye</p>
            <h1 className="font-display mt-3 text-4xl font-black leading-tight sm:text-5xl">Pa janm rate yon apèl Kreyòl ankò.</h1>
            <p className="mt-4 text-lg leading-relaxed text-neutral-600">
              Rele reponn telefòn biznis ou an Kreyòl Ayisyen, pran randevou, reponn pri ak orè, epi pale sou WhatsApp — ak yon vwa ou menm ou kreye. Li chanje an Anglè oswa Franse lè kliyan an chanje lang.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard" className="rounded-lg bg-[#0e5e4a] px-5 py-3 font-bold text-white">Kreye asistan mwen an</Link>
              <Link href="/dashboard#vwa" className="rounded-lg border border-neutral-300 bg-white px-5 py-3 font-bold">🎙️ Kreye vwa pa w</Link>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-neutral-600">
              <li>✓ Mete biznis ou an 10 minit — san kòd</li>
              <li>✓ Vwa pèsonèl: dekri l oswa chwazi yon pèsonaj Kreyòl</li>
              <li>✓ Rezime vwa chak maten sou WhatsApp pou pwopriyetè a</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-[#e3ddd0] bg-[#fffdf8] p-5 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">Egzanp apèl</p>
            <div className="mt-4 space-y-3 text-sm leading-relaxed">
              <div className="max-w-[85%] rounded-xl rounded-bl-sm border bg-white p-3"><b>Asistan:</b> Bonjou! Ou rele Belle Coupe. Kijan m ka ede w jodi a?</div>
              <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-[#0e5e4a] p-3 text-white"><b>Kliyan:</b> Mwen ta renmen yon randevou samdi a 10h pou yon koupe.</div>
              <div className="max-w-[85%] rounded-xl rounded-bl-sm border bg-white p-3"><b>Asistan:</b> Pa gen pwoblèm! Ki non w, epi ki nimewo telefòn nou ka rele w?</div>
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-900">✅ Randevou anrejistre · Rezime voye bay pwopriyetè a</div>
            </div>
          </div>
        </div>
      </section>

      <section id="pri" className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="font-display text-2xl font-bold">Plan yo</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { n: "Starter", p: "$49/mwa", f: ["300 minit apèl", "1 vwa ou dekri", "Telefòn sèlman", "Pran randevou + mesaj"] },
            { n: "Pro", p: "$149/mwa", f: ["1,000 minit apèl", "3 vwa + 1 vwa klone", "Telefòn + WhatsApp vwa", "Rapèl anti no-show"] },
            { n: "Business", p: "$399/mwa", f: ["3,000 minit apèl", "10 vwa, plizyè lokal", "Rezime vwa chak maten", "Sipò priyorite an Kreyòl"] },
          ].map((x) => (
            <div key={x.n} className="rounded-xl border bg-[#fffdf8] p-5">
              <p className="font-bold">{x.n}</p><p className="font-display mt-1 text-3xl font-black">{x.p}</p>
              <ul className="mt-3 space-y-1 text-sm text-neutral-600">{x.f.map((f) => <li key={f}>• {f}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-neutral-500">Pri endikatif pou lansman. Telefoni (Twilio) ak Live an pwodiksyon ap ajoute nan pwochen faz la.</p>
      </section>
    </main>
  );
}
