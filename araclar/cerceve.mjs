// Hangi dış sayfaların site içindeki pencerede açılabildiğini ölçer, src/_data/cerceve.json dosyasına yazar.
// YouTube kanal kimliklerini ve makalelerin Europe PMC kayıtlarını da bulup src/_data/gomme.json dosyasına yazar.
// Yanıt vermeyen sitelerde önceki sonuç korunur.
import fs from "node:fs";
import { baglantilar } from "../lib/baglantilar.js";

const DOSYA = "src/_data/cerceve.json", onceki = new Set(JSON.parse(fs.readFileSync(DOSYA, "utf8")));
// Başlıkları izin verse de çerçeve içinde boş ya da bozuk açılan siteler (24 Aralık 2026’da Chrome ile denendi)
const OLMAZ = new Set([
  "doi.org", "pubmed.ncbi.nlm.nih.gov", "jmir.org", "ai.jmir.org", "mhealth.jmir.org", "albert.health", "dayone.swiss", "sdplatform.com",
]);
const izinli = [], sorunlu = [], kuyruk = baglantilar();
const toplam = kuyruk.length;
const olc = async ({ url, alan }) => {
  if (!url.startsWith("https:") || OLMAZ.has(alan)) return;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36", accept: "text/html", "accept-language": "tr,en" } });
    r.body?.cancel().catch(() => {});
    if (r.status === 404 || r.status === 410) return sorunlu.push(`${r.status} ${url}`);
    if (!r.ok) { if (onceki.has(url)) izinli.push(url); return; }
    const atalar = r.headers.get("content-security-policy")?.match(/frame-ancestors([^;]*)/i)?.[1];
    const acik = !r.headers.get("x-frame-options") && (atalar === undefined || /\s(\*|https:)(\s|$)/.test(atalar));
    if (acik && r.url.startsWith("https:") && /text\/html/.test(r.headers.get("content-type") ?? "")) izinli.push(url);
  } catch (e) { sorunlu.push(`${e.cause?.code ?? e.name} ${url}`); if (onceki.has(url)) izinli.push(url); }
};
// Kaynağın kendi sunduğu gösterim yolları
const GOMME = "src/_data/gomme.json", eskiGomme = fs.existsSync(GOMME) ? JSON.parse(fs.readFileSync(GOMME, "utf8")) : {}, gomme = {};
const gommeBul = async ({ url, alan }) => {
  const doi = url.match(/^https:\/\/doi\.org\/(.+)/)?.[1], pmid = url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/)?.[1];
  if (alan !== "youtube.com" && !doi && !pmid) return;
  try {
    if (alan === "youtube.com") {
      const kanal = (await (await fetch(url, { signal: AbortSignal.timeout(12000), headers: { "accept-language": "tr" } })).text()).match(/"externalId":"(UC[\w-]{22})"/)?.[1];
      if (kanal) gomme[url] = { kanal };
    } else {
      const sorgu = doi ? `DOI:"${decodeURIComponent(doi)}"` : `EXT_ID:${pmid} AND SRC:MED`;
      const k = (await (await fetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&query=${encodeURIComponent(sorgu)}`, { signal: AbortSignal.timeout(12000) })).json()).resultList?.result?.[0];
      // Tam metin yalnızca CC BY ya da CC0 lisanslı makalelerde gösterilir. NC ve ND lisanslılarda özet ve özgün sayfanın bağlantısı çıkar
      const acik = k?.isOpenAccess === "Y" && k.pmcid, tam = acik && /^cc( by|0)$/i.test(k.license ?? "");
      if (tam || k?.abstractText) gomme[url] = { kaynak: k.source, no: k.id, ...(tam ? { pmc: k.pmcid, lisans: k.license.toUpperCase() } : acik ? { acik: true } : {}) };
    }
  } catch { /* eski kayıt aşağıda korunur */ }
  if (!gomme[url] && eskiGomme[url]) gomme[url] = eskiGomme[url];
};
const gommeKuyruk = baglantilar();
await Promise.all(Array.from({ length: 6 }, async () => { while (gommeKuyruk.length) await gommeBul(gommeKuyruk.shift()); }));
fs.writeFileSync(GOMME, `${JSON.stringify(Object.fromEntries(Object.entries(gomme).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);
console.log(`${Object.keys(gomme).length} bağlantı için gömme kaydı bulundu.`);

// CC BY ve CC0 lisanslı makalelerin metni siteye alınır. Bu lisanslar atıfla yeniden yayınlamaya izin verir
fs.mkdirSync("src/makale", { recursive: true });
const metinler = Object.values(gomme).filter((k) => k.pmc && !fs.existsSync(`src/makale/${k.pmc}.xml`)).map((k) => k.pmc);
await Promise.all(Array.from({ length: 4 }, async () => { while (metinler.length) {
  const pmc = metinler.shift();
  try {
    const y = await fetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/${pmc}/fullTextXML`, { signal: AbortSignal.timeout(90000) }), x = await y.text();
    if (!y.ok || !x.trimEnd().endsWith("</article>")) throw new Error(y.status);
    fs.writeFileSync(`src/makale/${pmc}.xml`, x);
  } catch (e) { console.log(`Makale metni alınamadı, komutu yeniden çalıştırın: ${pmc} (${e.message})`); }
} }));

await Promise.all(Array.from({ length: 24 }, async () => { while (kuyruk.length) await olc(kuyruk.shift()); }));
fs.writeFileSync(DOSYA, `${JSON.stringify(izinli.sort(), null, 1)}\n`);
console.log(`${toplam} bağlantının ${izinli.length} tanesi pencerede açılabiliyor.`);
if (sorunlu.length) console.log(`Kontrol edilmesi gerekenler:\n${sorunlu.join("\n")}`);
