// Çerez bildirimi ve Google Analytics. Ölçüm sayfa açılınca başlar.
// Kaydı "ret" olan okurda Analytics yüklenmez. "ret" eski Reddet düğmesinden ya da gizlilik sayfasındaki "Ölçümü kapat" düğmesinden gelir.
(() => {
  const kutu = document.querySelector(".onay"), kimlik = kutu?.dataset.analitik;
  if (!kimlik) return;
  const ANAHTAR = "cerez-onayi";
  const oku = () => { try { return JSON.parse(localStorage.getItem(ANAHTAR))?.secim ?? null; } catch { return null; } };
  const yaz = (secim) => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ secim, zaman: Date.now() })); } catch { /* depolama kapalı */ } };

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
      cookie_expires: 180 * 86400,
      cookie_update: false,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(kimlik)}`;
    document.head.append(s);
  };
  const durdur = () => {
    window[`ga-disable-${kimlik}`] = true;
    const parca = location.hostname.split(".");
    for (const c of document.cookie.split("; ").map((x) => x.split("=")[0]).filter((x) => /^_ga(_|$)/.test(x)))
      for (const d of ["", ...parca.map((_, i) => `; domain=${parca.slice(i).join(".")}`)]) document.cookie = `${c}=; path=/; max-age=0${d}`;
  };

  // Gizlilik sayfasındaki düğme ölçümü kapatır, kapalıysa açar
  const alan = document.querySelector("[data-olcum]");
  let kapali = oku() === "ret";
  const uygula = () => {
    if (kapali) durdur(); else baslat();
    if (!alan) return;
    alan.hidden = false;
    alan.querySelector("button").textContent = kapali ? "Ölçümü aç" : "Ölçümü kapat";
    alan.querySelector("span").textContent = !kapali ? "Bu tarayıcıda ölçüm açık."
      : oku() === "ret" ? "Bu tarayıcıda ölçüm kapalı."
      : "Ölçüm bu sayfada kapandı, ancak tarayıcınız tercihinizi kaydetmedi. Diğer sayfalarda yeniden açılır.";
  };
  alan?.querySelector("button").addEventListener("click", () => {
    kapali = !kapali;
    yaz(kapali ? "ret" : "goruldu");
    kutu.hidden = true;
    uygula();
  });
  // Başka bir sekmede verilen karar bu sekmede de geçerli olsun
  addEventListener("storage", (e) => { if (e.key === ANAHTAR) { kapali = oku() === "ret"; uygula(); } });

  kutu.querySelector("button").addEventListener("click", () => { yaz("goruldu"); kutu.hidden = true; });
  kutu.hidden = ["ret", "kabul", "goruldu"].includes(oku());
  uygula();
})();
