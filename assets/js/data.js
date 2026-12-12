/*
  MODEPARIO — VERİ YÜKLEYİCİ
  ------------------------------------------------------------------
  Mağazanın tüm verisi artık  content/  klasöründeki JSON dosyalarında:

    content/ayarlar.json        WhatsApp, kargo, duyurular, Meta Pixel ID ...
    content/urunler.json        Ürünler (fiyat, indirim, renk, beden, görseller)
    content/kategoriler.json    Kategoriler
    content/paketler.json       "Çok al az öde" indirimleri (yüzde olarak)
    content/beden-tablosu.json  Beden tablosu
    content/yorumlar.json       Müşteri yorumları (yalnızca gerçek yorumlar)

  Bu dosyaları elle değil, yönetim panelinden (Pages CMS — app.pagescms.org)
  düzenlemek en kolayıdır; panel ayarları depodaki  .pages.yml  dosyasındadır.

  Bu yükleyici dosyaları okur, eksikleri tamamlar ve site kodunun beklediği
  window.MODEPARIO nesnesini oluşturur. Hazır olunca window.MODEPARIO_READY çözülür.
*/
(function () {
  "use strict";

  const FILES = {
    settings: "content/ayarlar.json",
    products: "content/urunler.json",
    categories: "content/kategoriler.json",
    bundles: "content/paketler.json",
    sizes: "content/beden-tablosu.json",
    reviews: "content/yorumlar.json",
    legal: "content/sirket.json",
  };

  const get = (url, fallback) =>
    fetch(url, { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error(url + " → " + r.status); return r.json(); })
      .catch((e) => { if (fallback === undefined) throw e; console.warn("[MODEPARIO]", e.message); return fallback; });

  // Panel görsel yollarını "/assets/..." biçiminde yazabilir; site alt klasörde
  // (ör. kullanici.github.io/modepario/) çalıştığı için göreli yola çeviriyoruz.
  const asset = (s) => {
    s = String(s || "").trim();
    if (!s || /^(https?:)?\/\//i.test(s) || s.startsWith("data:")) return s;
    return s.replace(/^\/+/, "");
  };
  const list = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v])
    .map((x) => (typeof x === "string" ? x.trim() : x)).filter((x) => x !== "" && x != null);
  const num = (v, d = 0) => { const n = Number(v); return v !== "" && v != null && Number.isFinite(n) ? n : d; };
  const slugify = (s) => String(s || "").toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  // "Çok al az öde" kademeleri: { qty, discount (0–0.9), label, note }
  function normBundles(arr) {
    const out = list(arr).filter(Boolean)
      .map((b) => ({ ...b, qty: Math.max(1, Math.round(num(b.qty, 1))), discount: Math.min(90, Math.max(0, num(b.discountPercent, 0))) / 100 }))
      .sort((a, b) => a.qty - b.qty);
    return out.filter((b, i) => i === 0 || b.qty !== out[i - 1].qty);
  }
  // Ürüne göre kampanya: genel (varsayılan) · yok · ozel
  function bundlesFor(p, global) {
    const mode = String(p.bundleMode || "genel").toLowerCase();
    if (mode === "yok") return [];
    if (mode !== "ozel") return global;
    const custom = normBundles(p.bundleCustom).filter((b) => b.qty > 1);
    if (!custom.length) return [];
    const base = global.find((g) => g.qty === 1) || { qty: 1, label: "1 Adet", note: "Standart fiyat" };
    return [{ ...base, qty: 1, discount: 0 }, ...custom.map((b) => {
      const g = global.find((x) => x.qty === b.qty) || {};
      return { label: g.label || `${b.qty} Adet`, note: g.note || "", ...b };
    })];
  }

  function product(p, used, fixed) {
    const images = list(p.images).map(asset);
    const colors = list(p.colors).filter((c) => c && c.name).map((c) => {
      const out = { name: String(c.name).trim(), hex: c.hex || "#cbbba6" };
      const img = asset(c.image);
      if (img) {
        let i = images.indexOf(img);
        if (i < 0) { images.push(img); i = images.length - 1; }
        out.img = i;
      } else if (typeof c.img === "number") out.img = c.img;
      return out;
    });
    // id: sepet / favoriler bunu kullanır. Boş ya da tekrar eden id'ye otomatik numara verilir.
    let id = Math.round(num(p.id, 0));
    if (id <= 0 || used.has(id)) { id = 1000; while (used.has(id) || fixed.has(id)) id++; }
    used.add(id);
    const price = num(p.price, 0);
    const compareAt = num(p.compareAt, 0);
    return {
      ...p,
      id,
      slug: slugify(p.slug || p.name) || "urun-" + id,
      name: String(p.name || "Ürün").trim(),
      category: slugify(p.category),
      price,
      compareAt: compareAt > price ? compareAt : 0,
      badge: String(p.badge || "").trim() || undefined,
      bestSeller: !!p.bestSeller,
      isNew: !!p.isNew,
      images,
      colors: colors.length ? colors : [{ name: "Standart", hex: "#cbbba6" }],
      sizes: list(p.sizes).map(String),
      soldOut: list(p.soldOut).map(String),
      features: list(p.features),
      details: list(p.details),
      pairs: list(p.pairs).map(slugify),
      video: asset(p.video) || undefined,
      videoPoster: asset(p.videoPoster) || undefined,
      videoText: String(p.videoText || "").trim() || undefined,
    };
  }

  window.MODEPARIO_READY = Promise.all([
    get(FILES.settings),
    get(FILES.products),
    get(FILES.categories),
    get(FILES.bundles, []),
    get(FILES.sizes, []),
    get(FILES.reviews, []),
    get(FILES.legal, {}),
  ]).then(([s, products, categories, bundles, sizes, reviews, legal]) => {
    const used = new Set();
    const config = {
      ...s,
      brand: s.brand || "MODEPARIO",
      currency: s.currency || "TRY",
      whatsapp: String(s.whatsapp || "").replace(/\D/g, ""),
      announcements: list(s.announcements),
      freeShippingThreshold: num(s.freeShippingThreshold, 0),
      shippingFee: num(s.shippingFee, 0),
      codFee: num(s.codFee, 0),
      cashOnDelivery: s.cashOnDelivery !== false,
      metaPixelId: String(s.metaPixelId || "").replace(/\D/g, ""),
      deliveryEstimate: s.deliveryEstimate !== false,
      cutoffHour: s.cutoffHour === "" || s.cutoffHour == null ? null : Math.min(23, Math.max(0, num(s.cutoffHour, 14))),
      dispatchDays: Math.max(0, Math.round(num(s.dispatchDays, 1))),
      deliveryMin: Math.max(0, Math.round(num(s.deliveryMin, 1))),
      deliveryMax: Math.max(0, Math.round(num(s.deliveryMax, 3))),
      holidays: list(s.holidays).map((d) => String(d).slice(0, 10)),
      editorialImage: asset(s.editorialImage) || undefined,
      heroMobileX: s.heroMobileX === "" || s.heroMobileX == null ? 50 : Math.min(100, Math.max(0, num(s.heroMobileX, 50))),
    };
    const raw = list(products).filter((p) => p && p.active !== false && p.name);
    const fixed = new Set(raw.map((p) => Math.round(num(p.id, 0))).filter((n) => n > 0));
    const prods = raw.map((p) => product(p, used, fixed));
    const catSlugs = new Set(list(categories).map((c) => c && c.slug));
    prods.forEach((p) => { if (!catSlugs.has(p.category)) console.warn(`[MODEPARIO] "${p.name}" ürününün kategorisi bulunamadı: "${p.category}"`); });
    const globalBundles = normBundles(bundles);
    const L = Object.fromEntries(Object.entries(legal || {}).map(([k, v]) => [k, String(v ?? "").trim()]));
    window.MODEPARIO = {
      config,
      legal: { ...L, eposta: L.eposta || String(s.email || "").trim() },
      categories: list(categories).filter((c) => c && c.slug && c.active !== false),
      bundles: globalBundles,
      products: prods.map((p) => ({ ...p, bundles: bundlesFor(p, globalBundles) })),
      reviews: list(reviews).filter((r) => r && r.product && r.text && r.published !== false)
        .map((r) => ({ ...r, product: slugify(r.product), rating: Math.min(5, Math.max(1, Math.round(num(r.rating, 5)))), photos: list(r.photos).map(asset) })),
      sizeGuide: {
        head: ["Beden", "Bel (cm)", "Basen (cm)", "Kilo (kg)"],
        rows: list(sizes).filter((r) => r && r.beden).map((r) => [String(r.beden), r.bel || "", r.basen || "", r.kilo || ""]),
      },
    };
    return window.MODEPARIO;
  });
})();
