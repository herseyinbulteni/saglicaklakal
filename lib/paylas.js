// Sosyal medyada paylaşım düğmeleri. Yalnızca bağlantıdır, sosyal ağlardan betik ya da izleme kodu yüklenmez.
import { createHash } from "node:crypto";
import fs from "node:fs";
import site from "../src/_data/site.js";

const e = encodeURIComponent;
export const AGLAR = [
  ["whatsapp", "WhatsApp", "#128c4b", (u, b) => `https://wa.me/?text=${e(`${b}\n${u}`)}`],
  ["x", "X", "#000", (u, b) => `https://x.com/intent/post?text=${e(b)}&url=${e(u)}`],
  ["facebook", "Facebook", "#0866ff", (u) => `https://www.facebook.com/sharer/sharer.php?u=${e(u)}`],
  ["linkedin", "LinkedIn", "#0a66c2", (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${e(u)}`],
  ["telegram", "Telegram", "#1c84bd", (u, b) => `https://t.me/share/url?url=${e(u)}&text=${e(b)}`],
  ["eposta", "E-posta", null, (u, b) => `mailto:?subject=${e(b)}&body=${e(`${b}\n${u}`)}`],
];
const kac = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const simgeler = () => `/assets/paylas.svg?v=${createHash("sha1").update(fs.readFileSync("src/assets/paylas.svg", "utf8").replace(/\r/g, "")).digest("hex").slice(0, 10)}`;

// kip: "kisa" yalnızca simge, "uzun" simge ve ad, "acilir" kaynak penceresindeki açılır liste
export function paylas(baslik, yol, kip = "kisa") {
  // Liste sayfasının adı tek başına anlatmaz, yanına site adı eklenir
  if (!/^\/(haber|baglanti)\//.test(yol)) baslik += ` | ${site.ad}`;
  const url = site.url + yol, dosya = simgeler();
  const ic = (id, ad) => `<svg width="20" height="20" fill="currentColor" aria-hidden="true"><use href="${dosya}#${id}"/></svg><span>${ad}</span>`;
  const ag = AGLAR.filter(([id]) => kip !== "kisa" || id !== "eposta").map(([id, ad, renk, adresi]) =>
    `<li><a href="${kac(adresi(url, baslik))}"${id === "eposta" ? "" : ' target="_blank"'} rel="noopener" data-disari title="${ad}"${renk ? ` style="--r:${renk}"` : ""}>${ic(id, ad)}</a></li>`);
  return `<div class="paylas ${kip}" role="group" aria-label="Paylaş" data-paylas="${kac(url)}" data-baslik="${kac(baslik)}">${kip === "acilir" ? "" : `<p>${kip === "uzun" ? "Bu yazıyı paylaş" : "Paylaş"}</p>`}<ul>${ag.join("")}<li class="js-var"><button type="button" data-kopyala title="Bağlantıyı kopyala">${ic("baglanti", "Bağlantıyı kopyala")}</button></li><li hidden><button type="button" data-cihaz title="Diğer uygulamalar">${ic("cihaz", "Diğer uygulamalar")}</button></li></ul></div>`;
}
