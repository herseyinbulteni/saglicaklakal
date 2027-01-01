// Arama motorları için schema.org verisi. Yalnızca sayfada görünen bilgiler yazılır.
import site from "../src/_data/site.js";
import kategoriler from "../src/_data/kategoriler.js";
import { adres } from "./baglantilar.js";
import { fotoYolu } from "./foto.js";

const tam = (yol) => site.url + yol, KURULUS = `${site.url}/#kurulus`, SITE = `${site.url}/#site`;
const gorsel = (url, w, h) => ({ "@type": "ImageObject", url: tam(url), width: w, height: h });
// Fotoğrafın künyesi, Google Görseller'deki lisans bilgisi için. "Ad, Kurum" biçimindeki yazar kişidir, tek başına kurum adı kuruluştur.
const KURUM = /Kuvvetleri|Donanması|Bakanlığı|Institute|University|Üniversitesi|Voice of America|Centras|Center|Centre|Production|Media$|Studio$|Stock project|Negative Space|Nappy|kaboompics/i;
function fotoSemasi(foto, slug) {
  const [ad, kurum] = foto.yazar.split(", "), serbest = /^(Kamu malı|CC0)/.test(foto.lisans);
  return {
    ...gorsel(fotoYolu(slug), 1200, 800), contentUrl: tam(fotoYolu(slug)),
    creator: { "@type": !kurum && KURUM.test(ad) ? "Organization" : "Person", name: ad, ...(kurum ? { affiliation: { "@type": "Organization", name: kurum } } : {}) },
    creditText: `${foto.yazar}, ${foto.kaynak}`,
    copyrightNotice: serbest ? `Telif hakkı yok, ${foto.lisans === "Kamu malı" ? "kamu malı" : foto.lisans}` : `${foto.yazar} (${foto.lisans})`,
    // Kamu malı fotoğrafın lisans açıklaması kaynağındaki dosya sayfasındadır
    license: foto.lisansUrl ?? foto.url, acquireLicensePage: foto.url,
  };
}
const liste = (ogeler) => ({ "@type": "ItemList", numberOfItems: ogeler.length, itemListElement: ogeler.map((o, i) => ({ "@type": "ListItem", position: i + 1, ...o })) });
const haberListesi = (haberler) => liste(haberler.map((h) => ({ url: tam(h.url), name: h.data.title })));
const KATILIM = { "Yüz yüze": "Offline", "Çevrim içi": "Online", Karma: "Mixed" };

// Gezinme yolu: sayfada görünen yolla aynıdır
export function yol(d) {
  const son = [{ ad: d.title, url: d.page.url }];
  if (d.page.url === "/" || !d.title) return [];
  if (d.kategori) return [{ ad: "Ana sayfa", url: "/" }, d.tur === "Rehber" ? { ad: "Rehberler", url: "/rehberler/" } : { ad: "Haberler", url: "/haberler/" }, ...son];
  return [{ ad: "Ana sayfa", url: "/" }, ...son];
}

