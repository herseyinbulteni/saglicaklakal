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

const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Üstteki haber kutusu: okur da kaydırabilir. Süreyi etkin çubuğun CSS animasyonu tutar, bitince sıradaki haber gelir.
const akis = document.querySelector(".akis");
if (akis) {
  const kutu = akis.querySelector(".akis-kutu"), haberler = [...kutu.children], cubuklar = [...akis.querySelectorAll(".akis-git")], dur = akis.querySelector(".akis-dur");
  let sira = 0, boy = 0, kopya = null;
  const isaretle = (n) => {
    if (n === sira) return;
    cubuklar.forEach((c, i) => (i === n ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current")));
    sira = n;
  };
  const git = (n) => kutu.scrollTo({ top: n * boy, behavior: azHareket ? "instant" : "smooth" });
  const kopyayiAt = () => { if (!kopya) return; kopya.remove(); kopya = null; kutu.scrollTo({ top: 0, behavior: "instant" }); };
  const sonraki = () => {
    if (sira < haberler.length - 1) return git(sira + 1);
    // Sondan başa dönerken de aşağıdan yukarı aksın
    kopya = haberler[0].cloneNode(true);
    kopya.setAttribute("aria-hidden", "true");
    kopya.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    kutu.append(kopya);
    git(haberler.length);
  };
  const olc = () => {
    kutu.style.height = "auto";
    kutu.style.setProperty("--boy", "auto");
    const yeni = Math.ceil(Math.max(...haberler.map((h) => h.getBoundingClientRect().height)));
    kutu.style.height = `${yeni + kutu.offsetHeight - kutu.clientHeight}px`;
    kutu.style.setProperty("--boy", `${yeni}px`);
    boy = yeni;
    kutu.scrollTo({ top: sira * boy, behavior: "instant" });
  };
  let en = 0;
  new ResizeObserver(() => { if (kutu.clientWidth !== en) { en = kutu.clientWidth; olc(); } }).observe(kutu);
  document.fonts?.ready.then(olc);
  kutu.addEventListener("scroll", () => {
    if (!boy) return;
    const n = Math.round(kutu.scrollTop / boy);
    isaretle(n % haberler.length);
    if (kopya && kutu.scrollTop >= haberler.length * boy - 1) kopyayiAt();
  }, { passive: true });
  kutu.addEventListener("touchstart", () => akis.classList.add("tutuldu"), { passive: true });
  for (const o of ["touchend", "touchcancel"]) kutu.addEventListener(o, () => akis.classList.remove("tutuldu"), { passive: true });
  cubuklar.forEach((c, i) => {
    c.addEventListener("click", () => git(i));
    c.addEventListener("animationend", sonraki);
  });
  for (const o of akis.querySelectorAll(".akis-ok")) o.addEventListener("click", () => (o.dataset.yon === "1" ? sonraki() : git((sira || haberler.length) - 1)));
  dur.addEventListener("click", () => { dur.textContent = akis.classList.toggle("durdu") ? "Devam et" : "Durdur"; });
}

// Yavaşça akan listeler. Okur kaydırınca akış durur, bırakınca kaldığı yerden sürer.
for (const bolum of document.querySelectorAll(".g-liste")) {
  const kap = bolum.querySelector(".kayan"), liste = kap?.firstElementChild, dur = bolum.querySelector(".akis-dur");
  if (!kap) continue;
  if (azHareket) { dur.hidden = true; continue; }
  const HIZ = 22, BEKLE = 2500;
  let durdu = false, uzerinde = false, gorunur = false, bekle = 0, konum = 0, once = 0, kopya = null;
  const kopyala = () => {
    kopya?.remove(); kopya = null;
    if (liste.offsetHeight <= kap.clientHeight) return;
    kopya = liste.cloneNode(true);
    kopya.setAttribute("aria-hidden", "true");
    kopya.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    kap.append(kopya);
  };
  const adim = (t) => {
    const gecen = Math.min(t - once, 100);
    once = t;
    if (!gorunur) return;
    if (kopya && !durdu && !uzerinde && t > bekle && !kap.matches(":focus-visible, :has(:focus-visible)")) {
      konum += (HIZ * gecen) / 1000;
      const tur = kopya.offsetTop - liste.offsetTop;
      if (konum >= tur) konum -= tur;
      kap.scrollTop = konum;
    }
    requestAnimationFrame(adim);
  };
  const elle = () => { bekle = performance.now() + BEKLE; };
  kap.addEventListener("scroll", () => { if (Math.abs(kap.scrollTop - konum) > 2) { konum = kap.scrollTop; elle(); } }, { passive: true });
  for (const o of ["wheel", "touchstart", "touchmove", "touchend", "pointerdown", "keydown"]) kap.addEventListener(o, elle, { passive: true });
  kap.addEventListener("pointerenter", (e) => { uzerinde = e.pointerType === "mouse"; });
  kap.addEventListener("pointerleave", () => { uzerinde = false; });
  dur.addEventListener("click", () => {
    durdu = !durdu;
    dur.textContent = durdu ? "Devam et" : "Durdur";
    dur.setAttribute("aria-label", `${bolum.getAttribute("aria-label")} akışını ${durdu ? "sürdür" : "durdur"}`);
  });
  new ResizeObserver(kopyala).observe(kap);
  new IntersectionObserver(([g]) => {
    const vardi = gorunur;
    gorunur = g.isIntersecting;
    if (gorunur && !vardi) requestAnimationFrame((t) => { once = t; adim(t); });
  }).observe(kap);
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
      a.href = x.url; if (x.pencere) a.dataset.pencere = x.pencere; a.textContent = x.ad; t.textContent = x.tur; p.textContent = x.metin;
      li.append(t, a, p);
      return li;
    }));
  };
  alan.addEventListener("input", bul);
  arama.addEventListener("submit", (e) => { e.preventDefault(); history.replaceState(null, "", `?q=${encodeURIComponent(alan.value)}`); bul(); });
  bul();
}

