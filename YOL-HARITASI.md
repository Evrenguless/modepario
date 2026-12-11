# MODEPARIO — Yol haritası

## 1. aşama — Bağımsız site + yönetim paneli ✅
- Statik site (GitHub Pages), ürünler `content/*.json`, panel: Pages CMS (`.pages.yml`)
- Meta Pixel + KVKK çerez izni (Pixel ID panelden girilecek)
- Shopify ürün CSV'si ve Meta katalog akışı (`tools/disa_aktar.py`, otomatik GitHub Actions)

## 2. aşama — Shopify "arka ofis" bağlantısı (BEKLEMEDE, teknik kısım sonra)
**Karar:** Ayrı Shopify mağazası açılmayacak, Shopify teması da yapılmayacak.
Mevcut Shopify mağazası yalnızca arka ofis olarak kullanılacak (aynı şirket):
- Müşteri sepet ve ödemeyi **bizim sitemizde** yapar, Shopify ödeme sayfasını görmez.
- Sipariş arka planda mevcut Shopify mağazasına "MODEPARIO" etiketiyle yazılır,
  oradan **Porego'ya otomatik** düşer (Porego kapıda ödemeli gönderim yapıyor).
- Shopify'ın müşteri e-postaları bu siparişlerde kapalı olur (diğer marka görünmez).
- MODEPARIO ürünleri Shopify'da satış kanalına açılmadan durur (mevcut vitrinde görünmez);
  `disa-aktarim/shopify-urunler.csv` ile içe aktarılır.
- Shopify anahtarı siteye konamaz: araya küçük ücretsiz sunucu fonksiyonu (ör. Cloudflare Workers).
- Ödeme: önce kapıda ödeme; sonra iyzico / PayTR kendi ödeme sayfamıza.
- Meta: gerçek siparişte Purchase; ileride sunucu taraflı ölçüm (Conversions API).

**Teknik notlar (başlarken):**
- Shopify 1 Ocak 2026'dan beri panelden yeni "custom app" açtırmıyor; yeni uygulamalar
  Dev Dashboard'dan, client ID + secret ile (token süreli olabilir) — güncel dokümana bakılacak.
- Gerekenler (kullanıcı): Shopify'da uygulama oluşturma, Cloudflare hesabı.

**Bağımsız sitede reklam önerisi (bağlantı kurulana kadar):** "Purchase" yerine InitiateCheckout hedefi
veya WhatsApp mesaj kampanyası (sitedeki Purchase, müşteri WhatsApp'ı açınca sayılır; gerçek satış değildir).

## Açık işler
- Gerçek WhatsApp numarası, `bilgi.html` şirket/yasal bilgileri, ürün fiyatlarının onayı
- Meta Pixel ID, alan adı (domain), ek ürün görselleri
