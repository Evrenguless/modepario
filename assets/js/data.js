/*
  MODEPARIO — MAĞAZA VERİLERİ
  ------------------------------------------------------------------
  Bu dosya mağazanın tek "veritabanı"dır. Ürün eklemek, fiyat değiştirmek
  veya görsel bağlamak için yalnızca burayı düzenlemen yeterli.

  GÖRSELLER
  - Fotoğrafları  assets/images/urunler/  klasörüne yükle.
  - images dizisinde SIRA ÖNEMLİ:
      1. görsel = ürünün tek başına çekimi (packshot, düz zemin)
      2. görsel = model üzerinde çekim (listede fareyle üzerine gelince görünür)
      3+ görsel = detay, arka, kumaş yakın çekim vb. (ürün sayfasında görünür)
  - Önerilen oran 3:4 dikey (ör. 1500x2000 px), .webp veya .jpg.
  - images boş bırakılırsa sitede şık bir "görsel yakında" alanı görünür.

  Örnek:
    images: ["assets/images/urunler/keten-gomlek-1.webp",
             "assets/images/urunler/keten-gomlek-model.webp"],
*/

window.MODEPARIO = {
  config: {
    brand: "MODEPARIO",
    currency: "TRY",
    // Siparişlerin düşeceği WhatsApp numarası (ülke kodu ile, + ve boşluk olmadan).
    whatsapp: "905000000000",
    email: "siparis@modepario.com",
    instagram: "https://instagram.com/modepario",
    // Bu tutarın üzerindeki siparişlerde kargo ücretsiz.
    freeShippingThreshold: 1500,
    shippingFee: 89,
    // Ödeme sağlayıcı (Shopier / iyzico / PayTR) ödeme linki hazır olunca buraya yazılabilir.
    paymentLink: "",
    // Üst banttaki dönen mesajlar.
    announcements: [
      "Kapıda nakit veya kartla ödeme",
      "1.500 TL ve üzeri siparişlerde ücretsiz kargo",
      "14 gün içinde kolay iade ve değişim",
    ],
    cashOnDelivery: true,
  },

  categories: [
    { slug: "toparlayici-korse", name: "Toparlayıcı Korseler", short: "Korse", tone: "#8c6a52", text: "Bel, karın ve basen için pürüzsüz siluet." },
    { slug: "durus-destegi", name: "Duruş Destekleri", short: "Duruş", tone: "#3d4a3a", text: "Sırt ve omuz desteğiyle dik duruş." },
    { slug: "dikissiz", name: "Dikişsiz Seri", short: "Dikişsiz", tone: "#c9b29a", text: "Kıyafet altında iz bırakmayan konfor." },
    { slug: "termal", name: "Termal & Kışlık", short: "Termal", tone: "#5a4334", text: "Soğuk günler için sıcak katmanlar." },
    { slug: "erkek", name: "Erkek", short: "Erkek", tone: "#25302a", text: "Erkekler için toparlayıcı ve termal parçalar." },
  ],

  // Paket indirimi (Çok al az öde). Ürün sayfasında 1/2/3 adet seçeneği olarak görünür.
  bundles: [
    { qty: 1, label: "1 Adet", note: "Standart fiyat", discount: 0 },
    { qty: 2, label: "2 Adet", note: "En çok tercih edilen", discount: 0.14 },
    { qty: 3, label: "3 Adet", note: "En avantajlı paket", discount: 0.24 },
  ],

  // ÜRÜNLER — aşağıdakiler GEÇİCİ örnek ürünlerdir. İsim, fiyat, açıklama ve görselleri kendi ürünlerinle değiştir.
  products: [
    {
      id: 1, slug: "dantelli-korse-body", name: "Dantelli Korse Body", subtitle: "3 kademeli agraf, ayarlanabilir askı",
      category: "toparlayici-korse", price: 899, compareAt: 1249, badge: "Çok satan", bestSeller: true,
      colors: [{ name: "Siyah", hex: "#1e1b18" }, { name: "Ten", hex: "#d9bfa6" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"], soldOut: [],
      tone: "#2a2420", images: [],
      desc: "Dar elbise ve vücuda oturan üstlerin altında derli toplu bir siluet için dantel detaylı agraflı korse body. Üç kademeli agrafla sıkılığı güne göre ayarlanır.",
      features: ["Üç kademe agraf", "Tek parça form", "Ayarlı askılar", "Kancalı ağ kapama"],
      details: ["Bel, karın ve basen bölgesini birlikte toparlar", "Askılar omuz hattına göre uzayıp kısalır", "Alttaki kancalı kapama sayesinde pratik kullanım"],
      fabric: "%78 Poliamid, %22 Elastan. Dantel: %100 Poliamid.",
      care: "30°C hassas programda, file içinde yıkayın. Agrafları kapatarak yıkayın, ütülemeyin.",
    },
    {
      id: 2, slug: "yuksek-bel-korse-kulot", name: "Yüksek Bel Korse Külot", subtitle: "Lazer kesim, iz yapmaz",
      category: "toparlayici-korse", price: 749, compareAt: 899, bestSeller: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }, { name: "Siyah", hex: "#1e1b18" }],
      sizes: ["XS", "S-M", "L-XL", "2-3XL", "4-5XL"],
      tone: "#cdb39a", images: [],
      desc: "Göbek üstüne uzanan yüksek bel formu ve lazer kesim paçasıyla kıyafet altında iz bırakmayan toparlayıcı külot.",
      features: ["Yüksek bel", "Lazer kesim", "Kaymaz bant", "Nefes alan kumaş"],
      details: ["Karın ve bel bölgesini toparlar", "Silikon bant sayesinde kıvrılmaz", "Günlük kullanıma uygun"],
      fabric: "%80 Poliamid, %20 Elastan.",
      care: "30°C hassas yıkama. Kurutma makinesi kullanmayın.",
    },
    {
      id: 3, slug: "yuksek-bel-sort-korse", name: "Yüksek Bel Şort Korse", subtitle: "Basen ve üst bacak desteği",
      category: "toparlayici-korse", price: 899, isNew: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }, { name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S-M", "L-XL", "2-3XL", "4-5XL"],
      tone: "#bfa38a", images: [],
      desc: "Uzun paça formuyla basen ve üst bacağı da saran yüksek bel şort korse. Elbise altında sürtünmeyi azaltır.",
      features: ["Uzun paça", "Yüksek bel", "Sürtünme önleyici", "Dikişsiz yüzey"],
      details: ["Bel, karın, basen ve üst bacak desteği", "Elbise ve etek altında ideal"],
      fabric: "%78 Poliamid, %22 Elastan.",
      care: "30°C hassas yıkama.",
    },
    {
      id: 4, slug: "dik-durus-sutyeni", name: "Dik Duruş Sütyeni", subtitle: "Önden kopçalı, sırt destekli",
      category: "durus-destegi", price: 899, compareAt: 999, badge: "Yeni", isNew: true, bestSeller: true,
      colors: [{ name: "Bej", hex: "#d6bea4" }, { name: "Siyah", hex: "#1e1b18" }, { name: "Leopar", hex: "#7a5c45" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      tone: "#6e5442", images: ["assets/images/urunler/dik-durus-sutyeni-1.webp", "assets/images/urunler/dik-durus-sutyeni-3.webp", "assets/images/urunler/dik-durus-sutyeni-2.webp"],
      desc: "Önden kopçalı, sırt destekli ve telsiz tasarıma sahip toparlayıcı sütyen. Omuzları geriye alarak dik duruşa yardımcı olur.",
      features: ["Önden kopça", "Sırt desteği", "Telsiz", "Geniş askı"],
      details: ["Gün boyu rahat kullanım", "Sırt yağlanmasını toparlar", "Geniş askılar omuzu kesmez"],
      fabric: "%85 Poliamid, %15 Elastan.",
      care: "30°C elde veya file içinde yıkayın.",
    },
    {
      id: 5, slug: "durus-duzeltici-capraz-bant", name: "Duruş Düzeltici Çapraz Bant", subtitle: "Unisex, ayarlanabilir",
      category: "durus-destegi", price: 449,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["Standart"],
      tone: "#3d4a3a", images: [],
      desc: "Kıyafet altında görünmeyen, hafif omuz dikleştirici çapraz bant. Kadın ve erkek kullanımına uygun.",
      features: ["Hafif yapı", "Cırtlı ayar", "Unisex", "Kıyafet altında görünmez"],
      details: ["Omuzları nazikçe geriye alır", "Masa başı çalışanlar için ideal"],
      fabric: "%70 Neopren, %30 Naylon.",
      care: "Elde yıkayın, gölgede kurutun.",
    },
    {
      id: 6, slug: "cift-balenli-sirt-korsesi", name: "Çift Balenli Sırt Korsesi", subtitle: "Bel bandı ile tam destek",
      category: "durus-destegi", price: 649,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL"],
      tone: "#2c3630", images: [],
      desc: "Çift balenli, ayarlanabilir bel bandı ve geniş omuz askılarıyla güçlü sırt desteği sunan korse.",
      features: ["Çift balen", "Bel bandı", "Geniş askı", "Nefes alan file"],
      details: ["Sırt ve bel bölgesine birlikte destek", "Ayarlanabilir sıkılık"],
      fabric: "%60 Polyester, %30 Neopren, %10 Elastan.",
      care: "Elde yıkayın.",
    },
    {
      id: 7, slug: "dikissiz-korse-atlet", name: "Dikişsiz Korse Atlet", subtitle: "Göğüs destekli, karın toparlayıcı",
      category: "dikissiz", price: 799, compareAt: 899, bestSeller: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }, { name: "Siyah", hex: "#1e1b18" }, { name: "Beyaz", hex: "#f2ede4" }],
      sizes: ["S", "M", "L", "XL", "2XL"],
      tone: "#d8c3ad", images: [],
      desc: "Dikişsiz formda, göğüs destekli ve karın bölgesini toparlayan korse atlet. Tişört ve gömlek altında iz bırakmaz.",
      features: ["Dikişsiz örgü", "Göğüs desteği", "Karın kontrolü", "İkinci ten hissi"],
      details: ["Tek başına ya da üst katman altında", "Gün boyu esneyen yapı"],
      fabric: "%88 Poliamid, %12 Elastan.",
      care: "30°C hassas yıkama.",
    },
    {
      id: 8, slug: "dikissiz-bustiyer", name: "Dikişsiz Pedli Büstiyer", subtitle: "Telsiz, çıkarılabilir ped",
      category: "dikissiz", price: 549, isNew: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }, { name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL"],
      tone: "#e2d2c0", images: [],
      desc: "Yumuşak dikişsiz örgüyle telsiz, çıkarılabilir pedli büstiyer.",
      features: ["Telsiz", "Çıkarılabilir ped", "Geniş alt bant", "Yumuşak doku"],
      details: ["Günlük ve ev kullanımına uygun"],
      fabric: "%90 Poliamid, %10 Elastan.",
      care: "30°C file içinde yıkayın.",
    },
    {
      id: 9, slug: "pelus-astarli-termal-kulotlu-corap", name: "Peluş Astarlı Termal Külotlu Çorap", subtitle: "Dışı ince, içi peluş",
      category: "termal", price: 699, badge: "Kış", bestSeller: true,
      colors: [{ name: "Ten", hex: "#cfb196" }, { name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S-M", "L-XL"],
      tone: "#4a3628", images: [],
      desc: "İnce çorap görünümünde, iç kısmı peluş astarlı termal külotlu çorap. Etek ve elbise altında sıcak tutar.",
      features: ["Peluş astar", "Yüksek bel", "İnce görünüm", "Sıcak tutar"],
      details: ["Dışarıdan ince çorap görünümü", "Soğuk havalarda etekle rahat kullanım"],
      fabric: "%90 Polyester, %10 Elastan.",
      care: "30°C hassas yıkama.",
    },
    {
      id: 10, slug: "sardonlu-termal-iclik-takimi", name: "Şardonlu Termal İçlik Takımı", subtitle: "Alt + üst, unisex",
      category: "termal", price: 599,
      colors: [{ name: "Antrasit", hex: "#3a3a36" }, { name: "Ekru", hex: "#ece4d5" }],
      sizes: ["S", "M", "L", "XL", "2XL"],
      tone: "#5a4334", images: [],
      desc: "Alt ve üst parçadan oluşan, iç yüzeyi şardonlu, pamuklu unisex termal içlik takımı.",
      features: ["2 parça", "Şardonlu iç yüzey", "%65 Pamuk", "Unisex"],
      details: ["Vücut ısısını korur", "Günlük kat altına uygun ince yapı"],
      fabric: "%65 Pamuk, %35 Polyester.",
      care: "40°C yıkama.",
    },
    {
      id: 11, slug: "pelus-diz-ustu-corap", name: "Peluş Diz Üstü Çorap", subtitle: "Yumuşak, sıcak tutan doku",
      category: "termal", price: 399,
      colors: [{ name: "Gül", hex: "#c99a92" }, { name: "Krem", hex: "#ece4d5" }, { name: "Kahve", hex: "#5a4030" }],
      sizes: ["Standart"],
      tone: "#a8877a", images: [],
      desc: "Yumuşak peluş dokulu, ev ve dışarı için sıcak tutan diz üstü çorap.",
      features: ["Peluş doku", "Diz üstü boy", "Kaymaz bant"],
      details: ["Ev konforu ve kışlık kombinler için"],
      fabric: "%95 Polyester, %5 Elastan.",
      care: "30°C yıkama.",
    },
    {
      id: 12, slug: "erkek-kompresyon-korse-atlet", name: "Erkek Kompresyon Korse Atlet", subtitle: "Göğüs ve karın toparlayıcı",
      category: "erkek", price: 649,
      colors: [{ name: "Siyah", hex: "#1e1b18" }, { name: "Beyaz", hex: "#f2ede4" }],
      sizes: ["M", "L", "XL", "2XL"],
      tone: "#25302a", images: [],
      desc: "Göğüs ve karın bölgesini saran, nefes alan esnek kumaşlı erkek kompresyon atlet. Gömlek altında görünmez.",
      features: ["Kompresyon", "Nefes alan kumaş", "Gömlek altında görünmez"],
      details: ["Göğüs ve karın bölgesini düzleştirir", "Günlük kullanıma uygun"],
      fabric: "%80 Poliamid, %20 Elastan.",
      care: "30°C yıkama.",
    },
  ],

  // Müşteri yorumları — GERÇEK yorumlar gelene kadar bu bölümü boş bırakmak en doğrusu.
  // Örnek: { name: "Ayşe K.", rating: 5, text: "...", product: "dantelli-korse-body" }
  reviews: [],

  // Beden rehberi (cm). Ürünlerine göre güncelle.
  sizeGuide: {
    head: ["Beden", "Bel (cm)", "Basen (cm)", "Kilo (kg)"],
    rows: [
      ["XS", "58–64", "84–90", "45–52"],
      ["S", "64–70", "90–96", "52–60"],
      ["M", "70–76", "96–102", "60–68"],
      ["L", "76–84", "102–108", "68–76"],
      ["XL", "84–92", "108–114", "76–85"],
      ["2XL", "92–100", "114–120", "85–95"],
      ["3XL", "100–108", "120–126", "95–105"],
    ],
  },
};
