// Sitedeki bütün dış bağlantıların listesi. Her birine /baglanti/... altında paylaşılabilir bir adres verir.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

export const adres = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const veri = (ad) => JSON.parse(fs.readFileSync(`src/_data/${ad}.json`, "utf8"));
const oku = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "");
const kisalt = (s, n) => (s.length <= n ? s : s.slice(0, n).replace(/-[^-]*$/, ""));

export function baglantilar() {
  const liste = new Map(), izinli = new Set(veri("cerceve"));
  const ekle = (url, ad, metin, yer, yerUrl) => {
    if (!url) return;
    if (!liste.has(url)) {
      // Sondaki kısa kod adresten üretilir, ad çakışsa da paylaşılan adres değişmez
      const slug = `${kisalt(adres(ad), 60)}-${createHash("sha1").update(url).digest("hex").slice(0, 5)}`;
      liste.set(url, { url, ad, metin, slug, sayfa: `/baglanti/${slug}/`, alan: new URL(url).hostname.replace(/^www\./, ""), cerceve: izinli.has(url), yerler: [] });
    }
    const { yerler } = liste.get(url);
    if (yerler.length < 3 && !yerler.some((y) => y.url === yerUrl)) yerler.push({ ad: yer, url: yerUrl });
  };

  for (const x of veri("kurumlar")) {
    ekle(x.url, x.ad, x.aciklama, "Kurumlar", "/kurumlar/");
    for (const s of x.sosyal ?? []) ekle(s.url, `${x.ad}: ${s.tur}`, x.aciklama, "Kurumlar", "/kurumlar/");
  }
  for (const x of veri("yayinlar")) {
    ekle(x.url, x.ad, x.aciklama, "Kaynaklar", "/kaynaklar/");
    for (const s of x.sosyal ?? []) ekle(s.url, `${x.ad}: ${s.tur}`, x.aciklama, "Kaynaklar", "/kaynaklar/");
  }
  for (const x of veri("uzmanlar")) for (const b of x.baglantilar) ekle(b.url, `${x.ad}: ${b.tur}`, `${x.unvan}. ${x.neden}`, `Kimi takip etmeli: ${x.ad}`, `/uzmanlar/#${adres(x.ad)}`);
  for (const x of veri("etkinlikler")) ekle(x.url, x.ad, x.aciklama, "Etkinlik takvimi", "/takvim/");
  const g = veri("girisimcilik");
  for (const x of [...g.girisimler, ...g.kumeler, ...g.programlar, ...g.raporlar]) ekle(x.url, x.ad, x.aciklama, "Sağlık girişimciliği", "/girisimcilik/");
  for (const x of g.yatirimlar) ekle(x.url, `${x.sirket}: ${x.tutar}`, `${x.aciklama} Kaynak: ${x.kaynak}.`, "Sağlık girişimciliği: yatırımlar", "/girisimcilik/#yatirimlar");
  for (const x of veri("etki")) ekle(x.url, x.calisma, x.bulgu, x.baslik, `/yapay-zeka-ve-saglik/#${adres(x.baslik)}`);

  // Haberler: kaynak listesi ve metin içindeki bağlantılar
  for (const f of fs.readdirSync("src/haberler").filter((f) => f.endsWith(".md"))) {
    const s = oku(path.join("src/haberler", f)), baslik = s.match(/^title:\s*"?(.*?)"?$/m)?.[1], url = `/haber/${f.slice(0, -3)}/`;
    const metin = `“${baslik}” başlıklı yazının kaynağı.`;
    for (const [, ad, u] of s.matchAll(/\{ ad: "([^"]+)", url: "([^"]+)" \}/g)) ekle(u, ad, metin, baslik, url);
    for (const [, ad, u] of s.matchAll(/\[([^\]]+)\]\((https?:[^)]+)\)/g)) ekle(u, ad, metin, baslik, url);
  }
  // Sayfa metinlerinin içindeki bağlantılar
  for (const f of fs.readdirSync("src").filter((f) => /\.(njk|md)$/.test(f))) {
    const s = oku(path.join("src", f)).replace(/<noscript>[\s\S]*?<\/noscript>/g, ""), baslik = s.match(/^title:\s*(.*)$/m)?.[1], url = s.match(/^permalink:\s*(\/\S*)$/m)?.[1];
    if (!baslik || !url) continue;
    const metin = `“${baslik}” sayfasında geçen bağlantı.`;
    for (const [, u, ad] of s.matchAll(/<a href="(https?:[^"{]+)"[^>]*>([^<]+)<\/a>/g)) ekle(u, new URL(u).hostname.replace(/^www\./, "") + ": " + ad, metin, baslik, url);
    for (const [, ad, u] of s.matchAll(/\[([^\]]+)\]\((https?:[^)]+)\)/g)) ekle(u, ad, metin, baslik, url);
  }
  return [...liste.values()];
}
