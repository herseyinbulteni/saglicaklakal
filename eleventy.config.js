import fs from "node:fs";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { Resvg } from "@resvg/resvg-js";
import kategoriler from "./src/_data/kategoriler.js";
import { kapak, zemin } from "./lib/kapak.js";

const ACIK_ZEMIN = new Set(["#f4b233", "#b7cc6b", "#a9cdf5", "#f7cfd8", "#ffffff"]);

export default function (cfg) {
  cfg.addPlugin(HtmlBasePlugin);
  cfg.addPassthroughCopy("src/assets");
  cfg.addWatchTarget("./lib/");

  let hepsi = [];
  cfg.addCollection("haberler", (api) => {
    hepsi = api.getFilteredByGlob("src/haberler/*.md").sort((a, b) => b.date - a.date);
    return hepsi;
  });

  cfg.addShortcode("kapak", (h) => kapak(h.data.cizim, h.data.kategori, h.fileSlug));
  cfg.addFilter("zemin", (h) => zemin(h.data.cizim, h.data.kategori));
  cfg.addFilter("yaziRengi", (h) => (ACIK_ZEMIN.has(zemin(h.data.cizim, h.data.kategori)) ? "koyu" : "acik"));
  cfg.addFilter("kategori", (slug) => kategoriler.find((k) => k.slug === slug));
  cfg.addFilter("kategoride", (liste, slug) => liste.filter((h) => h.data.kategori === slug));
  cfg.addFilter("haric", (liste, url) => liste.filter((h) => h.url !== url));
  cfg.addFilter("ilk", (liste, n) => liste.slice(0, n));
  cfg.addFilter("atla", (liste, n) => liste.slice(n));
  cfg.addFilter("oneCikan", (liste) => liste.find((h) => h.data.manset) ?? liste[0]);
  cfg.addFilter("tarih", (d) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date(d)));
  cfg.addFilter("iso", (d) => new Date(d).toISOString());
  cfg.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));

  // Sosyal medyada paylaşım için her habere PNG kapak
  cfg.on("eleventy.after", ({ directories }) => {
    const klasor = path.join(directories.output, "paylasim");
    fs.mkdirSync(klasor, { recursive: true });
    for (const h of hepsi) {
      const svg = kapak(h.data.cizim, h.data.kategori, h.fileSlug).replace("<svg ", '<svg width="1200" height="630" ');
      fs.writeFileSync(path.join(klasor, `${h.fileSlug}.png`), new Resvg(svg).render().asPng());
    }
  });

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: false, htmlTemplateEngine: "njk" };
}
