// seo: arama sonuçlarında görünen başlık, insanların aradığı ifadeyi içersin.
// Yeni konu eklerken lib/renk.js dosyasına da rengini ekleyin.
import { skala } from "../../lib/renk.js";

export default [
  { slug: "dijital-saglik", ad: "Dijital sağlık", seo: "Dijital sağlık haberleri ve uygulamaları", aciklama: "Sağlık verisi, mobil uygulamalar ve kamunun dijital sağlık hizmetleri." },
  { slug: "giyilebilir", ad: "Giyilebilir teknoloji", seo: "Giyilebilir sağlık teknolojileri haberleri", aciklama: "Saatler, yüzükler, sensörler: vücudun üstünde çalışan sağlık cihazları." },
  { slug: "robotik", ad: "Sağlık robotiği", seo: "Sağlıkta robotik ve robotik cerrahi haberleri", aciklama: "Ameliyathaneden rehabilitasyona, sağlıkta kullanılan robotlar." },
  { slug: "yapay-zeka", ad: "Yapay zekâ", seo: "Sağlıkta yapay zekâ haberleri ve araştırmaları", aciklama: "Tıpta yapay zekâ: klinik araştırmalar, araçlar ve sınırları." },
  { slug: "telesaglik", ad: "Telesağlık", seo: "Telesağlık ve uzaktan muayene haberleri", aciklama: "Uzaktan muayene, uzaktan izleme ve evde bakım teknolojileri." },
].map((k) => ({ ...k, renk: skala[k.slug].koyu, soluk: skala[k.slug].soluk, acik: skala[k.slug].acik }));
