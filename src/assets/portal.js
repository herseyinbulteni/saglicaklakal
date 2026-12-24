// Türkçe harfleri sadeleştirir: "saglik" yazınca "sağlık" da bulunur.
const sade = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
const kelimele = (s) => sade(s).split(/\s+/).filter(Boolean);

const dugme = document.querySelector(".menu-dugme");
dugme?.addEventListener("click", () => {
  const acik = dugme.getAttribute("aria-expanded") !== "true";
  dugme.setAttribute("aria-expanded", acik);
  dugme.textContent = acik ? "Kapat" : "Menü";
  document.getElementById("menu").classList.toggle("acik", acik);
});

// Üstteki haber kutusu: süreyi etkin çubuğun CSS animasyonu tutar, bitince sıradaki haber gelir
const akis = document.querySelector(".akis");
if (akis) {
  const haberler = [...akis.querySelectorAll(".manset")], cubuklar = [...akis.querySelectorAll(".akis-git")], dur = akis.querySelector(".akis-dur");
  let sira = 0;
  const goster = (n) => {
    if (n === sira) return;
    haberler.forEach((h, i) => { h.classList.toggle("cikan", i === sira); h.classList.toggle("etkin", i === n); });
    cubuklar.forEach((c, i) => (i === n ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current")));
    sira = n;
  };
  cubuklar.forEach((c, i) => {
    c.addEventListener("click", () => goster(i));
    c.addEventListener("animationend", () => goster((sira + 1) % haberler.length));
  });
  dur.addEventListener("click", () => { dur.textContent = akis.classList.toggle("durdu") ? "Devam et" : "Durdur"; });
}

// Tarihi geçen etkinlikleri gizle
const bugun = new Date().toISOString().slice(0, 10);
for (const e of document.querySelectorAll("[data-bitis]")) if (e.dataset.bitis < bugun) e.remove();
for (const l of document.querySelectorAll("[data-en-cok]")) [...l.children].slice(+l.dataset.enCok).forEach((e) => e.remove());
for (const g of document.querySelectorAll("[data-grup]")) if (!g.querySelector("[data-ogeler]")) g.remove();

const form = document.querySelector("[data-suzgec]");
if (form) {
  const ogeler = [...form.parentElement.querySelectorAll("[data-ogeler]")].map((el) => ({ el, metin: sade(el.dataset.ara) }));
  const gruplar = [...document.querySelectorAll("[data-grup]")];
  const durum = form.querySelector(".durum");
  const suz = () => {
    const d = new FormData(form), k = kelimele(d.get("q")), konu = d.get("konu"), yer = d.get("yer");
    let n = 0;
    for (const { el, metin } of ogeler) {
      const uygun = k.every((w) => metin.includes(w)) && (!konu || el.dataset.konu.split(" ").includes(konu)) && (!yer || el.dataset.yer === yer);
      el.hidden = !uygun;
      n += uygun;
    }
    for (const g of gruplar) g.hidden = !g.querySelector("[data-ogeler]:not([hidden])");
    durum.textContent = !(k.length || konu || yer) ? "" : n ? `${n} sonuç` : "Sonuç yok. Daha kısa bir kelime ya da başka bir konu deneyin.";
  };
  form.addEventListener("input", suz);
  form.addEventListener("submit", (e) => e.preventDefault());
  suz();
}

const arama = document.querySelector("[data-arama]");
if (arama) {
  const alan = arama.elements.q, liste = document.querySelector(".sonuclar"), durum = arama.querySelector(".durum");
  alan.value = new URLSearchParams(location.search).get("q") ?? "";
  const dizin = fetch(arama.dataset.arama).then((r) => r.json()).then((v) => v.map((x) => ({ ...x, a: sade(x.ad), m: sade(`${x.ad} ${x.metin} ${x.tur}`) })));
  const bul = async () => {
    const k = kelimele(alan.value);
    let v;
    try { v = await dizin; } catch { durum.textContent = "Arama yüklenemedi. Sayfayı yenileyip yeniden deneyin."; return; }
    const s = k.length ? v.filter((x) => k.every((w) => x.m.includes(w))).sort((a, b) => k.every((w) => b.a.includes(w)) - k.every((w) => a.a.includes(w))) : [];
    durum.textContent = !k.length ? "" : s.length ? `${s.length} sonuç` : `“${alan.value}” için sonuç yok. Daha kısa bir kelime deneyin.`;
    liste.replaceChildren(...s.slice(0, 60).map((x) => {
      const li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("span"), p = document.createElement("p");
      a.href = x.url; a.textContent = x.ad; t.textContent = x.tur; p.textContent = x.metin;
      li.append(t, a, p);
      return li;
    }));
  };
  alan.addEventListener("input", bul);
  arama.addEventListener("submit", (e) => { e.preventDefault(); history.replaceState(null, "", `?q=${encodeURIComponent(alan.value)}`); bul(); });
  bul();
}