// İletişim formu: sayfadan ayrılmadan Google Forms'a gönderir. Robotlara karşı tuzak alan ve en az doldurma süresi var.
const yazi = document.querySelector("form.iletisim");
if (yazi) {
  const durum = yazi.querySelector(".durum"), dugme = yazi.querySelector("button"), alan = yazi.querySelector("textarea"), sayfa = yazi.querySelector("#i-sayfa");
  let basladi = 0;
  try {
    const u = new URL(document.referrer);
    if (u.origin === location.origin && !["/", "/ara/", location.pathname].includes(u.pathname)) sayfa.value = u.origin + u.pathname;
  } catch { /* nereden gelindiği bilinmiyor */ }
  yazi.addEventListener("input", () => { basladi ||= Date.now(); });
  yazi.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!alan.value.trim()) { durum.textContent = "Önce iletinizi yazın."; alan.focus(); return; }
    if (yazi.querySelector("[data-tuzak]").value || Date.now() - basladi < 3000) { durum.textContent = "Gönderilemedi. Birkaç saniye bekleyip yeniden deneyin."; return; }
    dugme.disabled = true;
    durum.textContent = "Gönderiliyor";
    try {
      // Google yanıtı okutmaz (no-cors), yalnızca bağlantı hatası fark edilir
      await fetch(`https://docs.google.com/forms/d/e/${yazi.dataset.form}/formResponse`, { method: "POST", mode: "no-cors", body: new URLSearchParams(new FormData(yazi)) });
      yazi.reset();
      basladi = 0;
      durum.textContent = "İletiniz gönderildi, teşekkür ederiz.";
    } catch { durum.textContent = "Gönderilemedi. Yazdıklarınız duruyor, bağlantınızı kontrol edip yeniden deneyin."; }
    dugme.disabled = false;
  });
}

