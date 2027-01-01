import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { Resvg } from "@resvg/resvg-js";
import kategoriler from "./src/_data/kategoriler.js";
import { kapak } from "./lib/kapak.js";
import { fotoEtiketi } from "./lib/foto.js";
import { adres, baglantilar } from "./lib/baglantilar.js";
import { paylas } from "./lib/paylas.js";
import { sema, yol } from "./lib/sema.js";

export default function (cfg) {
  cfg.addPlugin(HtmlBasePlugin);
  cfg.addPassthroughCopy("src/assets");
  cfg.addPassthroughCopy("src/makale");
  // Google Search Console sahiplik dosyası, silinirse doğrulama düşer
  cfg.addPassthroughCopy({ "src/kok": "/" });
  cfg.ignores.add("src/kok/**");
  cfg.addWatchTarget("./lib/");

  // Dosya değişince adresi de değişir; tarayıcı yeni sayfayı eski stille açamaz
  cfg.addFilter("surum", (adres) => `${adres}?v=${createHash("sha1").update(fs.readFileSync(path.join("src", adres), "utf8").replace(/\r/g, "")).digest("hex").slice(0, 10)}`);

  let hepsi = [];
  cfg.addCollection("haberler", (api) => {
    hepsi = api.getFilteredByGlob("src/haberler/*.md").sort((a, b) => b.date - a.date);
    return hepsi;
  });

  // Fotoğrafı olan haberde fotoğraf, olmayanda çizim
  cfg.addShortcode("kapak", (h, boy, hemen) => (h.data.foto ? fotoEtiketi(h.data.foto, h.fileSlug, { boy, hemen }) : kapak(h.data.cizim, h.data.kategori, h.fileSlug)));
  cfg.addShortcode("haberFoto", (foto, slug) => fotoEtiketi(foto, slug, { alt: foto.aciklama, boy: "(max-width: 760px) 100vw, 704px", hemen: true }));
  cfg.addShortcode("paylas", paylas);
  cfg.addFilter("kategori", (slug) => kategoriler.find((k) => k.slug === slug));
  cfg.addFilter("konuda", (liste, slug, n) => liste.filter((x) => x.konular?.includes(slug)).slice(0, n));
  // Kısa listelerde yetkililer başta durur ama uzmanlara da yer kalır
  cfg.addFilter("resmi", (liste, evet) => liste.filter((x) => !!x.resmi === evet));
  cfg.addFilter("kisiSec", (liste, n, yetkili) => [...liste.filter((x) => x.resmi).slice(0, yetkili), ...liste.filter((x) => !x.resmi)].slice(0, n));
  cfg.addFilter("terimde", (liste, slug) => liste.filter((x) => x.konu === slug));
  cfg.addFilter("grupla", (liste, alan) => {
    const g = new Map();
    for (const x of liste) g.set(x[alan], [...(g.get(x[alan]) ?? []), x]);
    return [...g].map(([ad, ogeler]) => ({ ad, ogeler }));
  });
  cfg.addFilter("yonde", (liste, yon, n) => liste.filter((x) => x.yon === yon).slice(0, n));
  cfg.addFilter("bilim", (liste) => liste.filter((h) => h.data.bilim));
  cfg.addFilter("rehber", (liste) => liste.filter((h) => h.data.tur === "Rehber"));
  cfg.addFilter("guncel", (liste) => liste.filter((h) => h.data.tur !== "Rehber"));
  cfg.addFilter("adsiz", (liste, urller) => liste.filter((h) => !urller.includes(h.url)));
  cfg.addFilter("adresler", (liste) => liste.map((h) => h.url));
  cfg.addFilter("adres", adres);
  cfg.addFilter("basharf", (ad) => ad.replace(/\b(Prof|Doç|Dr|Uzm|Öğr|Üyesi)\.?\s*/g, "").split(/\s+/).filter(Boolean).map((p) => p[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toLocaleUpperCase("tr"));
  const gun = (d, o) => new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...o }).format(new Date(d));
  cfg.addFilter("aralik", (e) => {
    const ayni = e.baslangic === e.bitis, ay = e.baslangic.slice(0, 7) === e.bitis.slice(0, 7);
    if (ayni) return gun(e.baslangic, { day: "numeric", month: "long" });
    return ay ? `${gun(e.baslangic, { day: "numeric" })}-${gun(e.bitis, { day: "numeric", month: "long" })}` : `${gun(e.baslangic, { day: "numeric", month: "long" })} - ${gun(e.bitis, { day: "numeric", month: "long" })}`;
  });
  cfg.addFilter("gunAy", (d) => gun(d, { day: "numeric", month: "long", year: "numeric" }));
  cfg.addFilter("aylar", (liste) => {
    const g = new Map();
    for (const e of [...liste].sort((a, b) => a.baslangic.localeCompare(b.baslangic))) {
      const ad = gun(e.baslangic, { month: "long", year: "numeric" });
      g.set(ad, [...(g.get(ad) ?? []), e]);
    }
    return [...g].map(([ad, ogeler]) => ({ ad, ogeler }));
  });
  cfg.addFilter("yerde", (liste, yer) => liste.filter((x) => (x.ulke === "Türkiye") === (yer === "turkiye")));
  cfg.addFilter("yeniden", (liste) => [...liste].sort((a, b) => b.tarih.localeCompare(a.tarih)));
  cfg.addFilter("girisimci", (liste) => liste.filter((e) => e.girisim).sort((a, b) => a.baslangic.localeCompare(b.baslangic)));
  cfg.addFilter("ayYil", (d) => gun(d, { month: "long", year: "numeric" }));
  cfg.addFilter("icsGun", (d, ek = 0) => new Date(Date.parse(d) + ek * 864e5).toISOString().slice(0, 10).replace(/-/g, ""));
  cfg.addFilter("icsMetin", (s) => s.replace(/([\\;,])/g, "\\$1"));
  cfg.addFilter("kategoride", (liste, slug) => liste.filter((h) => h.data.kategori === slug));
  // Yazının kendisinden sonra gelenler, sona varınca baştan: eski yazılara da bağlantı gider
  cfg.addFilter("komsu", (liste, url, n) => { const i = liste.findIndex((h) => h.url === url); return [...liste.slice(i + 1), ...liste.slice(0, i)].slice(0, n); });
  cfg.addFilter("sonGunler", (liste, n) => liste.filter((h) => Date.now() - h.date < n * 864e5));
  cfg.addFilter("ilk", (liste, n) => liste.slice(0, n));
  cfg.addFilter("concat", (a, b) => [...a, ...b]);
  cfg.addFilter("atla", (liste, n) => liste.slice(n));
  cfg.addFilter("oneCikan", (liste) => liste.find((h) => h.data.manset) ?? liste[0]);
  cfg.addFilter("tarih", (d) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date(d)));
  // Arama sonuçları için: şema, gezinme yolu, başlık ve site haritası
  cfg.addShortcode("sema", function () { return sema(this.ctx); });
  cfg.addShortcode("gezinme", function () { return `<nav class="yol" aria-label="Gezinme yolu"><ol>${yol(this.ctx).slice(0, -1).map((a) => `<li><a href="${a.url}">${a.ad}</a></li>`).join("")}</ol></nav>`; });
  // Google uzun başlıkları keser, uzun haber başlığına site adı eklenmez
  cfg.addFilter("sayfaBasligi", (ad, siteAd) => (`${ad} | ${siteAd}`.length > 65 ? ad : `${ad} | ${siteAd}`));
  cfg.addFilter("dizinde", (liste) => liste.filter((s) => s.outputPath?.endsWith(".html") && !s.data.dizinDisi).sort((a, b) => a.url.localeCompare(b.url)));
  cfg.addFilter("sonDegisen", (liste, konu) => new Date(Math.max(...liste.filter((h) => !konu || h.data.kategori === konu).map((h) => new Date(h.data.guncelleme ?? h.date)))));
  // Pencerede açılamayan kaynaklar: o kaynağa dayanan yazımız ya da aynı konudaki haberler
  cfg.addFilter("etkiBul", (liste, b) => liste.find((e) => e.url === b.url));
  cfg.addFilter("yaziBul", (liste, b) => liste.find((h) => h.url === b.yerler[0]?.url));
  cfg.addFilter("yakinHaber", (liste, konular) => liste.filter((h) => h.data.tur !== "Rehber" && konular.includes(h.data.kategori)).slice(0, 3));
  cfg.addFilter("iso", (d) => new Date(d).toISOString());
  cfg.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));

  // Dış bağlantılara pencerede açılacak sayfanın adresini ekler. Asıl adres href içinde kalır.
  let pencereler = new Map();
  cfg.on("eleventy.before", () => { pencereler = new Map(baglantilar().map((b) => [b.url, b.sayfa])); });
  cfg.addTransform("pencere", function (icerik) {
    if (!this.page.outputPath?.endsWith(".html")) return icerik;
    return icerik.replace(/<a (?![^>]*data-disari)([^>]*?)href="(https?:[^"]+)"/g, (tam, once, url) => {
      const sayfa = pencereler.get(url.replaceAll("&amp;", "&"));
      return sayfa ? `<a ${once}href="${url}" data-pencere="${sayfa}"` : tam;
    });
  });

  // Sosyal medyada paylaşım için her habere PNG kapak, tarayıcı ve arama sonuçları için PNG simge
  cfg.on("eleventy.after", ({ directories }) => {
    const simge = fs.readFileSync("src/assets/simge.svg", "utf8");
    for (const n of [96, 180, 192, 512]) fs.writeFileSync(path.join(directories.output, `simge-${n}.png`), new Resvg(simge, { fitTo: { mode: "width", value: n } }).render().asPng());
    const klasor = path.join(directories.output, "paylasim");
    fs.mkdirSync(klasor, { recursive: true });
    for (const h of hepsi) {
      const svg = kapak(h.data.cizim, h.data.kategori, h.fileSlug).replace("<svg ", '<svg width="1200" height="630" ');
      fs.writeFileSync(path.join(klasor, `${h.fileSlug}.png`), new Resvg(svg).render().asPng());
    }
  });

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: false, htmlTemplateEngine: "njk" };
}
