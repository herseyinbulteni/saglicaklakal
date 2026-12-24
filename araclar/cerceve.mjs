// Hangi dış sayfaların site içindeki pencerede açılabildiğini ölçer, src/_data/cerceve.json dosyasına yazar.
// Yanıt vermeyen sitelerde önceki sonuç korunur.
import fs from "node:fs";
import { baglantilar } from "../lib/baglantilar.js";

const DOSYA = "src/_data/cerceve.json", onceki = new Set(JSON.parse(fs.readFileSync(DOSYA, "utf8")));
// Başlıkları izin verse de çerçeve içinde boş ya da bozuk açılan siteler (24 Aralık 2026’da Chrome ile denendi)
const OLMAZ = new Set([
  "doi.org", "pubmed.ncbi.nlm.nih.gov", "jmir.org", "ai.jmir.org", "mhealth.jmir.org", "drerictopol.com", "humanoid.itu.edu.tr", "softsensorslab.itu.edu.tr", "lhustek.com", "neyimvar.gov.tr", "samueli.ucla.edu", "uhds.saglik.gov.tr", "utsuygulama.saglik.gov.tr", "albert.health", "dayone.swiss", "depark.com", "gibtu.edu.tr", "acibademkulucka.com", "ec.europa.eu", "sdplatform.com",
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
await Promise.all(Array.from({ length: 24 }, async () => { while (kuyruk.length) await olc(kuyruk.shift()); }));
fs.writeFileSync(DOSYA, `${JSON.stringify(izinli.sort(), null, 1)}\n`);
console.log(`${toplam} bağlantının ${izinli.length} tanesi pencerede açılabiliyor.`);
if (sorunlu.length) console.log(`Kontrol edilmesi gerekenler:\n${sorunlu.join("\n")}`);
