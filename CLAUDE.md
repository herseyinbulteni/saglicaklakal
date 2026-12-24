# Sağlıcakla Kal: çalışma düzeni

Her değişiklik issue, dal ve PR ile ilerler. `main` korumalıdır, doğrudan gönderim kabul edilmez.

1. **Issue:** `gh issue create` ile amacı ve "bitti sayılması için" koşullarını yaz. Etiket: `haber`, `geliştirme` ya da `hata`.
2. **Dal:** Güncel `main` üzerinden `haber/12-kisa-ad`, `gelistirme/12-kisa-ad` ya da `hata/12-kisa-ad`.
3. **Geliştir ve dene:** `npm run build && npm test`. Görünüm değiştiyse sayfaya masaüstü ve mobil boyutta bak.
4. **PR:** Gövdede `Closes #12`, ne değiştiği ve nasıl denendiği yazsın. Bir PR tek bir iş içersin ki tek başına geri alınabilsin.
5. **Birleşme:** `denetle` geçince PR kendiliğinden birleşir, dal silinir ve site yayınlanır. PR açmak yayınlamak demektir. Beklemesi gereken işi taslak PR aç ya da `beklet` etiketi koy.
6. **Kontrol:** "Siteyi yayınla" çalışmasının `canli` adımı canlı siteyi denetler. Sonucuna bak.

İstisna: `.github/workflows` klasörünü değiştiren PR'ı GitHub kendiliğinden birleştirmez. Denetim geçince `gh pr merge --squash --delete-branch` ile birleştir.

## Geri alma

Birleşmiş PR'ın sayfasındaki **Revert** düğmesi ya da `gh pr revert <numara>` yeni bir PR açar. O da denetlenip kendiliğinden birleşir, site önceki hâline döner. Geçmişi silme, zorla gönderme yapma.

## Kurallar

- Haber yayınlamadan önce depo sahibinin onayını al.
- Kişisel bilgi, parola ya da anahtar ekleme. Depo herkese açıktır.
- İçerik ve dosya biçimleri için `README.md` dosyasına bak.
