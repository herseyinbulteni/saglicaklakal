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

- `kategori`: `dijital-saglik`, `giyilebilir`, `robotik`, `yapay-zeka`, `telesaglik`. Listesi `src/_data/kategoriler.js` içinde.
- `manset: true`: haberi ana sayfanın en üstüne koyar. Eski manşetten bu satırı silin.
- `tur: Rehber`: haber değil, kalıcı bir açıklama yazısı olduğunu gösterir.
- `cizim`: `lib/kapak.js` içindeki hazır çizimlerden biri. Yazılmazsa habere özgü bir çizim otomatik üretilir.

Dosya `main` dalına eklenince site birkaç dakika içinde kendiliğinden güncellenir. GitHub'ın web arayüzünden **Add file** ile de eklenebilir.

## Bilgisayarda çalıştırmak

```
npm install
npm start
```
