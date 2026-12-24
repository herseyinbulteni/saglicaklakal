const adres = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export default class {
  data() { return { permalink: "/arama.json", eleventyExcludeFromCollections: true }; }
  render(d) {
    const o = (tur, ad, metin, url) => ({ tur, ad, metin, url });
    return JSON.stringify([
      ...d.collections.haberler.map((h) => o(h.data.tur ?? (h.data.bilim ? "Bilim" : "Haber"), h.data.title, h.data.ozet, h.url)),
      ...d.uzmanlar.map((u) => o(u.resmi ? "Resmî yetkili" : "Uzman", u.ad, `${u.unvan}. ${u.neden}`, `/uzmanlar/#${adres(u.ad)}`)),
      ...d.kurumlar.map((k) => o("Kurum", k.ad, k.aciklama, k.url)),
      ...d.girisimcilik.girisimler.map((g) => o("Girişim", g.ad, `${g.aciklama} ${g.sehir}, ${g.ulke}`, g.url)),
      ...d.girisimcilik.yatirimlar.map((y) => o("Yatırım", y.sirket, `${y.tutar}, ${y.tur}. ${y.aciklama}`, "/girisimcilik/#yatirimlar")),
      ...d.girisimcilik.kumeler.map((k) => o("Küme", k.ad, `${k.aciklama} ${k.sehir}, ${k.ulke}`, k.url)),
      ...d.girisimcilik.programlar.map((p) => o(p.tur, p.ad, p.aciklama, p.url)),
      ...d.yayinlar.map((k) => o(k.grup, k.ad, k.aciklama, k.url)),
      ...d.etkinlikler.map((e) => o("Etkinlik", e.ad, `${e.aciklama} ${e.sehir}, ${e.ulke}`, e.url)),
      ...d.etki.map((e) => o("Araştırma", e.baslik, e.bulgu, `/yapay-zeka-ve-saglik/#${adres(e.baslik)}`)),
      ...d.sozluk.map((t) => o("Terim", t.ad, t.tanim, `/sozluk/#${t.adres}`)),
    ]);
  }
}
