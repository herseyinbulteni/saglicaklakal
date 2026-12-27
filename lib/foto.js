// Haber fotoğrafı: src/assets/foto/<dosya adı>.jpg (1200x800) ve <dosya adı>-600.jpg (600x400). Künyesi haberin üst bilgisindeki foto alanındadır.
const kacir = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
export const fotoYolu = (slug) => `/assets/foto/${slug}.jpg`;
export function fotoEtiketi(foto, slug, { alt = "", boy = "(max-width: 700px) 100vw, 600px", hemen = false } = {}) {
  const yol = fotoYolu(slug), konum = foto.konum ? ` style="object-position:${foto.konum}"` : "";
  return `<img class="foto" src="${yol}" srcset="${yol.replace(".jpg", "-600.jpg")} 600w, ${yol} 1200w" sizes="${boy}" width="1200" height="800" alt="${kacir(alt)}"${konum} ${hemen ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
