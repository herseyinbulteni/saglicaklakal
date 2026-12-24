// Haber çizimleri. Hepsi logodaki "ğ" kavisinden (yarım halka) ve daireden kurulur.
const R = { nar: "#a30f3c", gul: "#f7cfd8", safran: "#f4b233", fistik: "#b7cc6b", cini: "#1d4fbf", gok: "#a9cdf5", patlican: "#2a1230", beyaz: "#ffffff" };

const kavis = (cx, cy, r, w, renk, aci = 0) =>
  `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}" fill="none" stroke="${renk}" stroke-width="${w}" transform="rotate(${aci} ${cx} ${cy})"/>`;
const daire = (cx, cy, r, renk) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${renk}"/>`;
const kutu = (x, y, w, h, renk, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${renk}"/>`;
const dalga = (x, y, r, w, renk, n) =>
  `<path d="M${x} ${y}${Array.from({ length: n }, (_, i) => `A${r} ${r} 0 0 ${i % 2} ${x + (i + 1) * 2 * r} ${y}`).join("")}" fill="none" stroke="${renk}" stroke-width="${w}"/>`;
const kalp = (o, renk) =>
  `<path d="M0 212L-212 0A150 150 0 0 1 0 -212A150 150 0 0 1 212 0Z" fill="${renk}" transform="translate(600 430) scale(${o})"/>`;

const sahneler = {
  ritmik: [R.cini, () =>
    daire(640, 390, 300, R.gok) + `<path d="M400 560L330 745L560 680Z" fill="${R.gok}"/>` +
    dalga(-120, 390, 80, 46, R.beyaz, 7) + daire(1000, 390, 58, R.safran)],
  libre: [R.safran, () =>
    dalga(-60, 300, 110, 26, R.nar, 6) + dalga(-60, 510, 110, 26, R.cini, 6) +
    daire(600, 400, 285, R.beyaz) + kavis(585, 400, 185, 74, R.nar, 90) + kavis(615, 400, 185, 74, R.cini, -90) + daire(600, 400, 54, R.patlican)],
  ottava: [R.nar, () =>
    kutu(140, 560, 920, 64, R.gul) + kutu(540, 624, 120, 176, R.gul) +
    [[370, 170, 1], [830, 170, -1]].map(([x, r, y]) => kavis(x, 350, r, 44, R.beyaz, 180) + kutu(x - y * r - 22, 349, 44, 211, R.beyaz) + daire(x + y * r, 372, 34, R.safran)).join("") +
    [[385, 85, 1], [815, 85, -1]].map(([x, r, y]) => kavis(x, 440, r, 34, R.safran, 180) + kutu(x - y * r - 17, 439, 34, 121, R.safran) + daire(x + y * r, 456, 24, R.beyaz)).join("")],
  versius: [R.gul, () =>
    kutu(95, 380, 110, 420, R.nar) + kutu(995, 380, 110, 420, R.cini) +
    kavis(262, 380, 112, 60, R.nar, 180) + kavis(486, 380, 112, 60, R.nar) +
    kavis(938, 380, 112, 60, R.cini, 180) + kavis(714, 380, 112, 60, R.cini) +
    daire(374, 380, 50, R.patlican) + daire(826, 380, 50, R.patlican) + daire(600, 370, 76, R.safran)],
  isik: [R.fistik, () =>
    kutu(130, 240, 940, 320, R.patlican, 160) + daire(290, 400, 108, "#4f9a63") + daire(600, 400, 108, R.safran) + daire(910, 400, 108, R.nar) +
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
};

const zeminler = {
  "dijital-saglik": [R.cini, [R.gok, R.beyaz, R.safran]],
  giyilebilir: [R.safran, [R.nar, R.beyaz, R.cini]],
  robotik: [R.nar, [R.gul, R.safran, R.beyaz]],
  "yapay-zeka": [R.fistik, [R.patlican, R.beyaz, R.nar]],
  telesaglik: [R.gok, [R.cini, R.beyaz, R.nar]],
};

// Çizimi olmayan haberler için, adresinden türeyen sabit bir kompozisyon.
function turet(kategori, tohum) {
  const [zemin, renkler] = zeminler[kategori] ?? zeminler["dijital-saglik"];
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
  const [zemin, ic] = sahneler[ad] ? [sahneler[ad][0], sahneler[ad][1]()] : turet(kategori, tohum);
  return `<svg class="cizim" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="1200" height="800" fill="${zemin}"/>${ic}</svg>`;
}
export const zemin = (ad, kategori) => (sahneler[ad] ?? zeminler[kategori] ?? [R.cini])[0];
