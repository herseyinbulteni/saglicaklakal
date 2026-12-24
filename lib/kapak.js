// Haber çizimleri. Hepsi logodaki "ğ" kavisinden (yarım halka) ve daireden kurulur.
import { skala } from "./renk.js";

const palet = (kategori) => {
  const k = skala[kategori] ?? skala["dijital-saglik"];
  return { nar: k.koyu, cini: k.koyu, patlican: k.murekkep, safran: k.orta, fistik: k.orta, gok: k.acik, gul: k.acik, beyaz: "#ffffff" };
};

const kavis = (cx, cy, r, w, renk, aci = 0) =>
  `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}" fill="none" stroke="${renk}" stroke-width="${w}" transform="rotate(${aci} ${cx} ${cy})"/>`;
const daire = (cx, cy, r, renk) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${renk}"/>`;
const kutu = (x, y, w, h, renk, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${renk}"/>`;
const dalga = (x, y, r, w, renk, n) =>
  `<path d="M${x} ${y}${Array.from({ length: n }, (_, i) => `A${r} ${r} 0 0 ${i % 2} ${x + (i + 1) * 2 * r} ${y}`).join("")}" fill="none" stroke="${renk}" stroke-width="${w}"/>`;
const kalp = (o, renk) =>
  `<path d="M0 212L-212 0A150 150 0 0 1 0 -212A150 150 0 0 1 212 0Z" fill="${renk}" transform="translate(600 430) scale(${o})"/>`;

const sahneler = (R) => ({
  ritmik: [R.cini, () =>
    daire(640, 390, 300, R.gok) + `<path d="M400 560L330 745L560 680Z" fill="${R.gok}"/>` +
    dalga(-120, 390, 80, 46, R.beyaz, 7) + daire(1000, 390, 58, R.safran)],
  libre: [R.gul, () =>
    dalga(-60, 300, 110, 26, R.nar, 6) + dalga(-60, 510, 110, 26, R.safran, 6) +
    daire(600, 400, 285, R.beyaz) + kavis(585, 400, 185, 74, R.nar, 90) + kavis(615, 400, 185, 74, R.safran, -90) + daire(600, 400, 54, R.patlican)],
  ottava: [R.nar, () =>
    kutu(140, 560, 920, 64, R.gul) + kutu(540, 624, 120, 176, R.gul) +
    [[370, 170, 1], [830, 170, -1]].map(([x, r, y]) => kavis(x, 350, r, 44, R.beyaz, 180) + kutu(x - y * r - 22, 349, 44, 211, R.beyaz) + daire(x + y * r, 372, 34, R.safran)).join("") +
    [[385, 85, 1], [815, 85, -1]].map(([x, r, y]) => kavis(x, 440, r, 34, R.safran, 180) + kutu(x - y * r - 17, 439, 34, 121, R.safran) + daire(x + y * r, 456, 24, R.beyaz)).join("")],
  versius: [R.gul, () =>
    kutu(95, 380, 110, 420, R.nar) + kutu(995, 380, 110, 420, R.cini) +
    kavis(262, 380, 112, 60, R.nar, 180) + kavis(486, 380, 112, 60, R.nar) +
    kavis(938, 380, 112, 60, R.cini, 180) + kavis(714, 380, 112, 60, R.cini) +
    daire(374, 380, 50, R.patlican) + daire(826, 380, 50, R.patlican) + daire(600, 370, 76, R.safran)],
  isik: [R.gul, () =>
    kutu(130, 240, 940, 320, R.patlican, 160) + daire(290, 400, 108, R.beyaz) + daire(600, 400, 108, R.safran) + daire(910, 400, 108, R.gul) +
    kavis(600, 400, 56, 26, R.patlican) + kavis(600, 210, 90, 26, R.patlican, 180) + kavis(600, 210, 150, 26, R.patlican, 180)],
  kalp: [R.gul, () => kalp(1.5, R.nar) + kalp(1.02, R.safran) + kalp(0.56, R.gul) + daire(935, 175, 78, R.cini) + kavis(935, 165, 32, 18, R.beyaz)],
  sinyal: [R.gok, () =>
    daire(600, 640, 84, R.cini) + kavis(600, 640, 170, 62, R.cini, 180) + kavis(600, 640, 278, 46, R.cini, 180) + kavis(600, 640, 384, 28, R.beyaz, 180) + kavis(600, 640, 480, 10, R.beyaz, 180)],
  bilek: [R.patlican, () =>
    `<g transform="rotate(18 600 400)">` + kutu(420, -300, 360, 1400, R.gul) + kutu(400, 60, 400, 680, R.safran) + `</g>` +
    daire(600, 400, 250, R.beyaz) + kavis(600, 450, 150, 54, R.nar, 180) + `<path d="M600 450L690 335" stroke="${R.patlican}" stroke-width="26"/>` + daire(600, 450, 34, R.patlican)],
  yuzuk: [R.nar, () =>
    `<rect x="470" y="-60" width="260" height="620" rx="130" fill="${R.gul}" transform="translate(0 120)"/>` +
    kutu(430, 330, 340, 190, R.safran, 30) + daire(600, 425, 46, R.beyaz) +
    [130, 220, 310].map((r) => kavis(600, 425, r, 34, R.fistik, 90) + kavis(600, 425, r, 34, R.fistik, -90)).slice(1).join("")],
  saat: [R.gul, () =>
    kutu(500, -40, 200, 880, R.nar) + kutu(400, 190, 400, 420, R.patlican, 90) + kutu(440, 230, 320, 340, R.beyaz, 60) + kavis(600, 440, 95, 40, R.nar, 180) + kavis(600, 440, 40, 26, R.safran, 180)],
  telefon: [R.nar, () =>
    kutu(420, 90, 360, 640, R.beyaz, 50) + kutu(460, 160, 280, 150, R.gul, 16) + kavis(600, 215, 50, 24, R.nar) + [350, 420, 490].map((y, i) => kutu(460, y, 280 - i * 60, 34, i ? R.gul : R.safran, 17)).join("") + daire(600, 640, 42, R.nar)],
  tablo: [R.gul, () =>
    Array.from({ length: 50 }, (_, i) => daire(240 + (i % 10) * 80, 220 + Math.floor(i / 10) * 90, 26, i < 5 ? R.nar : i < 8 ? R.safran : R.beyaz)).join("")],
  goruntulu: [R.nar, () =>
    kutu(230, 140, 740, 460, R.beyaz, 36) + daire(600, 310, 78, R.safran) + kavis(600, 560, 130, 80, R.nar, 180) + kutu(480, 640, 240, 36, R.gul, 18) + kutu(800, 180, 130, 100, R.gul, 14)],
  konsol: [R.gul, () =>
    kutu(120, 600, 960, 40, R.nar) + kutu(250, 330, 200, 270, R.nar) + kavis(350, 330, 100, 200, R.nar, 180) + daire(350, 330, 46, R.beyaz) +
    kutu(740, 380, 44, 220, R.patlican) + kavis(862, 380, 100, 44, R.patlican, 180) + kutu(940, 380, 44, 80, R.patlican) + daire(962, 480, 34, R.safran)],
  kilit: [R.gul, () => kavis(600, 370, 130, 60, R.safran, 180) + kutu(400, 360, 400, 300, R.nar, 24) + daire(600, 480, 44, R.beyaz) + kutu(582, 490, 36, 100, R.beyaz)],
  iskelet: [R.nar, () =>
    kutu(430, 90, 340, 110, R.gul, 55) + [[480, -1], [720, 1]].map(([x, y]) => kutu(x - 34, 190, 68, 500, R.gul, 34) + kutu(x + y * 62 - 12, 200, 24, 440, R.safran) + daire(x + y * 62, 220, 34, R.beyaz) + daire(x + y * 62, 420, 34, R.beyaz) + kutu(x - 40 + y * 30, 650, 140, 44, R.safran, 22)).join("")],
  mr: [R.gul, () =>
    kutu(330, 90, 540, 600, R.nar, 90) + daire(600, 370, 205, R.beyaz) + daire(600, 370, 165, R.patlican) +
    kutu(180, 430, 840, 52, R.beyaz, 26) + kutu(420, 368, 400, 70, R.safran, 35) + daire(362, 396, 42, R.safran) + kutu(560, 482, 80, 318, R.beyaz)],
  el: [R.nar, () =>
    [[430, 230], [520, 160], [610, 180], [700, 260]].map(([x, y]) => kutu(x, y, 72, 330, R.gul, 36) + daire(x + 36, y + 70, 20, R.nar) + daire(x + 36, y + 140, 20, R.nar)).join("") +
    kutu(430, 420, 342, 260, R.gul, 70) + `<path d="M470 620L335 440" stroke="${R.gul}" stroke-width="72" stroke-linecap="round"/>` +
    kutu(390, 640, 420, 90, R.safran, 20) + kutu(470, 730, 260, 80, R.gul)],
  mesaj: [R.gul, () =>
    kutu(200, 130, 560, 260, R.nar, 60) + `<path d="M290 370L250 480L400 380Z" fill="${R.nar}"/>` + [360, 480, 600].map((x) => daire(x, 260, 34, R.beyaz)).join("") +
    kutu(470, 440, 530, 220, R.beyaz, 60) + `<path d="M900 640L950 750L800 650Z" fill="${R.beyaz}"/>` + kutu(540, 505, 380, 30, R.safran, 15) + kutu(540, 565, 250, 30, R.safran, 15)],
  dosya: [R.nar, () =>
    [[170, R.gul], [710, R.beyaz]].map(([x, r]) => kutu(x, 180, 320, 440, r, 20) + kutu(x + 45, 390, 230, 26, R.safran, 13) + kutu(x + 45, 450, 230, 26, R.safran, 13) + kutu(x + 45, 510, 140, 26, R.safran, 13) + kutu(x + 135, 230, 50, 120, R.nar) + kutu(x + 100, 265, 120, 50, R.nar)).join("") +
    `<path d="M520 400H650M610 350L660 400L610 450" fill="none" stroke="${R.beyaz}" stroke-width="28"/>`],
  tansiyon: [R.gok, () =>
    kutu(180, 150, 480, 460, R.nar, 50) + kutu(230, 200, 380, 250, R.beyaz, 20) + kutu(270, 240, 220, 60, R.nar, 10) + kutu(270, 340, 150, 60, R.safran, 10) + daire(420, 530, 42, R.beyaz) +
    `<path d="M660 380C760 380 740 560 840 560" fill="none" stroke="${R.patlican}" stroke-width="22"/>` + kutu(820, 230, 220, 400, R.safran, 40) + kutu(820, 330, 220, 40, R.beyaz)],
  yatak: [R.gok, () =>
    kutu(150, 330, 40, 380, R.nar) + kutu(150, 540, 720, 70, R.nar) + kutu(830, 440, 40, 270, R.nar) + kutu(200, 470, 170, 70, R.beyaz, 30) + daire(300, 440, 58, R.safran) + kutu(370, 450, 460, 90, R.beyaz, 40) +
    kutu(740, 110, 340, 230, R.patlican, 24) + `<path d="M770 230H850L880 170L920 290L950 230H1050" fill="none" stroke="${R.beyaz}" stroke-width="16"/>`],
  goz: [R.gul, () =>
    `<path d="M170 400Q600 20 1030 400Q600 780 170 400Z" fill="${R.beyaz}"/>` + daire(600, 400, 175, R.nar) + daire(600, 400, 80, R.patlican) + daire(660, 340, 32, R.beyaz) +
    `<path d="M130 200V90H280M920 90H1070V200M1070 600V710H920M280 710H130V600" fill="none" stroke="${R.nar}" stroke-width="26"/>`],
  ev: [R.nar, () =>
    `<path d="M250 390L600 110L950 390" fill="none" stroke="${R.gul}" stroke-width="60" stroke-linejoin="round" stroke-linecap="round"/>` + kutu(340, 380, 520, 320, R.gul) +
    kutu(560, 430, 80, 220, R.nar) + kutu(490, 500, 220, 80, R.nar)],
  oksijen: [R.gul, () =>
    kutu(250, 200, 200, 500, R.nar, 90) + kutu(315, 120, 70, 90, R.patlican, 12) + kutu(270, 90, 160, 44, R.patlican, 20) + kutu(250, 400, 200, 60, R.beyaz) +
    `<path d="M430 112H560C660 112 600 330 700 330" fill="none" stroke="${R.patlican}" stroke-width="24"/>` + kutu(690, 210, 340, 270, R.nar, 34) + kutu(730, 250, 260, 120, R.beyaz, 14) + kavis(860, 345, 60, 24, R.safran, 180) + daire(790, 425, 24, R.gul) + daire(930, 425, 24, R.gul)],
  ekg: [R.gul, () =>
    `<path d="M-20 420H330L370 360L410 420H480L520 500L580 160L640 620L690 420H780L830 340L880 420H1220" fill="none" stroke="${R.nar}" stroke-width="26" stroke-linejoin="round"/>` + daire(1000, 420, 34, R.safran)],
});

// Çizimi olmayan haberler için, adresinden türeyen sabit bir kompozisyon.
function turet(kategori, tohum) {
  const R = palet(kategori);
  const koyu = tohum.length % 2 === 0;
  const zemin = koyu ? R.nar : R.gul;
  const renkler = koyu ? [R.gul, R.safran, R.beyaz] : [R.nar, R.beyaz, R.safran];
  let h = 2166136261;
  for (const c of tohum) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const s = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  let ic = "";
  for (let i = 0; i < 5; i++) {
    const r = 90 + s() * 190;
    ic += kavis(Math.round(140 + i * 230), Math.round(220 + s() * 360), Math.round(r), Math.round(r * 0.42), renkler[i % 3], Math.floor(s() * 4) * 90);
  }
  return [zemin, ic + daire(Math.round(300 + s() * 600), Math.round(200 + s() * 400), 60, renkler[1])];
}

export function kapak(ad, kategori, tohum = "") {
  const sahne = sahneler(palet(kategori))[ad];
  const [zemin, ic] = sahne ? [sahne[0], sahne[1]()] : turet(kategori, tohum);
  return `<svg class="cizim" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="1200" height="800" fill="${zemin}"/>${ic}</svg>`;
}