function icerik(d, url) {
  const haberler = d.collections.haberler;
  if (d.kategori) {
    const yayin = d.page.date.toISOString();
    return {
      "@type": d.tur === "Rehber" ? "Article" : "NewsArticle", "@id": `${url}#yazi`, headline: d.title, description: d.ozet,
      datePublished: yayin, dateModified: d.guncelleme ? new Date(d.guncelleme).toISOString() : yayin, inLanguage: "tr",
      image: [d.foto ? fotoSemasi(d.foto, d.page.fileSlug) : gorsel(`/paylasim/${d.page.fileSlug}.png`, 1200, 630)], articleSection: kategoriler.find((k) => k.slug === d.kategori).ad,
      author: { "@id": KURULUS }, publisher: { "@id": KURULUS }, mainEntityOfPage: { "@id": `${url}#sayfa` }, isAccessibleForFree: true,
      ...(d.kaynaklar ? { citation: d.kaynaklar.map((k) => ({ "@type": "CreativeWork", name: k.ad, url: k.url })) } : {}),
    };
  }
  switch (d.page.url) {
    case "/haberler/": return haberListesi(haberler.filter((h) => h.data.tur !== "Rehber"));
    case "/bilim/": return haberListesi(haberler.filter((h) => h.data.bilim));
    case "/rehberler/": return haberListesi(haberler.filter((h) => h.data.tur === "Rehber"));
    case "/uzmanlar/": return liste(d.uzmanlar.map((u) => ({ item: { "@type": "Person", name: u.ad, jobTitle: u.unvan, url: tam(`/uzmanlar/#${adres(u.ad)}`), sameAs: u.baglantilar.map((b) => b.url) } })));
    case "/sozluk/": return { "@type": "DefinedTermSet", "@id": `${url}#sozluk`, name: "Sağlık teknolojileri sözlüğü", inLanguage: "tr", hasDefinedTerm: d.sozluk.map((t) => ({ "@type": "DefinedTerm", name: t.ad, description: t.tanim, url: tam(`/sozluk/#${t.adres}`) })) };
    case "/takvim/": return liste(d.etkinlikler.map((e) => ({ item: {
      "@type": "Event", name: e.ad, description: e.aciklama, startDate: e.baslangic, endDate: e.bitis, url: e.url,
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: `https://schema.org/${KATILIM[e.bicim]}EventAttendanceMode`,
      location: e.bicim === "Çevrim içi" ? { "@type": "VirtualLocation", url: e.url } : { "@type": "Place", name: e.sehir || e.ulke, address: { "@type": "PostalAddress", ...(e.sehir ? { addressLocality: e.sehir } : {}), addressCountry: e.ulke } },
    } })));
  }
  if (d.k && d.page.url.startsWith("/konu/")) return haberListesi(haberler.filter((h) => h.data.kategori === d.k.slug));
}

const TUR = { "/hakkinda/": "AboutPage", "/iletisim/": "ContactPage" };
export function sema(d) {
  if (d.dizinDisi) return "";
  const url = tam(d.page.url), govde = icerik(d, url), adimlar = yol(d);
  const graf = [
    { "@type": "NewsMediaOrganization", "@id": KURULUS, name: site.ad, url: `${site.url}/`, description: site.aciklama, logo: gorsel("/simge-512.png", 512, 512), publishingPrinciples: tam("/hakkinda/"), correctionsPolicy: tam("/iletisim/"), contactPoint: { "@type": "ContactPoint", contactType: "Okur iletişimi", url: tam("/iletisim/"), availableLanguage: "tr" } },
    { "@type": "WebSite", "@id": SITE, url: `${site.url}/`, name: site.ad, alternateName: ["Sağlıcakla Kal Sağlık Teknolojileri Portalı", "saglicaklakal.com"], description: site.aciklama, inLanguage: "tr", publisher: { "@id": KURULUS }, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: tam("/ara/?q={search_term_string}") }, "query-input": "required name=search_term_string" } },
    {
      "@type": TUR[d.page.url] ?? (govde && !d.kategori ? "CollectionPage" : "WebPage"), "@id": `${url}#sayfa`, url, name: d.seo ?? d.title ?? site.ad, description: d.ozet ?? site.aciklama, inLanguage: "tr", isPartOf: { "@id": SITE },
      ...(adimlar.length ? { breadcrumb: { "@id": `${url}#yol` } } : { about: { "@id": KURULUS } }),
      ...(govde && !d.kategori ? { mainEntity: govde } : {}),
    },
    ...(adimlar.length ? [{ "@type": "BreadcrumbList", "@id": `${url}#yol`, itemListElement: adimlar.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.ad, item: tam(a.url) })) }] : []),
    ...(d.kategori ? [govde] : []),
  ];
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graf }).replace(/</g, "\\u003c")}</script>`;
}
