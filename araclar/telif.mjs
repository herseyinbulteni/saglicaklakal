// Telif denetimi: yayından önce çalıştırılır. Sorun varsa hata koduyla biter.
//   npm run telif             main dalına göre değişen haberler, liste kayıtları ve fotoğraflar
//   npm run telif -- --hepsi  sitedeki bütün içerik
// 1) Metni kaynak sayfasıyla karşılaştırır: art arda aynı kelimeler ve toplam örtüşme.
// 2) Wikimedia Commons fotoğraflarının lisansını dosya sayfasından yeniden okur.
// Otomatik bakılamayanları "GÖZLE BAK" diye listeler. Bu liste bitmeden yayınlanmaz.
// Çeviri benzerliğini ölçemez: yabancı kaynakta metnin cümle cümle çeviri olmadığına ayrıca bakılır.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const HEPSI = process.argv.includes("--hepsi"), SIRA = 6, ENCOK_DIZI = 10, ENCOK_ORAN = 0.15;
const LISTELER = ["etki", "etkinlikler", "girisimcilik", "kurumlar", "uzmanlar", "yayinlar"];
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const TEMEL = git("merge-base", "HEAD", "origin/main").trim();
if (!HEPSI && !TEMEL) { console.error("origin/main bulunamadı, önce git fetch çalıştırın."); process.exit(2); }
const sorunlar = [], gozle = [];
const kelimeler = (s) => s.replaceAll("İ", "i").replaceAll("I", "ı").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const varlik = { amp: "&", quot: '"', apos: "'", nbsp: " ", lt: "<", gt: ">", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", uuml: "ü", Uuml: "Ü", ouml: "ö", Ouml: "Ö", ccedil: "ç", Ccedil: "Ç" };
const coz = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, x) => String.fromCodePoint(x)).replace(/&(\w+);/g, (a, x) => varlik[x] ?? a);
// Tırnak içindeki kısa alıntı serbesttir, karşılaştırmada bölücü sayılır
const yalin = (s) => s.replace(/\]\([^)]*\)/g, "]").replace(/“[^”]{1,200}”/g, " ¦ ");

// Denetlenecek metinler
const isler = [], fotolar = [];
for (const ad of fs.readdirSync("src/haberler").filter((f) => f.endsWith(".md"))) {
  const s = fs.readFileSync(`src/haberler/${ad}`, "utf8").replace(/\r/g, "");
  if (!HEPSI && git("show", `${TEMEL}:src/haberler/${ad}`).replace(/\r/g, "") === s) continue;
  const [, bas, govde] = s.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!bas) { sorunlar.push(`${ad}: üst bilgi okunamadı`); continue; }
  const al = (k, on = "") => bas.match(new RegExp(`^${on}${k}:[ \\t]*"?(.*?)"?$`, "m"))?.[1];
  isler.push({ yer: ad, metin: `${al("title")} ¦ ${al("ozet")} ¦ ${govde}`, adresler: [...bas.matchAll(/\{ ad: "[^"]+", url: "([^"]+)" \}/g)].map((m) => m[1]) });
  if (/^foto:/m.test(bas)) fotolar.push({ yer: ad, kaynak: al("kaynak", "  "), url: al("url", "  "), lisans: al("lisans", "  "), yazar: al("yazar", "  ") });
}
for (const d of LISTELER) {
  const duzle = (v) => (Array.isArray(v) ? v : Object.values(v).flat()), dosya = `src/_data/${d}.json`;
  const eski = HEPSI ? new Set() : new Set(duzle(JSON.parse(git("show", `${TEMEL}:${dosya}`) || "[]")).map((x) => JSON.stringify(x)));
  for (const x of duzle(JSON.parse(fs.readFileSync(dosya, "utf8")))) {
    if (eski.has(JSON.stringify(x))) continue;
    const metin = [x.aciklama, x.bulgu, x.sinir, x.neden].filter(Boolean).join(" ¦ "), adresler = [x.url, ...(x.baglantilar ?? []).map((b) => b.url)].filter(Boolean);
    if (metin) isler.push({ yer: `${d}.json, ${x.ad ?? x.sirket ?? x.baslik}`, metin, adresler });
  }
}

