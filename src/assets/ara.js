const alan = document.getElementById("q"), durum = document.getElementById("durum");
const satirlar = [...document.querySelectorAll("[data-ara]")];
// Türkçe harfleri sadeleştirir: "saglik" yazınca "sağlık" da bulunur.
const sade = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
const dizin = satirlar.map((s) => sade(s.dataset.ara));
function suz() {
  const kelimeler = sade(alan.value).split(/\s+/).filter(Boolean);
  let n = 0;
  satirlar.forEach((s, i) => { s.hidden = !kelimeler.every((k) => dizin[i].includes(k)); if (!s.hidden) n++; });
  durum.hidden = !kelimeler.length;
  durum.textContent = n ? `${n} haber bulundu.` : `“${alan.value}” için haber bulunamadı. Daha kısa bir kelime deneyin.`;
}
alan.value = new URLSearchParams(location.search).get("q") ?? "";
alan.addEventListener("input", suz);
alan.form.addEventListener("submit", (e) => { e.preventDefault(); suz(); });
suz();
