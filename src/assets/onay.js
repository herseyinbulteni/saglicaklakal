// Çerez onayı. Okur kabul etmeden Google'a hiçbir istek gitmez ve çerez yazılmaz.
// İstisna: site.cerezBilgiBitis anına kadar reddetmemiş herkes ölçülür, kutuda tek "Anladım" düğmesi görünür.
// Süre dolunca bu sırada yazılan çerezler silinir, "Anladım" kaydı geçersiz olur ve kabul/ret sorulur.
(() => {
  const kutu = document.querySelector(".onay"), kimlik = kutu?.dataset.analitik;
  if (!kimlik) return;
  const ANAHTAR = "cerez-onayi", SURE = 180 * 864e5;
  const BITIS = Date.parse(kutu.dataset.bilgiBitis) || 0, bilgiSuresi = () => Date.now() < BITIS;
  const oku = () => {
    try {
      const s = JSON.parse(localStorage.getItem(ANAHTAR));
      if (!s || Date.now() - s.zaman >= SURE || (s.secim === "anladim" && !bilgiSuresi())) return null;
      return s.secim;
    } catch { return null; }
  };
  const yaz = (secim) => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ secim, zaman: Date.now() })); } catch { /* depolama kapalıysa seçim bu sayfada geçerli olur */ } };

  let yuklendi = false;
  const baslat = () => {
    window[`ga-disable-${kimlik}`] = false;
    // Arama sayfasının adresinde okurun yazdığı sözcük bulunur, orada ölçüm yapılmaz
    if (yuklendi || location.pathname.startsWith("/ara/")) return;
    yuklendi = true;
    const temiz = (adres) => {
      const u = new URL(adres), utm = [...u.searchParams].filter(([k]) => k.startsWith("utm_"));
      return u.origin + u.pathname + (utm.length ? `?${new URLSearchParams(utm)}` : "");
    };
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", kimlik, {
      page_location: temiz(location.href),
      page_referrer: document.referrer ? temiz(document.referrer) : "",
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: Math.ceil((oku() === "kabul" ? SURE : Math.max(BITIS - Date.now(), 1000)) / 1000),
      cookie_update: false,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(kimlik)}`;
    document.head.append(s);
  };
  const durdur = () => {
    window[`ga-disable-${kimlik}`] = true;
    const alan = location.hostname.split(".");
    for (const c of document.cookie.split("; ").map((x) => x.split("=")[0]).filter((x) => /^_ga(_|$)/.test(x)))
      for (const d of ["", ...alan.map((_, i) => `; domain=${alan.slice(i).join(".")}`)]) document.cookie = `${c}=; path=/; max-age=0${d}`;
  };

  const goster = (duzen) => {
    for (const e of kutu.querySelectorAll("[data-duzen]")) e.hidden = e.dataset.duzen !== duzen;
    kutu.hidden = false;
  };

  let donus = null;
  const sec = (secim) => {
    yaz(secim);
    kutu.hidden = true;
    if (secim === "ret") durdur(); else baslat();
    donus?.focus();
    donus = null;
  };
  for (const d of kutu.querySelectorAll("[data-secim]")) d.addEventListener("click", () => sec(d.dataset.secim));
  for (const d of document.querySelectorAll("[data-onay-ac]")) d.addEventListener("click", () => { donus = d; goster("secim"); kutu.focus(); });

  const uygula = () => {
    const secim = oku();
    if (secim === "kabul" || secim === "anladim") baslat();
    else if (!secim && bilgiSuresi()) { baslat(); goster("bilgi"); }
    else if (!secim) { durdur(); goster("secim"); }
  };
  uygula();
  if (bilgiSuresi()) setTimeout(uygula, BITIS - Date.now() + 500);
})();
