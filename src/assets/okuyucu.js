// Penceredeki okuyucu: CC BY lisanslı makaleleri sitedeki kopyadan, özetleri Europe PMC'den, gönderileri Bluesky'dan alır.
// Yalnızca böyle bir bağlantı açılınca yüklenir. Dışarıdan gelen metin hiçbir zaman HTML olarak eklenmez.
const EPMC = "https://www.ebi.ac.uk/europepmc/webservices/rest", MATHML = "http://www.w3.org/1998/Math/MathML", XLINK = "http://www.w3.org/1999/xlink";
const yap = (etiket, ozellik = {}, ...ic) => { const e = Object.assign(document.createElement(etiket), ozellik); e.append(...ic.filter((x) => x != null)); return e; };
const disBag = (url, yazi) => (/^https?:\/\//i.test(url ?? "") ? yap("a", { href: url, target: "_blank", rel: "noopener", textContent: yazi || url }) : document.createTextNode(yazi || url || ""));
const al = async (url) => { const y = await fetch(url, { signal: AbortSignal.timeout(30000), credentials: "omit" }); if (!y.ok) throw new Error(y.status); return y; };
const duz = (n) => n?.textContent.replace(/\s+/g, " ").trim() ?? "";
const cocuk = (n, ...adlar) => [...(n?.children ?? [])].filter((c) => adlar.includes(c.localName));

// Makale metni (JATS XML) sayfa öğelerine çevrilir
const SADE = { italic: "em", i: "em", em: "em", bold: "strong", b: "strong", strong: "strong", sup: "sup", sub: "sub", underline: "u", monospace: "code", p: "p", "disp-quote": "blockquote", "list-item": "li", li: "li", ul: "ul", ol: "ol", "boxed-text": "aside", "def-list": "div", "def-item": "div", fn: "div", thead: "thead", tbody: "tbody", tfoot: "tfoot", tr: "tr" };
const ATLA = new Set(["graphic", "inline-graphic", "media", "supplementary-material", "object-id", "alt-text", "long-desc", "permissions", "tex-math", "processing-meta", "sec-meta", "related-article", "ref-list", "script", "style"]);
const matematik = (n) => {
  const e = document.createElementNS(MATHML, n.localName);
  for (const o of ["mathvariant", "stretchy", "accent", "columnalign", "displaystyle", "open", "close"]) if (n.hasAttribute(o)) e.setAttribute(o, n.getAttribute(o));
  for (const c of n.childNodes) if (c.nodeType === 3) e.append(c.data); else if (c.namespaceURI === MATHML && !/^(annotation|semantics-xml|maction)/.test(c.localName)) e.append(matematik(c));
  return e;
};
const cevir = (n, duzey, asil) => {
  const parca = document.createDocumentFragment();
  for (const c of n.childNodes) {
    if (c.nodeType === 3) { parca.append(c.data); continue; }
    if (c.nodeType !== 1 || ATLA.has(c.localName)) continue;
    const ic = (d = duzey) => cevir(c, d, asil), ad = c.localName;
    if (c.namespaceURI === MATHML) parca.append(matematik(c));
    else if (/^(sec|ack|app|notes|glossary|fn-group|abstract)$/.test(ad)) parca.append(yap("section", {}, ic(duzey + 1)));
    else if (/^(title|h[1-6])$/.test(ad)) parca.append(yap(`h${Math.min(ad === "title" ? duzey : 4, 6)}`, {}, ic()));
    else if (ad === "list") parca.append(yap(/order|alpha|roman/.test(c.getAttribute("list-type") ?? "") ? "ol" : "ul", {}, ic()));
    else if (ad === "table-wrap" || ad === "fig") {
      const baslik = yap("figcaption", {}, yap("strong", { textContent: `${duz(cocuk(c, "label")[0])} ` }));
      for (const k of cocuk(c, "caption")) baslik.append(cevir(k, 6, asil));
      const tablolar = [...c.querySelectorAll("table")].map((t) => yap("div", { className: "ok-tablo", tabIndex: 0 }, yap("table", {}, cevir(t, 6, asil))));
      const sekil = yap("figure", {}, baslik, ...tablolar);
      for (const k of cocuk(c, "table-wrap-foot")) sekil.append(yap("div", { className: "ok-not" }, cevir(k, 6, asil)));
      if (!tablolar.length) sekil.append(yap("p", { className: "ok-not", lang: "tr" }, "Görsel burada gösterilemiyor. ", disBag(asil, "Özgün sayfada görün"), "."));
      parca.append(sekil);
    } else if (ad === "td" || ad === "th") {
      const h = yap(ad, {}, ic());
      for (const o of ["colspan", "rowspan"]) if (/^\d{1,2}$/.test(c.getAttribute(o) ?? "")) h.setAttribute(o, c.getAttribute(o));
      parca.append(h);
    } else if (ad === "ext-link" || ad === "uri" || ad === "a") parca.append(disBag(c.getAttributeNS(XLINK, "href") ?? c.getAttribute("href") ?? duz(c), duz(c)));
    else if (ad === "break" || ad === "br") parca.append(yap("br"));
    else if (SADE[ad]) parca.append(yap(SADE[ad], {}, ic()));
    else parca.append(ic());
  }
  return parca;
};
const kaynakca = (liste) => yap("ol", {}, ...cocuk(liste, "ref").map((r) => {
  const a = r.querySelector("mixed-citation, element-citation"), bag = r.querySelector('ext-link[ext-link-type="doi"]'), doi = duz(r.querySelector('pub-id[pub-id-type="doi"]')) || bag?.getAttributeNS(XLINK, "href");
  if (!a) return yap("li", { textContent: duz(r) });
  const yazarlar = [...a.querySelectorAll("name")].map((x) => `${duz(cocuk(x, "surname")[0])} ${duz(cocuk(x, "given-names")[0])}`.trim());
  const parcalar = [yazarlar.slice(0, 6).join(", ") + (yazarlar.length > 6 ? " et al" : ""), ...["article-title", "chapter-title", "source", "year"].map((s) => duz(a.querySelector(s)))].filter(Boolean);
  return yap("li", {}, parcalar.length > 1 ? `${parcalar.join(". ")}. ` : `${doi ? duz(a).replace(/\s*doi:\s*\S+$/i, "") : duz(a)} `, doi ? disBag(`https://doi.org/${doi}`, `doi:${doi}`) : null);
}));

async function tamMetin({ pmc, lisans }) {
  const xml = new DOMParser().parseFromString(await (await al(`/makale/${pmc}.xml`)).text(), "text/xml");
  const on = xml.querySelector("article-meta"), govde = xml.querySelector("article > body");
  if (!on || !govde) throw new Error("metin yok");
  const asil = `https://pmc.ncbi.nlm.nih.gov/articles/${pmc}/`;
  const yazarlar = [...on.querySelectorAll('contrib-group:first-of-type > contrib name, contrib[contrib-type="author"] name')].map((x) => `${duz(cocuk(x, "given-names")[0])} ${duz(cocuk(x, "surname")[0])}`.trim());
  const m = yap("article", { className: "ok-metin", lang: xml.documentElement.getAttribute("xml:lang") || "en" },
    yap("h2", {}, cevir(on.querySelector("article-title"), 2, asil)),
    yap("p", { className: "ok-not", textContent: [...new Set(yazarlar)].join(", ") }),
    yap("p", { className: "ok-not", textContent: [duz(xml.querySelector("journal-title")), duz(on.querySelector("pub-date > year"))].filter(Boolean).join(", ") }));
  for (const o of cocuk(on, "abstract")) if (!/graphical|teaser/.test(o.getAttribute("abstract-type") ?? "")) m.append(yap("section", {}, cocuk(o, "title").length ? null : yap("h3", { textContent: "Abstract" }), cevir(o, 3, asil)));
  m.append(cevir(govde, 2, asil));
  const arka = xml.querySelector("article > back");
  for (const b of arka?.children ?? []) if (b.localName !== "ref-list") m.append(yap("section", {}, cevir(b, 3, asil)));
  const liste = [...xml.querySelectorAll("ref-list")].filter((l) => cocuk(l, "ref").length);
  if (liste.length) m.append(yap("details", {}, yap("summary", { textContent: "References" }), ...liste.map(kaynakca)));
  const izin = on.querySelector("permissions");
  if (izin) m.append(yap("p", { className: "ok-not" }, [...izin.querySelectorAll("copyright-statement")].map(duz).join(" "), " ", ...[...izin.querySelectorAll("license-p")].map((p) => cevir(p, 6, asil))));
  return [`Açık erişimli makalenin tam metni (${lisans}). Metin Europe PMC’den alındı, düzeni sadeleştirildi.`, asil, m];
}
async function makaleOzeti({ kaynak, no, acik }) {
  const k = (await (await al(`${EPMC}/search?format=json&resultType=core&query=${encodeURIComponent(`EXT_ID:${no} AND SRC:${kaynak}`)}`)).json()).resultList?.result?.[0];
  if (!k?.abstractText) throw new Error("özet yok");
  const ozet = new DOMParser().parseFromString(k.abstractText, "text/html").body, baslik = new DOMParser().parseFromString(k.title ?? "", "text/html").body;
  const m = yap("article", { className: "ok-metin", lang: "en" },
    yap("h2", {}, cevir(baslik, 2)), yap("p", { className: "ok-not", textContent: k.authorString ?? "" }),
    yap("p", { className: "ok-not", textContent: [k.journalInfo?.journal?.title, k.pubYear].filter(Boolean).join(", ") }), yap("section", {}, yap("h3", { textContent: "Abstract" }), cevir(ozet, 3)));
  return [`${acik ? "Burada makalenin özgün özetini okuyorsunuz, tam metni özgün sayfasında ücretsiz." : "Makalenin tam metni herkese açık değil, burada özgün özetini okuyorsunuz."} Özet Europe PMC’den alınır.`, k.doi ? `https://doi.org/${k.doi}` : null, m];
}

async function gonderiler(hesap) {
  const { feed } = await (await al(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?limit=40&filter=posts_no_replies&actor=${encodeURIComponent(hesap)}`)).json();
  const kendi = feed.filter((f) => !f.reason).slice(0, 20), kim = kendi[0]?.post.author;
  if (!kim) throw new Error("gönderi yok");
  const resim = (r) => (/^https:\/\/cdn\.bsky\.app\//.test(r.thumb ?? "") ? yap("img", { src: r.thumb, alt: r.alt ?? "", loading: "lazy" }) : null);
  const m = yap("div", { className: "ok-metin" }, yap("h2", { textContent: kim.displayName || kim.handle }), yap("p", { className: "ok-not", textContent: `@${kim.handle}, son gönderiler` }));
  for (const { post } of kendi) {
    const g = post.embed?.media ?? post.embed ?? {}, d = g.external;
    m.append(yap("article", { className: "ok-gonderi" },
      yap("p", { className: "ok-not" }, disBag(`https://bsky.app/profile/${kim.did}/post/${post.uri.split("/").pop()}`, new Date(post.record.createdAt).toLocaleString("tr", { dateStyle: "long", timeStyle: "short" }))),
      yap("p", { className: "ok-yazi", textContent: post.record.text }),
      g.images ? yap("div", { className: "ok-resim" }, ...g.images.map(resim)) : null,
      d ? yap("p", {}, disBag(d.uri, d.title || d.uri)) : null));
  }
  return ["Gönderiler doğrudan Bluesky’dan alınır.", null, m];
}

export async function doldur(kutu) {
  const v = JSON.parse(kutu.dataset.okuyucu);
  const goster = ([not, asil, metin]) => {
    kutu.querySelector(".ok-bekle")?.remove();
    kutu.append(yap("p", { className: "ok-not ok-bilgi" }, `${not} `, asil ? disBag(asil, "Özgün sayfa") : null), metin);
  };
  if (v.bsky) return goster(await gonderiler(v.bsky));
  if (!v.pmc) return goster(await makaleOzeti(v));
  try { goster(await tamMetin(v)); } catch {
    const [, asil, metin] = await makaleOzeti(v);
    goster(["Tam metin şu anda alınamadı, burada özeti okuyorsunuz.", asil, metin]);
  }
}
