# Sağlıcakla Kal

Sağlık teknolojileri haber portalı: [saglicaklakal.com](https://saglicaklakal.com)

## Yeni haber eklemek

`src/haberler/` klasörüne `haberin-adresi.md` adında bir dosya ekleyin. Dosya adı sayfanın adresi olur (`/haber/haberin-adresi/`), bu yüzden Türkçe karakter ve boşluk kullanmayın.

```md
---
title: Haberin başlığı
ozet: Bir iki cümlelik özet.
date: 2026-12-25T09:00:00+03:00
kategori: robotik
kaynaklar:
  - { ad: "Kaynağın adı, tarihi", url: "https://..." }
---
Haberin metni.

## Ara başlık

Devamı.
```

- `kategori`: `dijital-saglik`, `giyilebilir`, `robotik`, `yapay-zeka`, `telesaglik`.
- `manset: true`: haberi ana sayfanın üstündeki büyük haber alanında ilk sıraya koyar. Eski manşetten bu satırı silin. Alandaki öteki 19 haber, bilimsel olanlar da içinde, en yeni haberlerden kendiliğinden gelir.
- `bilim: true`: haberi "Bilimsel gelişmeler" bölümüne de ekler.
- `tur: Rehber`: haber değil, kalıcı bir rehber yazısı olduğunu gösterir.
- `cizim`: `lib/kapak.js` içindeki hazır çizimlerden biri. Yazılmazsa çizim otomatik üretilir.
- `foto`: çizim yerine gerçek fotoğraf. Yalnızca Wikimedia Commons (kamu malı, CC0, CC BY), Unsplash ve Pexels kullanılır. Hastanın yüzü tanınmamalı, haberle ilgisi zayıfsa çizim kalmalı. Dosyalar `src/assets/foto/<haber dosyasının adı>.jpg` (1200x800) ve `-600.jpg` (600x400) olarak eklenir. Örnek:

```yaml
foto:
  aciklama: "Görmeyen okur için fotoğrafta ne olduğu"
  yazi: "Fotoğrafın altında çıkan açıklama, sonunda nokta yok"
  temsili: true
  yazar: "Fotoğrafçı"
  kaynak: "Unsplash"
  url: "https://unsplash.com/photos/..."
  lisans: "Unsplash lisansı"
  lisansUrl: "https://unsplash.com/license"
```

`temsili: true` haberdeki cihazı, yeri ya da olayı göstermeyen fotoğraf içindir. Künyesi eksik fotoğraf `npm test` denetiminden geçmez.

Dosyayı bir PR ile ekleyin. PR denetimi geçince kendiliğinden birleşir ve site birkaç dakika içinde güncellenir. GitHub'ın web arayüzünde **Add file** ile dosyayı yazıp **Propose changes** ve **Create pull request** düğmelerine basmak yeterlidir.

## Google Analytics ve yasal bilgiler

`src/_data/site.js` içindeki `analitik` alanı ölçüm kimliğini tutar. Ölçüm sayfa açılınca başlar, şeritte tek "Anladım" düğmesi vardır. Daha önce reddeden ya da gizlilik sayfasındaki "Ölçümü kapat" düğmesine basan okurda Analytics yüklenmez. `analitik` boş bırakılırsa çerez bildirimi ve ölçüm kapanır, gizlilik metni de buna göre değişir. `veriSorumlusu` ve `iletisim` isteğe bağlıdır, yazılırsa yasal metinlerde görünür. `iletisim` boşsa okurlar `/iletisim/` sayfasındaki forma yönlendirilir. Bu form Google Forms'a yazar, yanıtlar yalnızca site yöneticisinin Google hesabında görünür. Google'daki sorular değişirse `src/iletisim.njk` içindeki `entry.` numaraları da değişmelidir. Haftalık bülten penceresi de aynı biçimde `bultenFormu` alanındaki forma yazar, alan boşsa pencere çıkmaz. Gerçek sayılara karışmadan denemek için: `ANALITIK=G-TEST123 npx eleventy`.

## Arama motorları

- Başlık, açıklama, şema (`lib/sema.js`), site haritası ve paylaşım görselleri kendiliğinden üretilir, `npm test` hepsini denetler.
- Sayfanın üst bilgisindeki `seo` alanı arama sonuçlarında görünen başlığı değiştirir, sayfadaki başlık aynı kalır.
- Yayımlanmış bir haber sonradan değişirse üst bilgisine `guncelleme: 2027-01-05T10:00:00+03:00` ekleyin. Tarih haberde ve site haritasında görünür.
- `src/kok/` içindeki dosya Google Search Console sahipliğini doğrular, silmeyin.

## Dış bağlantılar

Dış bağlantılar site içindeki bir pencerede açılır, her birinin `/baglanti/...` altında paylaşılabilir bir adresi olur. Bu liste veri dosyalarından ve haberlerden kendiliğinden üretilir (`lib/baglantilar.js`). Yeni bağlantı ekledikten sonra `npm run cerceve` çalıştırın: hangi sitelerin pencerede açılmaya izin verdiğini ölçüp `src/_data/cerceve.json` dosyasına yazar, açılmayan bağlantıları da listeler.

Pencerede ne görüneceği `gosterim` işlevinde belirlenir:

- **İzin veren siteler, YouTube, Instagram, Apple Podcasts:** sayfa ya da servisin kendi gömme görünümü.
- **Bilimsel makaleler (doi.org, PubMed) ve Bluesky:** `src/assets/okuyucu.js` gösterir. CC BY ve CC0 lisanslı makalelerin tam metni `src/makale/` içindeki kopyadan, gönderiler Bluesky'dan gelir. Kayıtlar ve metinler `npm run cerceve` ile alınır. CC BY-NC ve ND lisanslı makalelerin kopyası ve yayıncının özeti siteye konmaz: pencerede o makaleye dayanan haberimiz ya da `etki.json` kaydımız ve özgün sayfa düğmesi görünür. `npm test` bunu denetler.
- **Gösterime izin vermeyen siteler (X, LinkedIn, resmî sitelerin çoğu):** o kaynağa dayanan yazımız ya da aynı konudaki haberler ve sayfayı ayrı pencerede açan düğme.

## Telif

İzni net olmayan içerik yayınlanmaz. Her içerik değişikliğinde `npm run telif` çalıştırın. Bütün siteyi taramak için `npm run telif -- --hepsi`.

- **Metin:** kendi cümlelerimizle yazılır, kaynak gösterilir. Araç, kaynakla art arda 10 kelimesi aynı olan ya da yüzde 15'ten fazlası örtüşen metni hata sayar. Çeviri benzerliğini ölçemez, yabancı kaynakta cümle cümle çeviri yapılmadığına ayrıca bakılır. Alıntı tırnak içinde, kısa (en çok 30 kelime) ve sahibi belli olur.
- **Fotoğraf:** yalnızca yukarıdaki üç kaynak. Araç Commons lisanslarını kendisi okur. Unsplash ve Pexels otomatik sorguya izin vermez, lisans tarayıcıda fotoğrafın kendi sayfasından doğrulanır.
- **Makale:** tam metin yalnızca CC BY ve CC0 lisanslıysa açılır.
- **Reklam:** site reklamsızdır. Ticari kullanım lisans koşullarını etkiler, bu yüzden `npm test` reklam ve sponsor kodunda yayını durdurur. Eklenmek istenirse önce telif etkisi değerlendirilir.
- **İtiraz:** hak sahibi iletişim formundan yazarsa içerik kaldırılır.

"GÖZLE BAK" satırları aracın açamadığı kaynaklardır, tarayıcıda karşılaştırılmadan yayın yapılmaz.

## Paylaşım düğmeleri

Haber ve rehberlerde yazının başında ve sonunda, liste sayfalarında başlığın altında, bağlantı pencerelerinde “Paylaş” menüsünde çıkar. Hepsi `lib/paylas.js` içindeki listeden üretilir. Yalnızca bağlantıdır, sosyal ağlardan betik yüklenmez. Yeni bir içerik sayfası eklerken başlığın altına `{% paylas title, page.url %}` yazın ve sayfanın adresini `araclar/denetle.mjs` içindeki paylaşım kuralına ekleyin.

## Diğer bölümler

Listeler `src/_data/` klasöründe durur. Yeni kayıt eklemek için dosyadaki bir kaydı kopyalayıp değiştirin.

| Dosya | Bölüm |
|---|---|
| `uzmanlar.json` | Kimi takip etmeli? |
| `kurumlar.json` | Kurumlar ve resmî hizmetler |
| `girisimcilik.json` | Sağlık girişimciliği: girişimler, yatırımlar, kümeler, programlar, raporlar. Etkinlikleri `etkinlikler.json` içinde `"girisim": true` olan kayıtlardan gelir |
| `yayinlar.json` | Podcast, bülten, dergi, kurs, kitap |
| `etkinlikler.json` | Takvim (tarihi geçenler kendiliğinden gizlenir) |
| `etki.json` | Yapay zekânın sağlığa etkisi |
| `sozluk.js` | Sözlük |

`uzmanlar.json` içindeki sıra sitede de geçerlidir. `"resmi": true` olan kişiler, resmî kurum yetkilileri başlığı altında en üstte yer alır; görev değişikliklerinde bu kayıtları güncelleyin.

Sosyal medya hesabı eklerken adresi kişinin ya da kurumun kendi sitesinden alın.

## Çalışma düzeni

Issue, dal, PR, denetim, birleşme, yayın. Ayrıntılar [CLAUDE.md](CLAUDE.md) dosyasında.

- **Bekletmek:** PR'a `beklet` etiketi koyun. Etiketi kaldırınca denetlenip birleşir.
- **Geri almak:** Birleşmiş PR'ın sayfasında **Revert** düğmesine basıp açılan PR'ı oluşturun. Gerisi kendiliğinden olur.
- **Yayındaki sürüm:** [saglicaklakal.com/surum.txt](https://saglicaklakal.com/surum.txt)

Bu depoda yalnızca depo sahibi geliştirme yapar. Dışarıdan PR kabul edilmez. Hata ve düzeltme bildirmek için issue açabilirsiniz.

## Bilgisayarda çalıştırmak

```
npm install
npm start
```

Göndermeden önce: `npm run build && npm test`
