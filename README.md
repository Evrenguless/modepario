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

## Yönetim paneli (Pages CMS)
Ürün, fiyat, indirim, görsel ve ayarlar kod bilmeden panelden yönetilir. Panel ücretsizdir ve her kaydı bu depoya commit olarak yazar; GitHub Pages siteyi 1–2 dakikada günceller (tarayıcı önbelleği yüzünden bazen 10 dakikaya kadar sürebilir).

**İlk kurulum (bir kez):**
1. https://app.pagescms.org adresine git → **Sign in with GitHub**.
2. İstenince Pages CMS GitHub uygulamasını **yalnızca `modepario` deposu** için kur.
3. Depoyu seç, dal olarak `main`'i aç. Soldaki menüde Ürünler, Çok al az öde, Yorumlar ve Ayarlar görünür.
4. Başka birine panel erişimi vermek için: panelde **Settings → Collaborators** → e-posta ile davet (GitHub hesabı gerekmez).

**Ne nerede?**
| Panel menüsü | Dosya | Ne yapılır |
|---|---|---|
| Ürünler | `content/urunler.json` | Ürün ekle / sil / gizle, fiyat, eski fiyat (indirim), rozet, renk, beden, tükenen beden, görsel yükle-sil-sırala, açıklama |
| Çok al az öde | `content/paketler.json` | 2 alana %…, 3 alana %… indirimleri |
| Yorumlar | `content/yorumlar.json` | Gerçek müşteri yorumları ve fotoğrafları |
| Ayarlar → Mağaza ayarları | `content/ayarlar.json` | WhatsApp no, kargo ücreti / ücretsiz kargo sınırı, kapıda ödeme, üst bant mesajları, ödeme linki, **Meta Pixel ID** |
| Ayarlar → Kategoriler | `content/kategoriler.json` | Kategori adları ve açıklamaları |
| Ayarlar → Beden tablosu | `content/beden-tablosu.json` | Beden asistanının ve rehberin kullandığı ölçüler |

**Yeni ürün eklerken:** Ürün numarasına en büyük numara + 1 ver, bağlantı adını (slug) Türkçe karaktersiz küçük harf-tire yaz (ör. `yeni-korse-modeli`). İlk görsel ürün çekimi, ikincisi model üstünde olsun (3:4 dikey). Ham fotoğrafı zemine oturtmak için: `python tools/gorsel_hazirla.py foto.png --slug urun-adi`.

Panel ayarları depodaki `.pages.yml` dosyasındadır. Yeni kategori: önce **Ayarlar → Kategoriler**'e ekle, sonra ürünün **Kategori** alanına aynı bağlantı adını (slug) yaz.

## Meta Pixel (Facebook / Instagram reklamları)
1. Meta Olay Yöneticisi'nde (Events Manager) bir **veri kaynağı → Web → Pixel** oluştur ve Pixel ID'yi kopyala.
2. Panelde **Ayarlar → Mağaza ayarları → Meta (Facebook) Pixel ID** alanına yapıştır, kaydet.
3. Site ziyaretçiye KVKK uyumlu çerez bandı gösterir; piksel yalnızca **"Kabul et"** denirse yüklenir.

Gönderilen olaylar: `PageView`, `ViewContent` (ürün sayfası), `AddToCart`, `AddToWishlist`, `Search`, `InitiateCheckout` (ödeme sayfası), `Purchase` (sipariş WhatsApp'a aktarıldığında; `eventID` = sipariş no). Ürün kimliği (`content_ids`) ürünün slug'ıdır. Doğrulamak için Chrome'a **Meta Pixel Helper** eklentisini kurup siteyi gez.

## Shopify ve Meta katalog dışa aktarımı
```
python3 tools/disa_aktar.py
```
- `disa-aktarim/shopify-urunler.csv` → Shopify yönetici → Ürünler → **İçe aktar**. Renk × beden varyantları, eski fiyat, görseller dahil. İleride mağazayı Shopify'a taşımak için veriler hazır kalır.
- `disa-aktarim/meta-katalog.csv` → Meta Commerce Manager → Katalog → Veri kaynakları → **Planlanmış akış** olarak şu adres verilebilir: `https://evrenguless.github.io/modepario/disa-aktarim/meta-katalog.csv` (dinamik / katalog reklamları için).

`main` dalında `content/` değişince GitHub Actions (`.github/workflows/disa-aktar.yml`) bu iki dosyayı otomatik yeniler.

## Siparişler nasıl alınır?
Müşteri ödeme sayfasını doldurunca sipariş özeti hazır bir mesajla WhatsApp'ta açılır ve ayarlardaki WhatsApp numarasına gönderilir. Online kart ödemesi için Shopier / iyzico / PayTR'den alınan ödeme linki ayarlardaki **Online ödeme linki** alanına yazılınca ödeme sayfasında "Kartla öde" seçeneği açılır.

## Teknik not
Sayfalar `assets/js/data.js` ile `content/*.json` dosyalarını okur ve `window.MODEPARIO` nesnesini kurar, ardından `assets/js/app.js` sayfayı çizer. Siteyi yerelde denemek için dosyayı çift tıklayarak değil, bir sunucuyla aç: `python3 -m http.server` → http://localhost:8000

## Yayına almadan önce
- `bilgi.html` içindeki sarı işaretli alanları (unvan, adres, vergi no, kargo firması) doldurun; yasal metinleri bir hukukçuya kontrol ettirin.
- Panelden WhatsApp numarasını, fiyatları, kargo ve iade koşullarını gerçek bilgilerle güncelleyin.