// Haftalık bülten: ilk girişte kendiliğinden açılır, adresi Google Forms'a yazar. Kapatana 30 gün, abone olana bir daha çıkmaz.
const bulten = document.querySelector("dialog.bulten");
if (bulten) {
  const ANAHTAR = "bulten", form = bulten.querySelector("form"), eposta = form.querySelector("[type=email]"), durum = form.querySelector(".durum"), [gonder, kapat] = form.querySelectorAll("button");
  const oku = () => JSON.parse(localStorage.getItem(ANAHTAR));
  const yaz = (secim) => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ secim, zaman: Date.now() })); } catch { /* depolama kapalı */ } };
  let abone = false;
  const ac = () => { if (!bulten.open) bulten.showModal(); };
  const kaydet = () => { let onceki = null; try { onceki = oku()?.secim; } catch { /* okunamadı */ } if (!abone && onceki !== "abone") yaz("kapatti"); };
  const kapan = () => { kaydet(); bulten.close(); };
  kapat.addEventListener("click", kapan);
  bulten.addEventListener("click", (e) => { if (e.target === bulten) kapan(); });
  bulten.addEventListener("cancel", kaydet);
  for (const d of document.querySelectorAll("[data-bulten-ac]")) d.addEventListener("click", ac);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    eposta.value = eposta.value.trim();
    if (!eposta.checkValidity() || !/@[^@\s]+\.[^@\s.]{2,}$/.test(eposta.value)) { durum.textContent = "Geçerli bir e-posta adresi yazın."; eposta.focus(); return; }
    if (form.querySelector("[data-tuzak]").value) return;
    gonder.disabled = true;
    durum.textContent = "Gönderiliyor";
    try {
      await fetch(`https://docs.google.com/forms/d/e/${form.dataset.form}/formResponse`, { method: "POST", mode: "no-cors", body: new URLSearchParams(new FormData(form)) });
      abone = true;
      yaz("abone");
      form.reset();
      durum.textContent = "Teşekkür ederiz, adresiniz gönderildi.";
      gonder.hidden = true;
      kapat.textContent = "Kapat";
      kapat.focus();
    } catch { durum.textContent = "Gönderilemedi. Bağlantınızı kontrol edip yeniden deneyin."; }
    gonder.disabled = false;
  });
  // Okur bir şey yazarken ya da başka bir pencere açıkken bekler. Kayıt tutulamıyorsa her sayfada çıkmasın diye kendiliğinden açılmaz.
  const sor = () => {
    if (abone || bulten.open) return;
    try { const k = oku(); if (k && (k.secim === "abone" || Date.now() - k.zaman < 30 * 864e5)) return; } catch { return; }
    if (document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select, iframe")) { setTimeout(sor, 5000); return; }
    ac();
  };
  if (!["/gizlilik/", "/iletisim/"].includes(location.pathname)) setTimeout(sor, 5000);
}

// Dış bağlantılar site içindeki pencerede açılır. Adres çubuğunda paylaşılabilir /baglanti/... adresi görünür.
const ilkYol = location.pathname, dokunmatik = matchMedia("(hover: none)").matches;
let pencere = null, acikMi = false, acan = null, sira = 0, eskiBaslik = "", eskiAdres = "", yuklenme = 0;
const yap = (etiket, ozellik, ...ic) => { const e = Object.assign(document.createElement(etiket), ozellik); e.append(...ic); return e; };
const icerigiHazirla = (kok) => {
  if (dokunmatik && navigator.share) for (const d of kok.querySelectorAll("[data-cihaz]")) d.parentElement.hidden = false;
  kok.querySelector("iframe")?.addEventListener("load", (e) => { yuklenme++; e.target.classList.add("yuklendi"); });
  // Makale ve Bluesky içeriğini ayrı bir betik getirir
  const kutu = kok.querySelector("[data-okuyucu]");
  if (kutu) import(kutu.dataset.betik).then((m) => m.doldur(kutu)).catch(() => {
    kutu.querySelector(".ok-bekle")?.replaceChildren("İçerik şu anda alınamadı. Birazdan yeniden deneyin ya da “Sitesinde aç” düğmesini kullanın.");
  });
};
icerigiHazirla(document);

