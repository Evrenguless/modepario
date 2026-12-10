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
  - Renk başına görsel: colors içinde img: <images sırası> verilirse (0'dan başlar)
    o renk seçilince galeri o görsele geçer. Ör. { name: "Siyah", hex: "#1e1b18", img: 1 }
  - Ham fotoğrafı hazırlamak için: python tools/gorsel_hazirla.py foto.png --slug urun-adi

  SEPET ÖNERİSİ
  - pairs: sepette bu ürün varken "Bununla iyi gider" kısmında önerilecek ürünlerin slug'ları.
    Boş bırakılırsa çok satanlar önerilir.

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
    { slug: "bel-korsesi", name: "Bel Korseleri", short: "Korse", tone: "#8c6a52", text: "Bel ve karın için kum saati siluet." },
    { slug: "iyonizer", name: "İyonizer Seri", short: "İyonizer", tone: "#c9b29a", text: "Toparlayıcı iyonizer dokulu body ve külotlar." },
    { slug: "durus-destegi", name: "Duruş Destekleri", short: "Duruş", tone: "#3d4a3a", text: "Sırt ve omuz desteğiyle dik duruş." },
    { slug: "termal", name: "Termal & Kışlık", short: "Termal", tone: "#5a4334", text: "Soğuk günler için sıcak katmanlar." },
    { slug: "gunluk-konfor", name: "Günlük Konfor", short: "Konfor", tone: "#25302a", text: "Dikişsiz atletler, regl külodu ve uyku bandı." },
  ],

  // Paket indirimi (Çok al az öde). Ürün sayfasında 1/2/3 adet seçeneği olarak görünür.
  bundles: [
    { qty: 1, label: "1 Adet", note: "Standart fiyat", discount: 0 },
    { qty: 2, label: "2 Adet", note: "En çok tercih edilen", discount: 0.14 },
    { qty: 3, label: "3 Adet", note: "En avantajlı paket", discount: 0.24 },
  ],

  // ÜRÜNLER — fiyat ve stokları kendi değerlerinle güncelle.
  products: [
    {
      id: 1, slug: "latex-3-sira-agrafli-bel-korsesi", name: "Latex 3 Sıra Agraflı Bel Korsesi", subtitle: "Ek sargı bantlı, 3 kademe agraf",
      category: "bel-korsesi", price: 749, compareAt: 999, badge: "Çok satan", bestSeller: true, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/latex-3-sira-agrafli-bel-korsesi-1.webp"],
      pairs: ["kadin-dikissiz-korse-atlet", "sizdirmaz-regl-kulodu"],
      desc: "Latex iç yüzeyi ve ek sargı bandıyla belde ekstra kavrama sağlayan, 3 sıra agraflı bel korsesi. Kıyafet altında incelen bir bel hattı için.",
      features: ["3 sıra agraf", "Ek sargı bandı", "Latex iç yüzey", "Esnek balenler"],
      details: ["Bel ve karın bölgesini sıkılaştırır", "Agraf sırasıyla sıkılık ayarlanır", "Balenler kıvrılmayı önler"],
      fabric: "Dış: Poliamid / Elastan. İç: Doğal latex.",
      care: "Elde, ılık suda yıkayın. Makinede yıkamayın, kurutucuya atmayın.",
    },
    {
      id: 2, slug: "lohusa-bel-korsesi", name: "Lohusa Bel Korsesi", subtitle: "Doğum sonrası destek, nefes alan doku",
      category: "bel-korsesi", price: 649, compareAt: 849, bestSeller: false, isNew: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/lohusa-bel-korsesi-1.webp"],
      pairs: ["sizdirmaz-regl-kulodu", "kadin-dikissiz-korse-atlet"],
      desc: "Doğum sonrası dönemde karın ve bele nazik destek veren, delikli nefes alan dokulu lohusa korsesi.",
      features: ["Delikli nefes alan doku", "Ön agraf kapama", "Yumuşak kenarlar"],
      details: ["Karın bölgesini destekler", "Gün içinde rahat kullanım", "Kıyafet altında belli olmaz"],
      fabric: "Poliamid / Elastan / Pamuk karışımı.",
      care: "30°C hassas programda, file içinde yıkayın.",
    },
    {
      id: 3, slug: "sarma-kum-saati-bel-korsesi", name: "Sarma Kum Saati Bel Korsesi", subtitle: "Cırtlı sarma, ayarlanabilir sıkılık",
      category: "bel-korsesi", price: 599, compareAt: 799, bestSeller: false, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["Standart", "XL"],
      images: ["assets/images/urunler/sarma-kum-saati-bel-korsesi-1.webp"],
      pairs: ["kadin-dikissiz-korse-atlet", "iyonizer-korse-kulot"],
      desc: "Bele sarılarak istediğin sıkılıkta cırtla sabitlenen kum saati bel korsesi. Spor ve günlük kullanım için.",
      features: ["Cırtlı sarma", "Tek ölçü ayarlı", "Terletme etkisi"],
      details: ["Sıkılığı her kullanımda ayarlanır", "Spor sırasında kullanılabilir"],
      fabric: "Neopren / Poliamid.",
      care: "Elde, ılık suda yıkayın.",
    },
    {
      id: 4, slug: "iyonizer-body-korse", name: "İyonizer Body Korse", subtitle: "Ön agraflı, askılı tam vücut",
      category: "iyonizer", price: 999, compareAt: 1299, badge: "Çok satan", bestSeller: true, isNew: false,
      colors: [{ name: "Ten", hex: "#d9bfa6" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/iyonizer-body-korse-1.webp"],
      pairs: ["kadin-dikissiz-korse-atlet", "sizdirmaz-regl-kulodu"],
      desc: "Göğüs altından dize kadar uzanan, ön agraflı iyonizer dokulu body korse. Bel, karın, basen ve bacağı tek parçada toparlar.",
      features: ["İyonizer doku", "Ön agraf", "Ayarlı askı", "Dikişsiz örgü"],
      details: ["Tüm vücut hattını toparlar", "Askılar omuza göre ayarlanır", "Elbise altında iz bırakmaz"],
      fabric: "Poliamid / Elastan, iyonizer iplik.",
      care: "30°C hassas programda, file içinde yıkayın.",
    },
    {
      id: 5, slug: "iyonizer-korse-kulot", name: "İyonizer Korse Külot", subtitle: "Yüksek bel, dikişsiz",
      category: "iyonizer", price: 799, compareAt: 999, bestSeller: true, isNew: false,
      colors: [{ name: "Ten", hex: "#d9bfa6" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/iyonizer-korse-kulot-1.webp"],
      pairs: ["kadin-dikissiz-korse-atlet", "dik-durus-sutyeni"],
      desc: "Göbek üstüne uzanan yüksek bel formuyla karın ve basen bölgesini toparlayan iyonizer dokulu korse külot.",
      features: ["Yüksek bel", "İyonizer doku", "Dikişsiz örgü"],
      details: ["Karın ve basen bölgesini toparlar", "Kıvrılmayan bel bandı"],
      fabric: "Poliamid / Elastan, iyonizer iplik.",
      care: "30°C hassas programda yıkayın.",
    },
    {
      id: 6, slug: "iyonizer-sort-korse", name: "İyonizer Şort Korse", subtitle: "Yüksek bel, diz üstü paça",
      category: "iyonizer", price: 849, compareAt: 1099, bestSeller: false, isNew: true,
      colors: [{ name: "Ten", hex: "#d9bfa6" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/iyonizer-sort-korse-1.webp"],
      pairs: ["kadin-dikissiz-korse-atlet", "dik-durus-sutyeni"],
      desc: "Belden diz üstüne kadar toparlayan, iyonizer dokulu yüksek bel şort korse. Elbise ve etek altında sürtünmeyi de önler.",
      features: ["Yüksek bel", "Diz üstü paça", "İyonizer doku"],
      details: ["Bel, basen ve bacağı toparlar", "Bacak arası sürtünmeyi önler"],
      fabric: "Poliamid / Elastan, iyonizer iplik.",
      care: "30°C hassas programda yıkayın.",
    },
    {
      id: 7, slug: "dik-durus-sutyeni", name: "Dik Duruş Sütyeni", subtitle: "Önden kopçalı, sırt destekli",
      category: "durus-destegi", price: 899, compareAt: 999, badge: "Yeni", bestSeller: true, isNew: true,
      colors: [{ name: "Leopar", hex: "#7a5c45" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/dik-durus-sutyeni-1.webp"],
      pairs: ["iyonizer-korse-kulot", "kadin-dikissiz-korse-atlet"],
      desc: "Önden kopçalı, sırt destekli ve telsiz tasarıma sahip toparlayıcı sütyen. Omuzları geriye alarak dik duruşa yardımcı olur.",
      features: ["Önden kopça", "Sırt desteği", "Telsiz", "Geniş askı"],
      details: ["Omuzları geriye alır", "Kolay takılıp çıkarılır", "Gün boyu rahat"],
      fabric: "Poliamid / Elastan.",
      care: "30°C hassas programda, kopçaları kapatarak yıkayın.",
    },
    {
      id: 8, slug: "durus-duzeltici-basic", name: "Duruş Düzeltici Basic", subtitle: "Kıyafet altına, unisex",
      category: "durus-destegi", price: 449, compareAt: 599, bestSeller: false, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL"],
      images: ["assets/images/urunler/durus-duzeltici-basic-1.webp"],
      pairs: ["isik-gecirmez-uyku-bandi", "erkek-kompresyon-korse-atlet"],
      desc: "Omuzları nazikçe geriye çeken, kıyafet altına takılabilen hafif duruş düzeltici. Masa başı çalışanlar için.",
      features: ["Unisex", "Ayarlanabilir kayışlar", "Hafif yapı"],
      details: ["Omuz ve üst sırtı destekler", "Kıyafet altında belli olmaz"],
      fabric: "Neopren / Poliamid.",
      care: "Elde, ılık suda yıkayın.",
    },
    {
      id: 9, slug: "durus-duzeltici-cift-balenli", name: "Duruş Düzeltici Çift Balenli", subtitle: "Bel kemerli, güçlü sırt desteği",
      category: "durus-destegi", price: 649, compareAt: 849, bestSeller: false, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL"],
      images: ["assets/images/urunler/durus-duzeltici-cift-balenli-1.webp"],
      pairs: ["isik-gecirmez-uyku-bandi", "erkek-kompresyon-korse-atlet"],
      desc: "Çift balen ve bel kemeriyle omuzdan bele kadar sırtı destekleyen güçlü duruş düzeltici.",
      features: ["Çift balen", "Bel kemeri", "Unisex"],
      details: ["Omuz ve bel desteği bir arada", "Kayışlar kişiye göre ayarlanır"],
      fabric: "Neopren / Poliamid, metal balen.",
      care: "Elde, ılık suda yıkayın.",
    },
    {
      id: 10, slug: "kislik-pelus-diz-ustu-corap", name: "Kışlık Peluş Diz Üstü Çorap", subtitle: "Yumuşak peluş, ev ve uyku",
      category: "termal", price: 299, compareAt: 399, bestSeller: false, isNew: true,
      colors: [{ name: "Kahve", hex: "#6b4a36" }],
      sizes: ["Standart"],
      images: ["assets/images/urunler/kislik-pelus-diz-ustu-corap-1.webp"],
      pairs: ["pelus-termal-kulotlu-corap", "isik-gecirmez-uyku-bandi"],
      desc: "Diz üstüne kadar uzanan, yumuşacık peluş dokulu kışlık çorap. Evde ve uykuda sıcak tutar.",
      features: ["Peluş doku", "Diz üstü boy", "Tek ölçü"],
      details: ["Ayak ve bacağı sıcak tutar", "Kaymayan bant"],
      fabric: "Polyester peluş.",
      care: "30°C'de, ters çevirerek yıkayın.",
    },
    {
      id: 11, slug: "pelus-termal-kulotlu-corap", name: "Peluş Termal Külotlu Çorap", subtitle: "İçi peluş, dışı ince görünüm",
      category: "termal", price: 349, compareAt: 449, bestSeller: true, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["Standart", "XL"],
      images: ["assets/images/urunler/pelus-termal-kulotlu-corap-1.webp"],
      pairs: ["kislik-pelus-diz-ustu-corap", "kadin-dikissiz-korse-atlet"],
      desc: "Dışarıdan ince çorap görünümünde, içi peluş astarlı termal külotlu çorap. Etek ve elbiseyle kışın rahat.",
      features: ["İçi peluş", "Yüksek bel", "İnce görünüm"],
      details: ["Soğukta sıcak tutar", "Kaçmaya dayanıklı"],
      fabric: "Poliamid / Elastan, polyester peluş astar.",
      care: "30°C hassas programda yıkayın.",
    },
    {
      id: 12, slug: "sardonlu-termal-iclik-takimi", name: "Şardonlu Termal İçlik Takımı", subtitle: "Üst + alt, erkek",
      category: "termal", price: 749, compareAt: 949, bestSeller: false, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["S", "M", "L", "XL", "2XL"],
      images: ["assets/images/urunler/sardonlu-termal-iclik-takimi-1.webp"],
      pairs: ["erkek-kompresyon-korse-atlet", "durus-duzeltici-basic"],
      desc: "İçi şardonlu, vücuda oturan termal içlik takımı. Kıyafet altında ince kalır, sıcaklığı tutar.",
      features: ["Şardonlu iç yüzey", "Üst ve alt takım", "İnce kesim"],
      details: ["Isıyı korur", "Hareketi kısıtlamaz"],
      fabric: "Polyester / Elastan, şardonlu.",
      care: "30°C'de yıkayın, ütülemeyin.",
    },
    {
      id: 13, slug: "kadin-dikissiz-korse-atlet", name: "Kadın Dikişsiz Korse Atlet", subtitle: "Karın toparlayıcı, kalın askı",
      category: "gunluk-konfor", price: 549, compareAt: 699, bestSeller: true, isNew: false,
      colors: [{ name: "Beyaz", hex: "#f2efe9" }],
      sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/kadin-dikissiz-korse-atlet-1.webp"],
      pairs: ["iyonizer-korse-kulot", "dik-durus-sutyeni"],
      desc: "Karın ve bel bölgesini toparlayan, dikişsiz örgü korse atlet. Tişört ve gömlek altında pürüzsüz görünüm.",
      features: ["Dikişsiz örgü", "Kalın askı", "Uzun boy"],
      details: ["Karın bölgesini düzleştirir", "Kıyafet altında iz yapmaz"],
      fabric: "Poliamid / Elastan.",
      care: "30°C hassas programda yıkayın.",
    },
    {
      id: 14, slug: "erkek-kompresyon-korse-atlet", name: "Erkek Kompresyon Korse Atlet", subtitle: "Göğüs ve karın toparlayıcı",
      category: "gunluk-konfor", price: 599, compareAt: 799, bestSeller: false, isNew: false,
      colors: [{ name: "Beyaz", hex: "#f2efe9" }],
      sizes: ["M", "L", "XL", "2XL", "3XL"],
      images: ["assets/images/urunler/erkek-kompresyon-korse-atlet-1.webp"],
      pairs: ["durus-duzeltici-basic", "sardonlu-termal-iclik-takimi"],
      desc: "Göğüs ve karın bölgesini toparlayan, gömlek altına uygun erkek kompresyon atleti.",
      features: ["Kompresyon örgü", "Gömlek altına uygun"],
      details: ["Göğüs ve karın bölgesini düzleştirir", "Dik duruşu destekler"],
      fabric: "Poliamid / Elastan.",
      care: "30°C yıkama.",
    },
    {
      id: 15, slug: "sizdirmaz-regl-kulodu", name: "Sızdırmaz Regl Külodu", subtitle: "Yüksek bel, emici katmanlı",
      category: "gunluk-konfor", price: 299, compareAt: 399, badge: "Yeni", bestSeller: false, isNew: true,
      colors: [{ name: "Ten", hex: "#d9bfa6", img: 0 }, { name: "Siyah", hex: "#1e1b18", img: 1 }],
      sizes: ["S", "M", "L", "XL", "2XL"],
      images: ["assets/images/urunler/sizdirmaz-regl-kulodu-1.webp", "assets/images/urunler/sizdirmaz-regl-kulodu-2.webp"],
      pairs: ["isik-gecirmez-uyku-bandi", "kislik-pelus-diz-ustu-corap"],
      desc: "Emici ve sızdırmaz katmanlı, yüksek bel regl külodu. Regl dönemi ve gece kullanımı için güvenli his.",
      features: ["Emici katman", "Sızdırmaz bariyer", "Yüksek bel"],
      details: ["Gece kullanımına uygun", "Yıkanabilir, tekrar kullanılabilir"],
      fabric: "Pamuk / Elastan, emici iç katman.",
      care: "Kullanımdan sonra soğuk suda çalkalayıp 30°C'de yıkayın. Yumuşatıcı kullanmayın.",
    },
    {
      id: 16, slug: "isik-gecirmez-uyku-bandi", name: "Işık Geçirmez Uyku Bandı", subtitle: "3D göz boşluklu, yumuşak",
      category: "gunluk-konfor", price: 249, compareAt: 349, bestSeller: false, isNew: false,
      colors: [{ name: "Siyah", hex: "#1e1b18" }],
      sizes: ["Standart"],
      images: ["assets/images/urunler/isik-gecirmez-uyku-bandi-1.webp"],
      pairs: ["kislik-pelus-diz-ustu-corap", "sizdirmaz-regl-kulodu"],
      desc: "Gözlere baskı yapmayan 3D boşluklu, ışığı tamamen kesen yumuşak uyku bandı.",
      features: ["3D göz boşluğu", "Işık geçirmez", "Ayarlı bant"],
      details: ["Göz kapağına temas etmez", "Seyahatte kolay taşınır"],
      fabric: "Memory foam / Polyester.",
      care: "Elde, ılık suda yıkayın.",
    },
  ],

  // MÜŞTERİ YORUMLARI — yalnızca GERÇEK yorumları ekle (sahte yorum yasal risk taşır).
  // Sitedeki "Yorum yaz" formu yorumu WhatsApp'tan sana iletir; uygun olanları buraya ekle.
  // Müşteri fotoğraflarını assets/images/yorumlar/ klasörüne koy.
  // Örnek:
  // { product: "iyonizer-body-korse", name: "Ayşe K.", rating: 5, date: "2026-12-08",
  //   size: "M", color: "Ten", verified: true,   // verified: siparişle eşleştiyse "Doğrulanmış alıcı" yazar
  //   text: "Elbise altında hiç belli olmuyor, gün boyu rahat.",
  //   photos: ["assets/images/yorumlar/ayse-1.webp"] },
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
