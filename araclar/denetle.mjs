// Derlenmiş siteyi (_site) ve haber dosyalarını denetler. Sorun varsa hata koduyla biter.
import fs from "node:fs";
import path from "node:path";
import kategoriler from "../src/_data/kategoriler.js";
import site from "../src/_data/site.js";

const SITE = "_site", HABER = "src/haberler", hatalar = [];
const hata = (yer, ne) => hatalar.push(`${yer}: ${ne}`);

// Haber dosyaları
const konular = new Set(kategoriler.map((k) => k.slug));
// Telif: fotoğraf yalnızca bu kaynaklardan ve bu lisanslarla alınabilir, künyesi eksik fotoğraf yayınlanmaz
const FOTO = "src/assets/foto", LISANS = {
  "Wikimedia Commons": [/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, /^(Kamu malı|CC0|CC BY \d\.\d)$/],
  Unsplash: [/^https:\/\/unsplash\.com\/photos\//, /^Unsplash lisansı$/],
  Pexels: [/^https:\/\/www\.pexels\.com\/photo\//, /^Pexels lisansı$/],
};
const fotolu = new Set();
let manset = 0;
for (const ad of fs.readdirSync(HABER).filter((a) => a.endsWith(".md"))) {
  const bas = fs.readFileSync(path.join(HABER, ad), "utf8").replace(/\r/g, "").match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (!/^[a-z0-9-]+\.md$/.test(ad)) hata(ad, "dosya adında yalnızca a-z, 0-9 ve - olabilir");
  if (!bas) { hata(ad, "üst bilgi (---) eksik"); continue; }
  const al = (k) => bas.match(new RegExp(`^${k}:[ \\t]*(.*)$`, "m"))?.[1].trim();
  for (const k of ["title", "ozet", "date", "kategori"]) if (!al(k)) hata(ad, `${k} eksik`);
  if (al("date") && Number.isNaN(Date.parse(al("date")))) hata(ad, "tarih okunamıyor");
  if (al("kategori") && !konular.has(al("kategori"))) hata(ad, `bilinmeyen kategori: ${al("kategori")}`);
  if (al("tur") !== "Rehber" && !/url:\s*"?https?:\/\//.test(bas)) hata(ad, "kaynak bağlantısı yok");
  for (const [, alinti] of fs.readFileSync(path.join(HABER, ad), "utf8").matchAll(/“([^”]+)”/g)) if (alinti.split(/\s+/).length > 30) hata(ad, `30 kelimeden uzun alıntı: ${alinti.slice(0, 60)}...`);
  manset += al("manset") === "true";
  const foto = bas.match(/^foto:\n((?:  .*(?:\n|$))+)/m)?.[1];
  if (/^foto:/m.test(bas) && !foto) hata(ad, "foto alanı okunamıyor");
  if (foto) {
    const f = (k) => foto.match(new RegExp(`^  ${k}:[ \\t]*"?(.*?)"?$`, "m"))?.[1], slug = ad.slice(0, -3), kural = LISANS[f("kaynak")];
    fotolu.add(`${slug}.jpg`).add(`${slug}-600.jpg`);
    for (const k of ["aciklama", "yazi", "yazar", "kaynak", "url", "lisans"]) if (!f(k)) hata(ad, `fotoğraf künyesinde ${k} eksik`);
    if (!/^(true|false)$/.test(f("temsili") ?? "")) hata(ad, "fotoğrafta temsili: true ya da false yazmalı");
    if (!kural) hata(ad, `izin verilmeyen fotoğraf kaynağı: ${f("kaynak")}`);
    else if (!kural[0].test(f("url") ?? "") || !kural[1].test(f("lisans") ?? "")) hata(ad, "fotoğrafın adresi ya da lisansı kaynağıyla uyuşmuyor");
    if (/^CC BY/.test(f("lisans") ?? "") && !/^https:\/\/creativecommons\.org\//.test(f("lisansUrl") ?? "")) hata(ad, "CC BY fotoğrafta lisans bağlantısı (lisansUrl) zorunlu");
    for (const x of [`${slug}.jpg`, `${slug}-600.jpg`]) if (!fs.existsSync(path.join(FOTO, x))) hata(ad, `fotoğraf dosyası yok: ${x}`);
  }
}
if (manset > 1) hata(HABER, `${manset} haberde manset: true var, en çok bir tane olmalı`);

for (const x of fs.readdirSync(FOTO)) if (!fotolu.has(x)) hata(`${FOTO}/${x}`, "künyesi olmayan fotoğraf");

// Girişimcilik kayıtları
const veri = (ad) => JSON.parse(fs.readFileSync(`src/_data/${ad}.json`, "utf8"));
for (const [bolum, liste] of Object.entries(veri("girisimcilik"))) for (const x of liste) {
  const yer = `girisimcilik.json, ${bolum}, ${x.ad ?? x.sirket}`;
  if (!/^https?:\/\//.test(x.url ?? "")) hata(yer, "bağlantı yok");
  if (!x.aciklama) hata(yer, "açıklama yok");
  if (bolum !== "raporlar" && (!x.ulke || !x.konular?.length || x.konular.some((k) => !konular.has(k)))) hata(yer, "ülke ya da konu eksik veya hatalı");
  if (bolum === "yatirimlar") for (const k of ["tarih", "tutar", "tur", "kaynak"]) if (!x[k]) hata(yer, `${k} eksik`);
  if (x.tarih && Number.isNaN(Date.parse(x.tarih))) hata(yer, "tarih okunamıyor");
}

if (site.analitik && !/^G-[A-Z0-9]+$/.test(site.analitik)) hata("site.js", "analitik G- ile başlayan ölçüm kimliği olmalı");

// Derlenmiş sayfalar
const sayfalar = new Map();
for (const f of fs.readdirSync(SITE, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  const yol = "/" + f.replaceAll("\\", "/").replace(/index\.html$/, "");
  const metin = fs.readFileSync(path.join(SITE, f), "utf8");
  sayfalar.set(yol, { metin, kimlik: new Set([...metin.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])) });
}
for (const y of ["/", "/haberler/", "/bilim/", "/uzmanlar/", "/kurumlar/", "/girisimcilik/", "/takvim/", "/yasal-uyari/", "/yapay-zeka-beyani/", "/gizlilik/", "/iletisim/"]) if (!sayfalar.has(y)) hata(y, "sayfa üretilmedi");
for (const [yol, { metin }] of sayfalar) {
  if (/\[object Object\]|>undefined<|>NaN</.test(metin)) hata(yol, "boş ya da bozuk değer basılmış");
  for (const [, ham] of metin.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
    const [once, capa] = ham.replaceAll("&amp;", "&").split("#"), hedef = decodeURIComponent(once.split("?")[0]) || yol;
    if (!sayfalar.has(hedef) && !fs.existsSync(path.join(SITE, hedef))) hata(yol, `kırık bağlantı ${ham}`);
    else if (capa && sayfalar.has(hedef) && !sayfalar.get(hedef).kimlik.has(decodeURIComponent(capa))) hata(yol, `olmayan bölüm ${ham}`);
  }
}
// Arama motorları: başlık, açıklama, asıl adres, şema ve site haritası
const coz = (s) => s?.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");
const harita = new Set([...fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)</g)].map((m) => m[1])), gorulen = new Map();
for (const [yol, { metin }] of sayfalar) {
  if (/^\/google[0-9a-f]+\.html$/.test(yol)) continue;
  const al = (re) => coz(metin.match(re)?.[1]), adres = site.url + yol;
  if ((metin.match(/<h1[\s>]/g) ?? []).length !== 1) hata(yol, "sayfada tam bir h1 olmalı");
  if (/name="robots" content="noindex/.test(metin)) { if (harita.has(adres)) hata(yol, "dizine kapalı sayfa site haritasında"); continue; }
  if (!harita.has(adres)) hata(yol, "site haritasında yok");
  if (al(/rel="canonical" href="([^"]+)"/) !== adres) hata(yol, "asıl adres (canonical) hatalı");
  const baslik = al(/<title>([^<]*)</), ozet = al(/name="description" content="([^"]*)"/);
  if (!baslik || baslik.length > 80) hata(yol, `başlık boş ya da 80 karakterden uzun (${baslik?.length})`);
  if (!ozet || ozet.length < 50 || ozet.length > 170) hata(yol, `açıklama 50-170 karakter olmalı (${ozet?.length})`);
  for (const x of [baslik, ozet]) { if (gorulen.has(x)) hata(yol, `${gorulen.get(x)} ile aynı başlık ya da açıklama`); gorulen.set(x, yol); }
  const resim = al(/property="og:image" content="([^"]+)"/)?.replace(site.url, "");
  if (!resim || !fs.existsSync(path.join(SITE, resim))) hata(yol, "paylaşım görseli yok");
  try {
    const kimlikler = new Set(), basvurular = [];
    const gez = (x) => { if (!x || typeof x !== "object") return; if (x["@id"]) (Object.keys(x).length === 1 ? basvurular.push(x["@id"]) : kimlikler.add(x["@id"])); Object.values(x).forEach(gez); };
    const veri = JSON.parse(metin.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    gez(veri);
    // Search Console, künyesi eksik fotoğrafı "Resim meta verisi" sorunu olarak bildirir
    const foto = veri["@graph"].flatMap((x) => x.image ?? []).find((x) => x.url?.includes("/assets/foto/"));
    if (metin.includes('class="haber-foto"') && !foto) hata(yol, "fotoğraf şemada yok");
    if (foto) for (const k of ["contentUrl", "creator", "creditText", "copyrightNotice", "license", "acquireLicensePage"]) if (!foto[k] || (/^(license|acquireLicensePage)$/.test(k) && !/^https:\/\//.test(foto[k]))) hata(yol, `fotoğrafın şemasında ${k} eksik`);
    for (const b of basvurular) if (!kimlikler.has(b)) hata(yol, `şemada olmayan kayda başvuru: ${b}`);
    if (/"undefined|undefinedEvent/.test(metin)) hata(yol, "şemada boş değer");
  } catch { hata(yol, "şema (JSON-LD) yok ya da okunamıyor"); }
}
// Tam metni gösterilecek makalenin kopyası sitede olmalı. Telif: yalnızca CC BY ve CC0 lisanslı makalenin kopyası durabilir
const kopyalar = new Set(fs.readdirSync(path.join(SITE, "makale")));
for (const k of Object.values(JSON.parse(fs.readFileSync("src/_data/gomme.json", "utf8")))) if (k.pmc) {
  kopyalar.delete(`${k.pmc}.xml`);
  if (!/^CC( BY|0)$/.test(k.lisans ?? "")) hata(`/makale/${k.pmc}.xml`, `${k.lisans} lisanslı makalenin kopyası yayınlanamaz`);
}
for (const f of kopyalar) hata(`/makale/${f}`, "kaydı olmayan makale kopyası, silin");
for (const f of fs.readdirSync(path.join(SITE, "makale"))) if (/creativecommons\.org\/licenses\/by-n[cd]/.test(fs.readFileSync(path.join(SITE, "makale", f), "utf8").match(/<permissions>[\s\S]*?<\/permissions>/)?.[0] ?? "")) hata(`/makale/${f}`, "makalenin kendi lisansı kopyalamaya izin vermiyor");
for (const k of Object.values(JSON.parse(fs.readFileSync("src/_data/gomme.json", "utf8")))) if (k.pmc && !fs.existsSync(path.join(SITE, "makale", `${k.pmc}.xml`))) hata(`/makale/${k.pmc}.xml`, "makale metni yok, npm run cerceve çalıştırın");
// Telif: lisansı izin vermeyen makalenin penceresinde yayıncının metni değil kendi yazımız olmalı
for (const [yol, { metin }] of sayfalar) if (yol.startsWith("/baglanti/")) {
  const veri = coz(metin.match(/data-okuyucu="([^"]+)"/)?.[1]);
  if (veri && !/"(pmc|bsky)":/.test(veri)) hata(yol, "lisansı bilinmeyen makale okuyucuda açılıyor");
  if (metin.includes("Makalenin sayfasını aç") && !metin.includes('class="metin"')) hata(yol, "makaleyi anlatan kendi yazımız yok: etki.json kaydı ya da haber ekleyin");
}
// Her dış bağlantı pencerede açılmalı
for (const [yol, { metin }] of sayfalar) for (const [a] of metin.replace(/<noscript>[\s\S]*?<\/noscript>/g, "").matchAll(/<a [^>]*href="https?:[^>]*>/g)) {
  if (a.includes("data-disari")) continue;
  const p = a.match(/data-pencere="([^"]+)"/)?.[1];
  if (!p) hata(yol, `pencerede açılmayan dış bağlantı: ${a.slice(0, 140)}. lib/baglantilar.js bu bağlantıyı bulamıyor`);
  else if (!sayfalar.has(p)) hata(yol, `bağlantı sayfası üretilmedi: ${p}`);
}
// İçerik sayfalarında kendi adresini paylaşan düğmeler olmalı: haberde başta ve sonda, liste ve bağlantı sayfalarında bir kez
for (const [yol, { metin }] of sayfalar) {
  const beklenen = /^\/haber\//.test(yol) ? 2 : /^\/(baglanti|konu)\//.test(yol) || /^\/(haberler|bilim|yapay-zeka-ve-saglik|uzmanlar|kaynaklar|kurumlar|girisimcilik|takvim|rehberler|sozluk)\/$/.test(yol) ? 1 : 0;
  const adresler = [...metin.matchAll(/data-paylas="([^"]+)"/g)].map((m) => m[1]);
  if (adresler.length !== beklenen) hata(yol, `${beklenen} paylaşım düğmesi grubu olmalı, ${adresler.length} var`);
  if (adresler.some((a) => a !== site.url + yol)) hata(yol, "paylaşım düğmesi başka bir adresi paylaşıyor");
  if (beklenen) for (const ag of ["wa.me/?text=", "x.com/intent/post?", "facebook.com/sharer/", "linkedin.com/sharing/", "t.me/share/"]) if (!metin.includes(ag)) hata(yol, `paylaşım bağlantısı eksik: ${ag}`);
}
// Analytics yalnızca onay.js üzerinden yüklenebilir, yoksa ölçümü kapatanlarda da çalışır
for (const [yol, { metin }] of sayfalar) if (/googletagmanager|google-analytics/.test(metin)) hata(yol, "Analytics onay.js dışında yükleniyor, ölçümü kapatanlarda da çalışır");
// Site reklamsızdır. Ticari kullanım fotoğraf ve makale lisanslarını etkiler, bu yüzden reklam kodu yayını durdurur
const REKLAM = /adsbygoogle|googlesyndication|doubleclick\.net|googletagservices|adservice\.google|taboola\.com|outbrain\.com|criteo\.(com|net)|amazon-adsystem|mgid\.com|adnxs\.com|admatic\.|rel="[^"]*sponsored|class="[^"]*\b(reklam|sponsor|ad-slot|advert)\b/i;
const UYARI = "reklam ya da sponsor kodu var. Site reklamsızdır: eklemeden önce depo sahibini telif konusunda uyarın ve onayını alın";
for (const [yol, { metin }] of sayfalar) {
  if (REKLAM.test(metin)) hata(yol, UYARI);
  if (/<script[^>]+src="(https?:)?\/\//i.test(metin)) hata(yol, "dışarıdan betik yükleniyor, reklam ya da izleme kodu olabilir. Depo sahibinin onayı gerekir");
}
for (const f of fs.readdirSync(path.join(SITE, "assets")).filter((f) => f.endsWith(".js"))) if (REKLAM.test(fs.readFileSync(path.join(SITE, "assets", f), "utf8"))) hata(`/assets/${f}`, UYARI);
if (fs.existsSync(path.join(SITE, "ads.txt"))) hata("/ads.txt", UYARI);
JSON.parse(fs.readFileSync(path.join(SITE, "arama.json"), "utf8"));

for (const h of new Set(hatalar)) console.error(`${process.env.GITHUB_ACTIONS ? "::error::" : "HATA "}${h}`);
console.log(`${sayfalar.size} sayfa denetlendi, ${new Set(hatalar).size} sorun bulundu.`);
process.exit(hatalar.length ? 1 : 0);
