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

## Tasarım — yapılacaklar (sırada)
- **Tahmini teslim tarihi** (ürün sayfası): "Bugün sipariş verirsen 15–17 Aralık arası kapında";
  hafta sonu/resmi tatil hesaplı, kargoya veriliş ve teslim süreleri panelden.
- **Ürüne göre beden sistemi** (BEKLEMEDE — gerçek beden tabloları gelince):
  - Müşteri bedenini değil **ölçülerini** bir kez kaydeder (boy, kilo; isteğe bağlı göğüs/bel/basen).
  - Her ürüne panelden **beden grubu** seçilir; her grubun kendi beden tablosu olur:
    Üst (sütyen, atlet, duruş düzeltici) · Alt/korse (bel korsesi, korse külot, şort korse, regl külodu) ·
    Tam vücut (body korse) · Tek beden (çorap, uyku bandı) · ileride Dış giyim (mont, pantolon).
  - Askılı "Bedenini bul" etiketi ve öneri her ürün için kendi grubundan hesaplanır;
    müşterinin bir üründe seçtiği beden o grup için hatırlanır.
  - **"Bedenime uygun olanlar" filtresi** bu sisteme bağlı (her ürün kendi grubuna göre; tükenen bedenler ayıklanır).
  - Gerekenler: tedarikçinin ürün tipi bazında gerçek beden tabloları (şu an genel, tahmini tablo var).

## Yapılanlar (son)
- Ürün tanıtım videosu: panelde ürün → "Tanıtım videosu" (dikey 9:16 MP4). Ürün sayfasında açıklamanın altında,
  galeride "Videoyu izle" butonu. Yüklenen video GitHub Actions ile otomatik 720×1280'e küçültülür
  (`tools/video_sikistir.sh`, `.github/workflows/video-sikistir.yml`).
- Ürün bazında "Çok al az öde" (genel / kampanya yok / ürüne özel), paylaş satırı, panelden yasal bilgiler.

## Açık işler
- Gerçek WhatsApp numarası, `bilgi.html` şirket/yasal bilgileri, ürün fiyatlarının onayı
- Meta Pixel ID, alan adı (domain), ek ürün görselleri
