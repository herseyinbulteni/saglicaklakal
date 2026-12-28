# Sağlıcakla Kal: çalışma düzeni

Her değişiklik issue, dal ve PR ile ilerler. `main` korumalıdır, doğrudan gönderim kabul edilmez.

1. **Issue:** `gh issue create` ile amacı ve "bitti sayılması için" koşullarını yaz. Etiket: `haber`, `geliştirme` ya da `hata`.
2. **Dal:** Güncel `main` üzerinden `haber/12-kisa-ad`, `gelistirme/12-kisa-ad` ya da `hata/12-kisa-ad`.
3. **Geliştir ve dene:** `npm run build && npm test`. İçerik değiştiyse `npm run telif`. Görünüm değiştiyse sayfaya masaüstü ve mobil boyutta bak.
4. **PR:** Gövdede `Closes #12`, ne değiştiği ve nasıl denendiği yazsın. Bir PR tek bir iş içersin ki tek başına geri alınabilsin.
5. **Birleşme:** `denetle` geçince PR kendiliğinden birleşir, dal silinir, issue kapanır ve site yayınlanır. PR açmak yayınlamak demektir. Beklemesi gereken işi taslak PR aç ya da `beklet` etiketi koy.
6. **Kontrol:** "Siteyi yayınla" çalışmasının `canli` adımı canlı siteyi denetler. Sonucuna bak.

## Geri alma

Birleşmiş PR'ın sayfasındaki **Revert** düğmesi ya da `gh pr revert <numara>` yeni bir PR açar. O da denetlenip kendiliğinden birleşir, site önceki hâline döner. Geçmişi silme, zorla gönderme yapma.

## Kurallar

- Günlük haber ve liste güncellemeleri için depo sahibinin genel onayı var, ayrıca sorma. İstemediğini sonradan geri aldırır.
- Yayından önce kimse bakmadığı için kaynağını açıp doğrulayamadığın bilgiyi yayınlama. Haberleri ve liste güncellemelerini ayrı PR yap.
- Telif ihlali yapma. Her içerik güncellemesinde `npm run telif` çalıştır, "GÖZLE BAK" listesini bitir. İzni net olmayan metni, fotoğrafı ya da makaleyi yayınlama. Kurallar `README.md` içindeki "Telif" bölümünde.
- Site reklamsızdır. Reklam, sponsorlu içerik, ortaklık bağlantısı ya da başka bir gelir unsuru istenirse ya da sitede görülürse, eklemeden önce depo sahibini telif konusunda uyar ve onayını al.
- Kişisel bilgi, parola ya da anahtar ekleme. Depo herkese açıktır.
- İçerik ve dosya biçimleri için `README.md` dosyasına bak.
