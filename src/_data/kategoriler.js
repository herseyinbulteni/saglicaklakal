// Yeni konu eklerken lib/renk.js dosyasına da rengini ekleyin.
import { skala } from "../../lib/renk.js";

export default [
  { slug: "dijital-saglik", ad: "Dijital sağlık", aciklama: "Sağlık verisi, mobil uygulamalar ve kamunun dijital sağlık hizmetleri." },
  { slug: "giyilebilir", ad: "Giyilebilir teknoloji", aciklama: "Saatler, yüzükler, sensörler: vücudun üstünde çalışan sağlık cihazları." },
  { slug: "robotik", ad: "Sağlık robotiği", aciklama: "Ameliyathaneden rehabilitasyona, sağlıkta kullanılan robotlar." },
  { slug: "yapay-zeka", ad: "Yapay zekâ", aciklama: "Tıpta yapay zekâ: klinik araştırmalar, araçlar ve sınırları." },
  { slug: "telesaglik", ad: "Telesağlık", aciklama: "Uzaktan muayene, uzaktan izleme ve evde bakım teknolojileri." },
].map((k) => ({ ...k, renk: skala[k.slug].koyu, soluk: skala[k.slug].soluk, acik: skala[k.slug].acik }));
