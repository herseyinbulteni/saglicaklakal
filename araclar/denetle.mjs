// Derlenmiş siteyi (_site) ve haber dosyalarını denetler. Sorun varsa hata koduyla biter.
import fs from "node:fs";
import path from "node:path";
import kategoriler from "../src/_data/kategoriler.js";
import site from "../src/_data/site.js";

const SITE = "_site", HABER = "src/haberler", hatalar = [];
const hata = (yer, ne) => hatalar.push(`${yer}: ${ne}`);

// Haber dosyaları
const konular = new Set(kategoriler.map((k) => k.slug));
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
  manset += al("manset") === "true";
}
if (manset > 1) hata(HABER, `${manset} haberde manset: true var, en çok bir tane olmalı`);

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
// Her dış bağlantı pencerede açılmalı
for (const [yol, { metin }] of sayfalar) for (const [a] of metin.replace(/<noscript>[\s\S]*?<\/noscript>/g, "").matchAll(/<a [^>]*href="https?:[^>]*>/g)) {
  if (a.includes("data-disari")) continue;
  const p = a.match(/data-pencere="([^"]+)"/)?.[1];
  if (!p) hata(yol, `pencerede açılmayan dış bağlantı: ${a.slice(0, 140)}. lib/baglantilar.js bu bağlantıyı bulamıyor`);
  else if (!sayfalar.has(p)) hata(yol, `bağlantı sayfası üretilmedi: ${p}`);
}
// Analytics yalnızca onay betiği üzerinden yüklenebilir
for (const [yol, { metin }] of sayfalar) if (/googletagmanager|google-analytics/.test(metin)) hata(yol, "Analytics onay beklemeden yükleniyor");
JSON.parse(fs.readFileSync(path.join(SITE, "arama.json"), "utf8"));

for (const h of new Set(hatalar)) console.error(`${process.env.GITHUB_ACTIONS ? "::error::" : "HATA "}${h}`);
console.log(`${sayfalar.size} sayfa denetlendi, ${new Set(hatalar).size} sorun bulundu.`);
process.exit(hatalar.length ? 1 : 0);
