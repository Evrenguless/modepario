# MODEPARIO — Mağaza

GitHub Pages'te doğrudan çalışan, kurulum ve derleme gerektirmeyen statik mağaza.

## Sayfalar
| Dosya | İçerik |
|---|---|
| `index.html` | Ana sayfa: hero, kategoriler, çok satanlar, beden asistanı, SSS |
| `magaza.html` | Tüm ürünler; `?k=kategori` ile kategori, `?q=kelime` ile arama |
| `urun.html?u=urun-slug` | Ürün sayfası: galeri, renk/beden, "Çok al az öde" paketleri |
| `odeme.html` | Sipariş formu (kapıda ödeme / havale / online link) → WhatsApp siparişi |
| `bilgi.html` | Hakkımızda, kargo, iade, SSS, iletişim, yasal metinler |

## Düzenleme — her şey tek dosyada: `assets/js/data.js`
- **Ürünler:** isim, fiyat, eski fiyat, renk, beden, açıklama, kumaş, bakım.
- **Görseller:** `assets/images/urunler/` klasörüne yükle, ürünün `images` listesine yaz.
  1. görsel = ürün çekimi, 2. görsel = model üzerinde (listede üzerine gelince görünür), 3+ = detay.
  Önerilen oran 3:4 dikey (örn. 1500×2000 px), `.webp` veya `.jpg`.
- **Ayarlar (`config`):** WhatsApp numarası, e-posta, Instagram, ücretsiz kargo sınırı, kargo ücreti, üst bant mesajları, ödeme linki.
- **Paket indirimi (`bundles`):** 2 adet %14, 3 adet %24 (sepette aynı ürünün toplam adedine göre otomatik).
- **Beden tablosu (`sizeGuide`)** ve **yorumlar (`reviews`)**: yalnızca gerçek yorumlar ekleyin.

## Siparişler nasıl alınır?
Müşteri ödeme sayfasını doldurunca sipariş özeti hazır bir mesajla WhatsApp'ta açılır ve `config.whatsapp` numarasına gönderilir. Online kart ödemesi için Shopier / iyzico / PayTR'den alınan ödeme linki `config.paymentLink` alanına yazılınca ödeme sayfasında "Online kredi kartı" seçeneği açılır.

## Yayına almadan önce
- `bilgi.html` içindeki sarı işaretli alanları (unvan, adres, vergi no, kargo firması) doldurun; yasal metinleri bir hukukçuya kontrol ettirin.
- `data.js` içindeki WhatsApp numarasını, kargo ve iade koşullarını gerçek bilgilerle güncelleyin.
