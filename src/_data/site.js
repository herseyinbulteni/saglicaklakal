export default {
  ad: "Sağlıcakla Kal",
  url: "https://saglicaklakal.com",
  aciklama: "Dijital sağlık, giyilebilir teknolojiler, sağlık robotiği ve tıpta yapay zekâ üzerine kaynaklı haberler.",
  // Google Analytics ölçüm kimliği (G-...). Boşsa ölçüm ve çerez bildirimi kapalıdır.
  analitik: process.env.ANALITIK ?? "G-Y0ZKGB2HE9",
  // Bu ana kadar ölçüm kabul beklemeden çalışır (reddedenler hariç) ve kutuda tek "Anladım" düğmesi görünür. Sonra kabul/ret kendiliğinden döner. Boşsa kapalı.
  cerezBilgiBitis: process.env.CEREZ_BILGI_BITIS ?? "2026-12-25T19:30:00+03:00",
  // İsteğe bağlı, yazılırsa yasal metinlerde görünür. Depo ve site herkese açıktır, yalnızca yayımlanmasını istediğiniz bilgiyi yazın.
  veriSorumlusu: "",
  iletisim: "",
};
