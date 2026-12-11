# MODEPARIO — Yol haritası

## 1. aşama — Bağımsız site + yönetim paneli ✅
- Statik site (GitHub Pages), ürünler `content/*.json`, panel: Pages CMS (`.pages.yml`)
- Meta Pixel + KVKK çerez izni (Pixel ID panelden girilecek)
- Shopify ürün CSV'si ve Meta katalog akışı (`tools/disa_aktar.py`, otomatik GitHub Actions)

## 2. aşama — Shopify teması (paralel yürür, karar sonra)
**Karar:** Şimdilik bağımsız siteyle yayına çıkılır ve Meta reklamları onunla başlar.
Shopify teması aynı anda hazırlanır, **ücretsiz Shopify geliştirme mağazasında** (Partner hesabı) denenir.
Mevcut Shopify mağazasına dokunulmaz; her Shopify mağazası ayrı abonelik.

**Shopify'a geçiş zamanı (bunlardan biri olunca):**
- Siparişleri WhatsApp'tan yönetmek yorucu hale gelince (günde birkaç siparişi geçince)
- Sitede kartla ödeme gerekince (iyzico / PayTR uygulaması)
- Meta reklamlarında gerçek satış ölçümü (Conversions API) gerekince
- Otomatik stok, terk edilen sepet e-postası, indirim kodu, kargo/e-fatura entegrasyonu gerekince

**Bağımsız sitede reklam önerisi:** "Purchase" yerine InitiateCheckout hedefi veya WhatsApp mesaj kampanyası
(sitedeki Purchase, müşteri WhatsApp'ı açınca sayılır; gerçek satış değildir).

**Tema kapsamı:** `shopify-tema/` klasörü, Online Store 2.0 (bölümler Shopify editöründen düzenlenir).
Taşınacaklar: fiyat etiketi, mobil alt menü, askılı "Bedenini bul" + beden asistanı, çok al az öde
(Shopify otomatik indirim), sepette ürün önerisi, favoriler, son baktıkların, galeri/lightbox, yorumlar.
Ürünler `disa-aktarim/shopify-urunler.csv` ile içe aktarılır.

**Kargo:** Porego ile çalışılıyor. Shopify'da Porego'nun uygulamasıyla siparişler otomatik aktarılır.
Bağımsız sitede otomatik entegrasyon yok (sunucu yok) — ara çözüm: siparişleri bir tabloya düşürmek (aşağıda).

**Gerekenler (kullanıcı):** Shopify Partner hesabı + geliştirme mağazası.

## Açık işler
- Gerçek WhatsApp numarası, `bilgi.html` şirket/yasal bilgileri, ürün fiyatlarının onayı
- Meta Pixel ID, alan adı (domain), ek ürün görselleri