// Kaynak sayfaları
const onbellek = new Map();
const sayfa = (url) => {
  if (!onbellek.has(url)) onbellek.set(url, (async () => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36", accept: "text/html", "accept-language": "tr,en" } });
      if (!r.ok || !/html/.test(r.headers.get("content-type") ?? "")) { r.body?.cancel().catch(() => {}); return null; }
      const ham = Buffer.from(await r.arrayBuffer()), kod = (r.headers.get("content-type").match(/charset=([\w-]+)/i) ?? ham.toString("latin1", 0, 3000).match(/charset=["']?([\w-]+)/i))?.[1] ?? "utf-8";
      const k = kelimeler(coz(new TextDecoder(kod).decode(ham).replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")));
      return k.length < 80 ? null : k;
    } catch { return null; }
  })());
  return onbellek.get(url);
};
const karsilastir = (metin, kaynak) => {
  const diziler = new Set();
  for (let i = 0; i + SIRA <= kaynak.length; i++) diziler.add(kaynak.slice(i, i + SIRA).join(" "));
  let toplam = 0, ortak = 0, enUzun = [];
  for (const parca of metin.split(/¦|\n/)) {
    const k = kelimeler(parca), isaret = new Uint8Array(k.length);
    toplam += k.length;
    for (let i = 0; i + SIRA <= k.length; i++) if (diziler.has(k.slice(i, i + SIRA).join(" "))) isaret.fill(1, i, i + SIRA);
    let bas = -1;
    for (let i = 0; i <= k.length; i++) {
      if (isaret[i]) { ortak++; if (bas < 0) bas = i; } else if (bas >= 0) { if (i - bas > enUzun.length) enUzun = k.slice(bas, i); bas = -1; }
    }
  }
  return { oran: ortak / Math.max(1, toplam), enUzun };
};
const kuyruk = [...isler];
let okunan = 0;
await Promise.all(Array.from({ length: 16 }, async () => { while (kuyruk.length) {
  const { yer, metin, adresler } = kuyruk.shift(), kapali = [];
  for (const url of adresler) {
    const k = await sayfa(url);
    if (!k) { kapali.push(url); continue; }
    okunan++;
    const { oran, enUzun } = karsilastir(yalin(metin), k);
    if (enUzun.length >= ENCOK_DIZI) sorunlar.push(`${yer}: ${enUzun.length} kelime kaynakla birebir aynı: "${enUzun.join(" ")}" (${url})`);
    // Kısa açıklamalarda ad ve sayılar oranı yanıltır
    if (oran > ENCOK_ORAN && kelimeler(metin).length >= 60) sorunlar.push(`${yer}: metnin yüzde ${Math.round(oran * 100)}'i kaynakla ortak (${url})`);
  }
  for (const u of kapali) gozle.push(`metin: ${yer} ile ${u}`);
} }));

// Fotoğraflar
const commons = fotolar.filter((f) => f.kaynak === "Wikimedia Commons");
for (const f of fotolar) if (f.kaynak !== "Wikimedia Commons") gozle.push(`fotoğraf lisansı: ${f.yer}, ${f.yazar}, ${f.url}`);
for (let i = 0; i < commons.length; i += 40) {
  const grup = commons.slice(i, i + 40), ad = (f) => decodeURIComponent(f.url.split("/wiki/")[1]).replaceAll("_", " ");
  try {
    const r = await fetch("https://commons.wikimedia.org/w/api.php", { method: "POST", signal: AbortSignal.timeout(20000), headers: { "user-agent": "telif-denetimi/1.0", "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "imageinfo", iiprop: "extmetadata", iiextmetadatafilter: "LicenseShortName", titles: grup.map(ad).join("|") }) });
    if (!r.ok) throw new Error(r.status);
    const kayit = new Map((await r.json()).query.pages.map((p) => [p.title, p.missing ? "silinmiş" : p.imageinfo?.[0].extmetadata?.LicenseShortName?.value ?? "belirsiz"]));
    for (const f of grup) {
      const l = kayit.get(ad(f)) ?? "belirsiz", serbest = /^(public domain|pd\b|no restrictions|cc0)/i.test(l);
      if (!serbest && !/^CC BY \d\.\d$/.test(l)) sorunlar.push(`${f.yer}: Commons'taki lisans "${l}", yalnızca kamu malı, CC0 ve CC BY kullanılabilir (${f.url})`);
      else if (serbest ? !/^(Kamu malı|CC0)$/.test(f.lisans) : l !== f.lisans) sorunlar.push(`${f.yer}: künyede "${f.lisans}", Commons'ta "${l}" yazıyor (${f.url})`);
    }
  } catch (e) { for (const f of grup) gozle.push(`fotoğraf lisansı (Commons yanıt vermedi, ${e.message}): ${f.yer}, ${f.url}`); }
}

for (const g of gozle.sort()) console.log(`GÖZLE BAK  ${g}`);
for (const s of sorunlar.sort()) console.error(`TELİF  ${s}`);
console.log(`${isler.length} metin, ${fotolar.length} fotoğraf denetlendi. ${okunan} kaynak karşılaştırıldı, ${gozle.length} madde gözle bakılacak, ${sorunlar.length} sorun bulundu.`);
process.exitCode = sorunlar.length ? 1 : 0;