const pencereyiKapat = () => {
  if (!acikMi) return;
  acikMi = false;
  sira++;
  pencere.close();
  pencere.replaceChildren();
  document.title = eskiBaslik;
  acan?.focus({ preventScroll: true });
};
// Çerçevedeki sitede gezinildiyse geri gitmek o siteyi etkiler, bu durumda adres yerinde düzeltilir
const kapatVeDon = () => {
  if (yuklenme <= 1) return history.back();
  history.replaceState(null, "", eskiAdres);
  pencereyiKapat();
};
const pencereyiAc = async (sayfa, ad, disari) => {
  if (!pencere) {
    pencere = yap("dialog", { className: "pencere" });
    pencere.setAttribute("aria-label", "Dış bağlantı");
    // Esc: tarayıcı pencereyi kendisi kapatır, adres ardından düzeltilir
    pencere.addEventListener("close", () => { if (acikMi) kapatVeDon(); });
    pencere.addEventListener("click", (e) => { if (e.target === pencere || e.target.closest(".pencere-kapat")) kapatVeDon(); });
    document.body.append(pencere);
  }
  const no = ++sira;
  yuklenme = 0;
  if (!acikMi) eskiBaslik = document.title;
  acikMi = true;
  const kapat = () => yap("button", { type: "button", className: "pencere-kapat", textContent: "Kapat" });
  const goster = (dugmeler, ...ic) => {
    pencere.replaceChildren(yap("article", { className: "bag" }, yap("header", { className: "bag-ust" }, yap("div", {}, yap("h1", { textContent: ad })), yap("div", { className: "bag-dugme" }, ...dugmeler, kapat())), ...ic));
  };
  goster([], yap("p", { className: "bag-metin", textContent: "Yükleniyor" }));
  if (!pencere.open) pencere.showModal();
  try {
    const y = await fetch(sayfa);
    if (!y.ok) throw new Error(y.status);
    const belge = new DOMParser().parseFromString(await y.text(), "text/html"), bag = document.adoptNode(belge.querySelector(".bag"));
    if (no !== sira) return;
    bag.querySelector(".bag-dugme").append(kapat());
    pencere.replaceChildren(bag);
    icerigiHazirla(bag);
    pencere.querySelector(".pencere-kapat").focus();
    document.title = belge.title;
  } catch {
    if (no !== sira) return;
    const a = yap("a", { className: "bag-git", href: disari ?? sayfa, target: "_blank", rel: "noopener", textContent: "Sayfayı yeni sekmede aç" });
    goster([], yap("div", { className: "bag-metin" }, yap("p", { textContent: "Bağlantı bilgisi yüklenemedi. İnternet bağlantınızı kontrol edin ya da sayfayı doğrudan açın." }), yap("p", {}, a)));
  }
};
// Başka sitede gösterilemeyen sayfa, portal arkada açık kalacak şekilde ayrı bir pencerede açılır
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a.bag-git");
  if (!a || dokunmatik || innerWidth < 900 || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const g = outerWidth || screen.availWidth, y = outerHeight || screen.availHeight, w = Math.round(g * .9), h = Math.round(y * .88);
  open(a.href, "_blank", `popup,noopener,width=${w},height=${h},left=${Math.round(screenX + (g - w) / 2)},top=${Math.round(screenY + (y - h) / 2)}`);
});
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[data-pencere]");
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.HTMLDialogElement) return;
  e.preventDefault();
  eskiAdres = location.href;
  acan = a;
  const ad = a.getAttribute("aria-label") ?? a.textContent;
  history.pushState({ pencere: a.dataset.pencere, ad, disari: a.href }, "", a.dataset.pencere);
  pencereyiAc(a.dataset.pencere, ad, a.href);
});
addEventListener("popstate", (e) => {
  if (e.state?.pencere && e.state.pencere !== ilkYol) return pencereyiAc(e.state.pencere, e.state.ad, e.state.disari);
  pencereyiKapat();
  // Bağlantı sayfası yenilendikten sonra geri gidilirse asıl sayfanın yeniden yüklenmesi gerekir
  if (location.pathname !== ilkYol) location.reload();
});
// Paylaşım düğmeleri: bağlantıyı kopyalar, telefonda cihazın kendi paylaşım menüsünü açar
document.addEventListener("click", async (e) => {
  for (const m of document.querySelectorAll(".paylas-ac[open]")) if (!m.contains(e.target)) m.open = false;
  const d = e.target.closest?.("[data-kopyala],[data-cihaz]");
  if (!d) return;
  const { paylas: url, baslik } = d.closest(".paylas").dataset;
  if ("cihaz" in d.dataset) { try { await navigator.share({ title: baslik, text: baslik, url }); } catch { /* okur vazgeçti */ } return; }
  try { await navigator.clipboard.writeText(url); } catch { prompt("Bağlantıyı kopyalayın", url); return; }
  const yazi = d.querySelector("span"), simge = d.querySelector("use"), eski = simge.getAttribute("href");
  if (d.classList.contains("tamam")) return;
  d.classList.add("tamam");
  yazi.setAttribute("role", "status");
  yazi.textContent = "Kopyalandı";
  simge.setAttribute("href", eski.replace("#baglanti", "#tamam"));
  setTimeout(() => { d.classList.remove("tamam"); yazi.removeAttribute("role"); yazi.textContent = "Bağlantıyı kopyala"; simge.setAttribute("href", eski); }, 2500);
});
