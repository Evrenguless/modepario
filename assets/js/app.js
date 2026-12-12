/* MODEPARIO — mağaza uygulaması (bağımlılıksız, GitHub Pages uyumlu) */
(window.MODEPARIO_READY || Promise.resolve(window.MODEPARIO)).then(() => {
  "use strict";
  const D = window.MODEPARIO;
  const C = D.config;
  const PAGE = document.body.dataset.page || "home";

  /* ------------------------------------------------------------------ utils */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
  const money = (n) => `${fmt.format(Math.round(n))} TL`;
  const params = new URLSearchParams(location.search);
  const catBy = (slug) => D.categories.find((c) => c.slug === slug);
  const prodBy = (slug) => D.products.find((p) => p.slug === slug);
  const prodById = (id) => D.products.find((p) => p.id === id);
  const urlProduct = (p) => `urun.html?u=${encodeURIComponent(p.slug)}`;
  const urlCat = (slug) => `magaza.html${slug ? `?k=${encodeURIComponent(slug)}` : ""}`;
  const wa = (text) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
  const pctOff = (p) => (p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  // Favoriler ve son bakılanlar: üyelik yok, bu cihazda saklanır
  const FAV_KEY = "modepario-favs", RECENT_KEY = "modepario-recent";
  const favs = {
    ids() { return store.get(FAV_KEY, []).filter((id) => D.products.some((p) => p.id === id)); },
    has(id) { return this.ids().includes(id); },
    toggle(id) {
      const l = this.ids(); const on = !l.includes(id);
      store.set(FAV_KEY, on ? [id, ...l] : l.filter((x) => x !== id));
      const p = prodById(id);
      if (on && p) pixel.track("AddToWishlist", { content_ids: [p.slug], content_name: p.name, content_type: "product", value: p.price });
      return on;
    },
  };
  const recent = {
    ids() { return store.get(RECENT_KEY, []).filter((id) => D.products.some((p) => p.id === id)); },
    push(id) { store.set(RECENT_KEY, [id, ...this.ids().filter((x) => x !== id)].slice(0, 12)); },
    clear() { store.set(RECENT_KEY, []); },
  };

  /* ------------------------------------------------------------------ Meta Pixel + çerez izni */
  // Pixel ID panelden (Ayarlar → Meta Pixel ID) girilir. ID boşsa hiçbir şey yüklenmez,
  // çerez bandı da çıkmaz. ID varsa ziyaretçi "Kabul et" demeden Meta'ya veri gitmez (KVKK).
  const CONSENT_KEY = "modepario-consent";
  const PIXEL_ID = C.metaPixelId || "";
  const pixel = {
    queue: [],
    loaded: false,
    consent() { return store.get(CONSENT_KEY, null); },
    allowed() { return !!PIXEL_ID && this.consent()?.ads === true; },
    load() {
      if (this.loaded || !this.allowed()) return;
      this.loaded = true;
      /* eslint-disable */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      /* eslint-enable */
      window.fbq("init", PIXEL_ID);
      window.fbq("track", "PageView");
      this.queue.splice(0).forEach((a) => window.fbq(...a));
    },
    // Olaylar izin verilene kadar bekletilir; izin gelince aynı sayfadaki olaylar da gönderilir.
    track(event, data = {}, eventID) {
      if (!PIXEL_ID) return;
      const args = ["track", event, { currency: C.currency || "TRY", ...data }, ...(eventID ? [{ eventID }] : [])];
      if (this.loaded) window.fbq(...args); else this.queue.push(args);
    },
    item: (p, qty = 1, size = "") => ({ id: p.slug, quantity: qty, item_price: p.price, ...(size ? { variant: size } : {}) }),
  };
  const consentBar = (force) => {
    if (!PIXEL_ID || (!force && pixel.consent())) return;
    $("#consent")?.remove();
    document.body.insertAdjacentHTML("beforeend", `
      <div class="cookiebar" id="consent" role="dialog" aria-live="polite" aria-label="Çerez tercihleri">
        <p><b>Çerezler</b> Sitenin çalışması için gerekli çerezleri kullanıyoruz. İzin verirsen reklamlarımızı ölçmek için Meta (Facebook / Instagram) çerezleri de kullanılır. <a href="bilgi.html#kvkk">Ayrıntılar</a></p>
        <div class="cookiebar-btns"><button class="btn btn-ghost" data-consent="0">Sadece gerekli</button><button class="btn" data-consent="1">Kabul et</button></div>
      </div>`);
    requestAnimationFrame(() => $("#consent")?.classList.add("show"));
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-consent]");
    if (b) {
      store.set(CONSENT_KEY, { ads: b.dataset.consent === "1", at: new Date().toISOString() });
      $("#consent")?.remove();
      if (pixel.allowed()) pixel.load();
      else if (pixel.loaded) location.reload(); // izin geri alındı: yüklü pikseli bırak
      return;
    }
    if (e.target.closest("[data-cookie-settings]")) { e.preventDefault(); consentBar(true); }
  });
  const isLight = (hex) => {
    const h = (hex || "#888").replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 > 165;
  };

  /* ------------------------------------------------------------------ icons */
  const I = {
    search: '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
    expand: '<svg class="icon" viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    close: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg class="icon" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg class="icon" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    truck: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    cash: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="1"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/></svg>',
    ret: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="m8 5-4 4 4 4"/></svg>',
    bolt: '<svg class="icon" viewBox="0 0 24 24"><path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/></svg>',
    box: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    shield: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    ruler: '<svg class="icon" viewBox="0 0 24 24"><path d="m3 17 14-14 4 4L7 21l-4-4Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/></svg>',
    share: '<svg class="icon" viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    link: '<svg class="icon" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    play: '<svg class="icon" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',
    muted: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>',
    sound: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    heart: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    user: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>',
    lock: '<svg class="icon" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    ig: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/></svg>',
    mail: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/></svg>',
    waFill: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
  };

  /* ------------------------------------------------------------------ media */
  const imgLabel = (i) => (i === 0 ? "Ürün görseli" : i === 1 ? "Model görseli" : "Detay görseli");
  function media(p, i = 0, cls = "", eager = false) {
    const src = (p.images || [])[i];
    if (src) return `<img class="${cls}" src="${esc(src)}" alt="${esc(p.name)} — ${imgLabel(i).toLowerCase()}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
    const light = isLight(p.tone);
    return `<div class="ph ${i % 2 ? "alt" : ""} ${cls}" style="--tone:${esc(p.tone)}" role="img" aria-label="${esc(p.name)} — görsel yakında"><span class="ph-mono ${light ? "dark" : ""}">M</span><span class="ph-tag ${light ? "dark" : ""}">${imgLabel(i)}</span></div>`;
  }
  const imageCount = (p) => (p.images || []).length || 3;


  /* ------------------------------------------------------------------ tahmini teslim */
  // Türkiye saatine göre: hafta sonu + sabit resmi tatiller + paneldeki bayram günleri iş günü sayılmaz.
  const TR_MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const TR_DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const trNow = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { date: new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day)), h: +parts.hour % 24, m: +parts.minute };
  };
  const iso = (d) => d.toISOString().slice(0, 10);
  const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
  const isWorkday = (d) => {
    const wd = d.getUTCDay();
    if (wd === 0 || wd === 6) return false;
    const md = iso(d).slice(5);
    if (["01-01", "04-23", "05-01", "05-19", "07-15", "08-30", "10-29"].includes(md)) return false;
    return !(C.holidays || []).includes(iso(d));
  };
  const nextWorkday = (d, n) => { let x = d; while (n > 0) { x = addDays(x, 1); if (isWorkday(x)) n--; } return x; };
  function deliveryEstimate() {
    const now = trNow();
    const sameDay = C.cutoffHour != null && isWorkday(now.date) && now.h < C.cutoffHour;
    const ship = sameDay ? now.date : nextWorkday(now.date, Math.max(1, C.dispatchDays || 1));
    const from = nextWorkday(ship, C.deliveryMin), to = nextWorkday(ship, Math.max(C.deliveryMin, C.deliveryMax));
    const left = sameDay ? (C.cutoffHour * 60) - (now.h * 60 + now.m) : 0;
    return { sameDay, ship, from, to, left, today: now.date };
  }
  const dayName = (d, today) => { const diff = Math.round((d - today) / 864e5); return diff === 0 ? "bugün" : diff === 1 ? "yarın" : TR_DAYS[d.getUTCDay()]; };
  const rangeText = (a, b) => {
    if (iso(a) === iso(b)) return `${a.getUTCDate()} ${TR_MONTHS[a.getUTCMonth()]} ${TR_DAYS[a.getUTCDay()]}`;
    return a.getUTCMonth() === b.getUTCMonth()
      ? `${a.getUTCDate()} – ${b.getUTCDate()} ${TR_MONTHS[a.getUTCMonth()]}`
      : `${a.getUTCDate()} ${TR_MONTHS[a.getUTCMonth()]} – ${b.getUTCDate()} ${TR_MONTHS[b.getUTCMonth()]}`;
  };
  function etaHTML() {
    if (!C.deliveryEstimate) return `<div class="ship-note">${I.truck}<span><b>${esc(C.dispatchText || "1–3 iş günü içinde kargoda.")}</b> ${C.cashOnDelivery ? "Kapıda ödeme seçeneğiyle." : ""}</span></div>`;
    const e = deliveryEstimate();
    const hh = Math.floor(e.left / 60), mm = e.left % 60;
    const hm = hh ? `${hh} saat${mm ? ` ${mm} dk` : ""}` : `${mm} dk`;
    const shipLine = e.sameDay
      ? `<b>${hm}</b> içinde sipariş verirsen <b>bugün kargoda</b>`
      : `Siparişin <b>${dayName(e.ship, e.today)}</b> kargoya verilir`;
    return `<div class="eta" id="eta">
        <span class="eta-ic">${I.truck}</span>
        <div><p class="eta-main">Tahmini teslim: <b>${rangeText(e.from, e.to)}</b></p>
        <p class="eta-sub">${shipLine}${C.cashOnDelivery ? " · Kapıda ödeme" : ""}</p></div>
      </div>`;
  }

  /* ------------------------------------------------------------------ cart */
  const CART_KEY = "modepario-cart-v3";
  const cart = {
    lines: store.get(CART_KEY, []).filter((l) => prodById(l.id)),
    save() { store.set(CART_KEY, this.lines); renderCart(); updateCount(); },
    add(id, color, size, qty = 1) {
      const key = `${id}|${color}|${size}`;
      const ex = this.lines.find((l) => l.key === key);
      if (ex) ex.qty += qty; else this.lines.push({ key, id, color, size, qty });
      this.save();
      const p = prodById(id);
      if (p) pixel.track("AddToCart", { content_ids: [p.slug], content_name: p.name, content_type: "product", contents: [pixel.item(p, qty, size)], value: Math.round(p.price * qty * (1 - bundleRate(qty, p))) });
    },
    setQty(key, qty) {
      const l = this.lines.find((x) => x.key === key);
      if (!l) return;
      l.qty = Math.max(0, Math.min(20, qty));
      if (!l.qty) this.lines = this.lines.filter((x) => x.key !== key);
      this.save();
    },
    clear() { this.lines = []; this.save(); },
    count() { return this.lines.reduce((s, l) => s + l.qty, 0); },
  };

  // "Çok al az öde": aynı üründen toplam adet arttıkça indirim oranı yükselir (farklı renk/beden birlikte sayılır).
  function bundleRate(qty, p) {
    let r = 0;
    for (const b of (p ? p.bundles : D.bundles) || []) if (qty >= b.qty) r = b.discount;
    return r;
  }
  function totals(lines = cart.lines) {
    const perProduct = {};
    lines.forEach((l) => { perProduct[l.id] = (perProduct[l.id] || 0) + l.qty; });
    let subtotal = 0, discount = 0;
    const rows = lines.map((l) => {
      const p = prodById(l.id);
      const gross = p.price * l.qty;
      const rate = bundleRate(perProduct[l.id], p);
      const off = Math.round(gross * rate);
      subtotal += gross; discount += off;
      return { ...l, p, gross, rate, net: gross - off };
    });
    const afterDiscount = subtotal - discount;
    const shipping = !rows.length || afterDiscount >= C.freeShippingThreshold ? 0 : C.shippingFee;
    return { rows, subtotal, discount, shipping, total: afterDiscount + shipping, afterDiscount };
  }

  /* ------------------------------------------------------------------ logo */
  // Koyu (krem zemin) ve açık (fotoğraf / koyu yeşil zemin) sürüm. Header ana sayfada fotoğrafın üstündeyken açık sürüm görünür.
  const LOGO = `<img class="logo-d" src="assets/images/logo/modepario-logo.webp?v=2" alt="${esc(C.brand)}" width="700" height="180">`;
  const LOGO_L = `<img class="logo-l" src="assets/images/logo/modepario-logo-acik.webp?v=2" alt="" aria-hidden="true" width="700" height="180">`;

  /* ------------------------------------------------------------------ shell */
  function shell() {
    const over = PAGE === "home";
    const nav = [
      ["Mağaza", urlCat(), PAGE === "shop" && !params.get("k")],
      ...D.categories.slice(0, 4).map((c) => [c.short || c.name, urlCat(c.slug), params.get("k") === c.slug]),
    ];
    document.body.insertAdjacentHTML("afterbegin", `
      <a class="sr-only" href="#main">İçeriğe geç</a>
      <div class="site-top ${over ? "over" : ""}" id="siteTop">
        <div class="announce">
          <div class="announce-side"><a href="${wa("Merhaba, siparişimin durumunu öğrenmek istiyorum.")}" target="_blank" rel="noopener">${I.truck}Kargom nerede?</a></div>
          <div class="announce-msgs" aria-live="polite">${C.announcements.map((m, i) => `<span class="${i ? "" : "on"}">${esc(m)}</span>`).join("")}</div>
          <div class="announce-side right"><a href="#" data-open="sizeguide">${I.ruler}Beden rehberi</a><a href="bilgi.html#iletisim">${I.mail}İletişim</a></div>
        </div>
        <header class="header" id="header">
          <div style="display:flex;align-items:center;gap:6px">
            <button class="icon-btn menu-btn" data-open="mnav" aria-label="Menüyü aç">${I.menu}</button>
            <nav class="nav" aria-label="Ana menü">${nav.map(([t, h, a]) => `<a href="${h}" class="${a ? "active" : ""}">${esc(t)}</a>`).join("")}</nav>
          </div>
          <a class="logo logo-img" href="index.html" aria-label="${esc(C.brand)} ana sayfa">${LOGO}${LOGO_L}</a>
          <div class="header-actions">
            <button class="icon-btn" data-open="search" aria-label="Ara">${I.search}</button>
            <a class="icon-btn hide-m" href="#" data-open="sizefinder" aria-label="Bedenini bul">${I.user}</a>
            <button class="icon-btn" data-open="favs" aria-label="Favorilerim">${I.heart}<span class="cart-count fav-count" data-n="0">0</span></button>
            <button class="icon-btn" data-open="cart" aria-label="Sepet">${I.bag}<span class="cart-count" data-n="0">0</span></button>
          </div>
        </header>
      </div>`);

    const year = new Date().getFullYear();
    document.body.insertAdjacentHTML("beforeend", `
      <footer class="footer">
        <div class="footer-top">
          <div class="footer-about">
            <a class="logo logo-img" href="index.html" aria-label="${esc(C.brand)} ana sayfa">${LOGO_L.replace(' aria-hidden="true"', "").replace('alt=""', `alt="${esc(C.brand)}"`)}</a>
            <p>Kıyafetin altında görünmeyen, gün boyu hissettiren destek. Özenle seçilmiş kumaşlar, sade ve zamansız formlar.</p>
            <div class="socials">
              <a href="${esc(C.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a>
              <a href="${wa("Merhaba!")}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg class="icon" viewBox="0 0 24 24" style="fill:currentColor;stroke:none">${I.waFill.replace(/<\/?svg[^>]*>/g, "")}</svg></a>
              <a href="mailto:${esc(C.email)}" aria-label="E-posta">${I.mail}</a>
            </div>
          </div>
          <div><h4>Mağaza</h4><ul>${D.categories.map((c) => `<li><a href="${urlCat(c.slug)}">${esc(c.name)}</a></li>`).join("")}<li><a href="${urlCat()}">Tüm ürünler</a></li></ul></div>
          <div><h4>Yardım</h4><ul>
            <li><a href="${wa("Merhaba, siparişimin durumunu öğrenmek istiyorum.")}" target="_blank" rel="noopener">Sipariş takibi</a></li>
            <li><a href="bilgi.html#kargo">Kargo ve teslimat</a></li>
            <li><a href="bilgi.html#iade">İade ve değişim</a></li>
            <li><a href="#" data-open="sizeguide">Beden rehberi</a></li>
            <li><a href="bilgi.html#sss">Sıkça sorulan sorular</a></li></ul></div>
          <div><h4>Kurumsal</h4><ul>
            <li><a href="bilgi.html#hakkimizda">Hakkımızda</a></li>
            <li><a href="bilgi.html#iletisim">İletişim</a></li>
            <li><a href="bilgi.html#mesafeli-satis">Mesafeli satış sözleşmesi</a></li>
            <li><a href="bilgi.html#on-bilgilendirme">Ön bilgilendirme formu</a></li>
            <li><a href="bilgi.html#kvkk">KVKK ve gizlilik</a></li>${PIXEL_ID ? `<li><a href="#" data-cookie-settings>Çerez tercihleri</a></li>` : ""}</ul></div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${esc(C.brand)}. Tüm hakları saklıdır.</span>
          <div class="pay-icons">${C.cashOnDelivery ? "<span>KAPIDA NAKİT</span><span>KAPIDA KART</span>" : ""}<span>HAVALE / EFT</span>${C.paymentLink ? "<span>ONLINE KART</span>" : ""}</div>
        </div>
      </footer>

      <nav class="tabbar" id="tabbar" aria-label="Hızlı menü">
        <a href="index.html" class="${PAGE === "home" ? "on" : ""}" aria-label="Ana sayfa"><svg class="tab-home" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 3.5 10.3V20.5h6v-5.8h5v5.8h6V10.3Z"/></svg></a>
        <button data-open="favs" data-tab="favs" aria-label="Favorilerim">${I.heart}<span class="cart-count fav-count" data-n="0">0</span></button>
        <button data-open="mnav" data-tab="mnav" class="tab-text">Menü</button>
        <button data-open="cart" data-tab="cart" aria-label="Sepet">${I.bag}<span class="cart-count" data-n="0">0</span></button>
        <a href="${wa("Merhaba, bir ürün hakkında bilgi almak istiyorum.")}" target="_blank" rel="noopener" aria-label="WhatsApp ile yaz">${I.waFill}</a>
      </nav>
      <a class="wa-float" href="${wa("Merhaba, bir ürün hakkında bilgi almak istiyorum.")}" target="_blank" rel="noopener" aria-label="WhatsApp ile soru sor"><span>Soru sor</span><i>${I.waFill}</i></a>

      <div class="mnav" id="mnav" aria-hidden="true">
        <div class="scrim" data-close></div>
        <div class="mnav-panel" role="dialog" aria-label="Menü">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="logo logo-img logo-sm">${LOGO}</span><button class="icon-btn" data-close aria-label="Kapat">${I.close}</button></div>
          <button class="mnav-search" data-open="search">${I.search}<span>Ürün ara</span></button>
          <nav class="mnav-links">
            <a href="${urlCat()}">Tüm ürünler <span>${D.products.length}</span></a>
            ${D.categories.map((c) => `<a href="${urlCat(c.slug)}">${esc(c.name)} <span>${D.products.filter((p) => p.category === c.slug).length}</span></a>`).join("")}
          </nav>
          <div class="mnav-foot">
            <a href="#" data-open="favs">Favorilerim</a>
            <a href="#" data-open="sizefinder">Bedenini bul</a>
            <a href="bilgi.html#kargo">Kargo ve iade</a>
            <a href="bilgi.html#iletisim">İletişim</a>
            <a href="${wa("Merhaba!")}" target="_blank" rel="noopener">WhatsApp destek</a>
          </div>
        </div>
      </div>

      <div class="drawer" id="cart" aria-hidden="true">
        <div class="scrim" data-close></div>
        <aside class="drawer-panel" role="dialog" aria-label="Sepet">
          <div class="drawer-head"><h3>Sepetim</h3><button class="icon-btn" data-close aria-label="Sepeti kapat">${I.close}</button></div>
          <div class="ship-bar" id="shipBar"></div>
          <div class="drawer-body" id="cartBody"></div>
          <div class="drawer-foot" id="cartFoot"></div>
        </aside>
      </div>

      <div class="drawer" id="favs" aria-hidden="true">
        <div class="scrim" data-close></div>
        <aside class="drawer-panel" role="dialog" aria-label="Favorilerim">
          <div class="drawer-head"><h3>Favorilerim</h3><button class="icon-btn" data-close aria-label="Favorileri kapat">${I.close}</button></div>
          <p class="fav-note">Favorilerin bu cihazda saklanır.</p>
          <div class="drawer-body" id="favBody"></div>
        </aside>
      </div>

      <div class="search" id="search" aria-hidden="true">
        <div class="scrim" data-close></div>
        <div class="search-panel" role="dialog" aria-label="Ürün ara">
          <div class="search-field">${I.search}<input id="searchInput" type="search" placeholder="Ne arıyorsun?" autocomplete="off" aria-label="Ürün ara"><button class="icon-btn" data-close aria-label="Aramayı kapat">${I.close}</button></div>
          <p class="search-hint" id="searchHint">Popüler: ${D.categories.map((c) => `<a class="link-line" style="margin-right:14px;letter-spacing:.1em" href="${urlCat(c.slug)}">${esc(c.short || c.name)}</a>`).join("")}</p>
          <div class="grid search-results" id="searchResults"></div>
        </div>
      </div>

      <div class="modal" id="sizeguide" aria-hidden="true">
        <div class="scrim" data-close></div>
        <div class="modal-panel" role="dialog" aria-labelledby="sgTitle">
          <button class="icon-btn modal-close" data-close aria-label="Kapat">${I.close}</button>
          <span class="eyebrow">Beden rehberi</span>
          <h2 class="h3" id="sgTitle" style="margin-top:12px;font-size:32px">Doğru bedeni seç</h2>
          <p style="color:var(--muted);font-size:14px">Ölçülerini çıplak ten üzerinden, mezurayı sıkmadan al. İki beden arasında kalırsan, daha rahat kullanım için büyük bedeni; daha sıkı toparlama için küçük bedeni seç.</p>
          <table class="size-table" id="sizeTable"></table>
          <p style="color:var(--muted);font-size:13px">Emin olamadın mı? <a class="link-line" style="letter-spacing:.08em" href="${wa("Merhaba, beden seçimi için yardım almak istiyorum. Boyum: , Kilom: ")}" target="_blank" rel="noopener">WhatsApp'tan sor</a></p>
        </div>
      </div>

      <div class="modal" id="sizefinder" aria-hidden="true">
        <div class="scrim" data-close></div>
        <div class="modal-panel sf-panel" role="dialog" aria-labelledby="sfTitle">
          <button class="icon-btn modal-close" data-close aria-label="Kapat">${I.close}</button>
          <span class="eyebrow">Beden asistanı</span>
          <h2 class="h3" id="sfTitle" style="margin-top:12px;font-size:30px">Bedenini 30 saniyede bul.</h2>
          <div class="range-row"><label for="sfH">Boyun <output id="sfHo">165 cm</output></label><input id="sfH" type="range" min="145" max="195" value="165"></div>
          <div class="range-row"><label for="sfW">Kilon <output id="sfWo">62 kg</output></label><input id="sfW" type="range" min="40" max="120" value="62"></div>
          <div class="finder-result"><span class="size" id="sfRes">M</span><p><b id="sfLabel">Önerilen beden</b><span id="sfNote">Bu öneri ürün sayfalarında “Öneri” olarak işaretlenir.</span></p></div>
          <button class="btn btn-block" id="sfGo" type="button">Bedenimi kaydet</button>
          <p class="sf-foot">Ölçülerine göre emin olmak istersen <a href="#" data-open="sizeguide" class="link-line" style="letter-spacing:.06em">beden tablosuna</a> bak.</p>
        </div>
      </div>

      <div class="lb" id="lb" aria-hidden="true" role="dialog" aria-label="Görsel görüntüleyici">
        <button class="icon-btn lb-close" id="lbClose" aria-label="Kapat">${I.close}</button>
        <span class="lb-count" id="lbCount"></span>
        <div class="lb-slides" id="lbSlides"></div>
        <div class="lb-dots" id="lbDots"></div>
        <p class="lb-hint">Yakınlaştırmak için dokun</p>
      </div>

      <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

    // size table
    const rec = store.get("modepario-size", null);
    $("#sizeTable").innerHTML = `<thead><tr>${D.sizeGuide.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${D.sizeGuide.rows.map((r) => `<tr class="${rec && rec.size === r[0] ? "hl" : ""}">${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;

    // announcement rotation
    const msgs = $$(".announce-msgs span");
    if (msgs.length > 1) {
      let i = 0;
      setInterval(() => { msgs[i].classList.remove("on"); i = (i + 1) % msgs.length; msgs[i].classList.add("on"); }, 4200);
    }

    // header over hero
    const top = $("#siteTop");
    const waF = $(".wa-float");
    const onScroll = () => {
      top.classList.toggle("scrolled", !over || window.scrollY > 40);
      if (over && waF) waF.classList.toggle("hide", window.scrollY < window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // overlays
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open]");
      if (opener) {
        e.preventDefault();
        // alt menüde açık olan sekmeye tekrar dokununca kapanır
        if (opener.dataset.tab && opener.classList.contains("open")) closeLayers();
        else openLayer(opener.dataset.open);
        return;
      }
      if (e.target.closest("[data-close]")) closeLayers();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLayers(); });

    // search
    const input = $("#searchInput");
    input.addEventListener("input", () => {
      const q = norm(input.value.trim());
      const res = q.length < 2 ? [] : D.products.filter((p) => norm(`${p.name} ${p.subtitle || ""} ${catBy(p.category)?.name || ""}`).includes(q));
      $("#searchResults").innerHTML = res.slice(0, 10).map((p) => card(p, { quick: false })).join("");
      $("#searchHint").style.display = q.length < 2 ? "" : "none";
      if (q.length >= 2 && !res.length) $("#searchResults").innerHTML = `<p style="grid-column:1/-1;color:var(--muted)">“${esc(input.value)}” için sonuç bulunamadı.</p>`;
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && input.value.trim()) location.href = `magaza.html?q=${encodeURIComponent(input.value.trim())}`; });

    // cart events (delegated)
    $("#cart").addEventListener("click", (e) => {
      const b = e.target.closest("[data-qty]");
      if (b) { const l = cart.lines.find((x) => x.key === b.dataset.key); if (l) cart.setQty(l.key, l.qty + Number(b.dataset.qty)); }
      const r = e.target.closest("[data-remove]");
      if (r) cart.setQty(r.dataset.remove, 0);
      const u = e.target.closest("[data-ups]");
      if (u) {
        const p = prodById(Number(u.dataset.ups));
        const sel = u.closest(".ups").querySelector(".ups-size");
        if (sel && !sel.value) { sel.classList.add("invalid"); sel.focus(); toast(`Önce ${(p.sizeLabel || "beden").toLocaleLowerCase("tr-TR")} seç`); return; }
        const size = sel ? sel.value : (p.sizes || [])[0] || "";
        cart.add(p.id, p.colors?.[0]?.name || "", size, 1);
        toast(`${p.name}${size ? ` (${size})` : ""} sepete eklendi`);
      }
    });

    // quick add (cards anywhere)
    document.addEventListener("click", (e) => {
      const q = e.target.closest("[data-quick]");
      if (!q) return;
      e.preventDefault();
      const p = prodById(Number(q.dataset.quick));
      cart.add(p.id, p.colors?.[0]?.name || "", q.dataset.size || "", 1);
      toast(`${p.name}${q.dataset.size ? ` (${q.dataset.size})` : ""} sepete eklendi`);
      openLayer("cart");
    });

    // favori kalbi (kartlar, ürün sayfası, favoriler paneli)
    document.addEventListener("click", (e) => {
      if (e.target.closest("#shareCopy")) {
        const url = location.href.split("#")[0];
        const done = () => toast("Link kopyalandı");
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, () => prompt("Linki kopyala:", url));
        else prompt("Linki kopyala:", url);
        return;
      }
      const f = e.target.closest("[data-fav]");
      if (!f) return;
      e.preventDefault();
      e.stopPropagation();
      const p = prodById(+f.dataset.fav);
      const on = favs.toggle(p.id);
      renderFavs();
      toast(on ? `${p.name} favorilere eklendi` : `${p.name} favorilerden çıkarıldı`);
    }, true);
    renderFavs();
    bindFinder();

    $("#cart").addEventListener("change", (e) => { if (e.target.matches(".ups-size")) e.target.classList.remove("invalid"); });
    bindLB();

    renderCart();
    updateCount();
  }

  const norm = (s) => s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  let lastFocus = null;
  function openLayer(id) {
    closeLayers(true);
    const el = document.getElementById(id);
    if (!el) return;
    lastFocus = document.activeElement;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    $$("[data-tab]").forEach((t) => t.classList.toggle("open", t.dataset.tab === id));
    document.body.classList.add("lock");
    if (id === "search") setTimeout(() => $("#searchInput").focus(), 50);
    else setTimeout(() => el.querySelector("[data-close].icon-btn, button")?.focus(), 50);
  }
  function closeLayers(silent) {
    $$(".mnav.open, .drawer.open, .search.open, .modal.open").forEach((el) => { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); });
    $$("[data-tab]").forEach((t) => t.classList.remove("open"));
    document.body.classList.remove("lock");
    if (!silent && lastFocus) lastFocus.focus?.();
  }
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function updateCount() {
    const n = cart.count();
    $$(".cart-count:not(.fav-count)").forEach((el) => { el.textContent = n; el.dataset.n = n; });
  }

  function lineHTML(r, editable = true) {
    const meta = [r.color, r.size].filter(Boolean).join(" / ");
    return `<div class="line">
      <a class="line-media" href="${urlProduct(r.p)}">${media(r.p, 0)}</a>
      <div>
        <h4><a href="${urlProduct(r.p)}">${esc(r.p.name)}</a></h4>
        <small>${esc(meta)}${editable ? "" : ` · ${r.qty} adet`}</small>
        ${editable ? `<div style="display:flex;align-items:center"><div class="qty"><button data-qty="-1" data-key="${esc(r.key)}" aria-label="Azalt">−</button><span>${r.qty}</span><button data-qty="1" data-key="${esc(r.key)}" aria-label="Arttır">+</button></div><button class="remove" data-remove="${esc(r.key)}">Kaldır</button></div>` : ""}
      </div>
      <div class="line-price">${r.rate ? `<s>${money(r.gross)}</s>` : ""}${money(r.net)}${r.rate ? `<em>%${Math.round(r.rate * 100)} paket indirimi</em>` : ""}</div>
    </div>`;
  }

  function renderFavs() {
    const ids = favs.ids();
    $$(".fav-count").forEach((el) => { el.textContent = ids.length; el.dataset.n = ids.length; });
    $$("[data-fav]").forEach((b) => { const on = ids.includes(+b.dataset.fav); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    const body = $("#favBody");
    if (!body) return;
    body.innerHTML = ids.length
      ? `<div class="grid fav-grid">${ids.map((id) => card(prodById(id), { quick: false })).join("")}</div>`
      : `<div class="empty"><p>Henüz favorin yok.</p><span class="fav-empty-hint">Beğendiğin ürünlerde ${I.heart} simgesine dokun, burada saklansın.</span><a class="btn" href="${urlCat()}">Ürünlere göz at</a></div>`;
  }
  const favBtn = (p, cls = "") => `<button class="fav-btn ${cls} ${favs.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-pressed="${favs.has(p.id)}" aria-label="${esc(p.name)} favorilere ekle">${I.heart}</button>`;

  function renderCart() {
    const body = $("#cartBody");
    if (!body) return;
    const t = totals();
    const left = C.freeShippingThreshold - t.afterDiscount;
    $("#shipBar").innerHTML = !t.rows.length ? `<b>${money(C.freeShippingThreshold)}</b> ve üzeri siparişlerde kargo ücretsiz.` :
      left > 0 ? `Ücretsiz kargo için <b>${money(left)}</b> daha ekle.<div class="ship-track"><i style="width:${Math.min(100, (t.afterDiscount / C.freeShippingThreshold) * 100)}%"></i></div>` :
      `<b>Tebrikler!</b> Kargon ücretsiz.<div class="ship-track"><i style="width:100%"></i></div>`;
    if (!t.rows.length) {
      body.innerHTML = `<div class="empty"><p>Sepetin şu an boş.</p><a class="btn" href="${urlCat()}">Alışverişe başla</a></div>`;
      $("#cartFoot").innerHTML = "";
      return;
    }
    const sug = suggestions(t.rows);
    body.innerHTML = t.rows.map((r) => lineHTML(r)).join("") + (sug.length ? `<div class="upsell">
      <div class="upsell-head"><b>Bununla iyi gider</b>${left > 0 ? `<span>Ücretsiz kargoya ${money(left)} kaldı</span>` : ""}</div>
      ${sug.map(upsellHTML).join("")}
    </div>` : "");
    $("#cartFoot").innerHTML = `
      <div class="sum-row"><span>Ara toplam</span><span>${money(t.subtotal)}</span></div>
      ${t.discount ? `<div class="sum-row discount"><span>Çok al az öde indirimi</span><span>−${money(t.discount)}</span></div>` : ""}
      <div class="sum-row"><span>Kargo</span><span>${t.shipping ? money(t.shipping) : "Ücretsiz"}</span></div>
      <div class="sum-row total"><span>Toplam</span><span>${money(t.total)}</span></div>
      <a class="btn btn-block" href="odeme.html">Siparişi tamamla ${I.arrow}</a>
      <p style="text-align:center;font-size:12px;color:var(--muted);margin:12px 0 0">${C.cashOnDelivery ? "Kapıda nakit veya kartla ödeme seçeneği" : "Güvenli ödeme"}</p>`;
  }

  /* ------------------------------------------------------------------ price tag */
  // Fiyat kutusu + 2'li paket şeridi ("2 alana %14 indirim · 644 TL")
  const dealOf = (p) => {
    const b = (p.bundles || []).filter((x) => x.discount > 0).sort((a, b) => a.qty - b.qty)[0];
    return b ? { qty: b.qty, pct: Math.round(b.discount * 100), unit: p.price * (1 - b.discount) } : null;
  };
  const priceTag = (p, big) => {
    const off = pctOff(p), d = dealOf(p);
    return `<div class="ptag ${big ? "ptag-lg" : ""}">
      <div class="ptag-row"><span class="ptag-now"><span${big ? ' id="priceNow"' : ""}>${money(p.price)}</span>${off ? `<em>-%${off}</em>` : ""}</span>${p.compareAt ? `<s class="ptag-was">${money(p.compareAt)}</s>` : ""}</div>
      ${d ? `<div class="ptag-deal"><span>${d.qty} alana %${d.pct}<span class="ptag-x"> indirim</span></span><b>${big ? "Adet " : ""}${money(d.unit)}</b></div>` : ""}
    </div>`;
  };

  /* ------------------------------------------------------------------ reviews */
  const revsOf = (p) => (D.reviews || []).filter((r) => r.product === p.slug);
  const ratingOf = (p) => {
    const r = revsOf(p);
    return r.length ? { avg: r.reduce((a, x) => a + (Number(x.rating) || 5), 0) / r.length, n: r.length } : null;
  };
  const starsHTML = (v) => `<span class="stars" aria-label="5 üzerinden ${v.toFixed(1)} puan">${[1, 2, 3, 4, 5].map((i) => `<i class="${v >= i - 0.25 ? "on" : v >= i - 0.75 ? "half" : ""}">★</i>`).join("")}</span>`;
  const fmtDate = (d) => { try { return new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); } catch (_) { return ""; } };

  /* ------------------------------------------------------------------ lightbox (tam ekran galeri) */
  const lb = { open: false };
  function openLB(srcs, start = 0, alt = "") {
    if (!srcs.length) return;
    const el = $("#lb"), sl = $("#lbSlides");
    sl.classList.remove("zoomed");
    sl.innerHTML = srcs.map((src, i) => `<div class="lb-slide"><img src="${esc(src)}" alt="${esc(alt)} ${i + 1}" draggable="false"></div>`).join("");
    $("#lbDots").innerHTML = srcs.length > 1 ? srcs.map((_, i) => `<i class="${i === start ? "on" : ""}"></i>`).join("") : "";
    const upd = () => {
      const i = Math.round(sl.scrollLeft / sl.clientWidth);
      $("#lbCount").textContent = srcs.length > 1 ? `${i + 1} / ${srcs.length}` : "";
      $$("#lbDots i").forEach((d, j) => d.classList.toggle("on", j === i));
    };
    sl.onscroll = upd;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
    requestAnimationFrame(() => { sl.scrollLeft = sl.clientWidth * start; upd(); });
    if (!lb.open) history.pushState({ lb: 1 }, "");
    lb.open = true;
    $("#lbClose").focus();
  }
  function closeLB(fromPop) {
    if (!lb.open) return;
    lb.open = false;
    $("#lb").classList.remove("open");
    $("#lb").setAttribute("aria-hidden", "true");
    if (!document.querySelector(".mnav.open, .drawer.open, .search.open, .modal.open")) document.body.classList.remove("lock");
    if (!fromPop && history.state && history.state.lb) history.back();
  }
  function bindLB() {
    const sl = $("#lbSlides");
    $("#lbClose").addEventListener("click", () => closeLB());
    window.addEventListener("popstate", () => closeLB(true));
    document.addEventListener("keydown", (e) => {
      if (!lb.open) return;
      if (e.key === "Escape") closeLB();
      if (e.key === "ArrowRight") sl.scrollBy({ left: sl.clientWidth, behavior: "smooth" });
      if (e.key === "ArrowLeft") sl.scrollBy({ left: -sl.clientWidth, behavior: "smooth" });
    });
    // dokun: yakınlaştır / uzaklaştır (yakınken sürükleyerek gezilir)
    sl.addEventListener("click", (e) => {
      const slide = e.target.closest(".lb-slide");
      if (!slide) return;
      if (e.target === slide && !slide.classList.contains("zoom")) { closeLB(); return; }
      const z = !slide.classList.contains("zoom");
      const r = slide.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      $$(".lb-slide.zoom", sl).forEach((x) => { x.classList.remove("zoom"); x.scrollTo(0, 0); });
      sl.classList.toggle("zoomed", z);
      if (z) {
        slide.classList.add("zoom");
        requestAnimationFrame(() => slide.scrollTo(fx * slide.scrollWidth - r.width / 2, fy * slide.scrollHeight - r.height / 2));
      }
    });
  }

  /* ------------------------------------------------------------------ ürün tanıtım videosu */
  // Sessiz başlar; ekranda görününce oynar, çıkınca durur. Veri tasarrufu / azaltılmış hareket açıksa
  // kendiliğinden oynamaz, müşteri oynat tuşuna basar.
  function bindVideo() {
    const v = $("#pvid");
    if (!v) return;
    const box = v.closest(".pvid-frame"), playBtn = $("#pvidPlay"), soundBtn = $("#pvidSound");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
    let userPaused = false;
    const sync = () => box.classList.toggle("playing", !v.paused);
    v.addEventListener("play", sync); v.addEventListener("pause", sync);
    v.addEventListener("error", () => box.closest(".pvid")?.remove(), true);
    const play = () => { v.preload = "auto"; const r = v.play(); if (r && r.catch) r.catch(() => sync()); };
    playBtn.addEventListener("click", () => { userPaused = false; play(); });
    v.addEventListener("click", () => { if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); } });
    soundBtn.addEventListener("click", () => {
      v.muted = !v.muted;
      soundBtn.innerHTML = v.muted ? I.muted : I.sound;
      soundBtn.setAttribute("aria-label", v.muted ? "Sesi aç" : "Sesi kapat");
      if (!v.muted && v.paused) { userPaused = false; play(); }
    });
    $(".stage-video")?.addEventListener("click", (e) => {
      e.preventDefault();
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      userPaused = false; play();
    });
    $("#pvidBuy")?.addEventListener("click", (e) => {
      e.preventDefault();
      $(".buy-actions")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((en) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.5) { if (!calm && !userPaused) play(); }
        else if (!v.paused) v.pause();
      }), { threshold: [0, 0.5] }).observe(v);
      // Ekrana yaklaşınca yüklemeye başla
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { v.preload = "metadata"; o.disconnect(); } }, { rootMargin: "600px" }).observe(v);
    }
  }

  /* ------------------------------------------------------------------ cart upsell ("Bununla iyi gider") */
  function suggestions(rows, max = 2) {
    const inCart = new Set(rows.map((r) => r.p.id));
    const out = [];
    const push = (x) => { if (x && !inCart.has(x.id) && !out.includes(x)) out.push(x); };
    rows.forEach((r) => (r.p.pairs || []).forEach((sl) => push(prodBy(sl))));
    D.products.filter((x) => x.bestSeller).forEach(push);
    [...D.products].sort((a, b) => a.price - b.price).forEach(push);
    return out.slice(0, max);
  }
  function upsellHTML(p) {
    const sizes = p.sizes || [];
    const rec = store.get("modepario-size", null);
    const pre = sizes.length === 1 ? sizes[0] : matchSize(sizes, rec?.size) || "";
    return `<div class="ups">
      <a class="ups-media" href="${urlProduct(p)}" aria-label="${esc(p.name)}">${media(p, 0)}</a>
      <div class="ups-info">
        <a class="ups-name" href="${urlProduct(p)}">${esc(p.name)}</a>
        <div class="ups-price">${money(p.price)}${p.compareAt ? `<s>${money(p.compareAt)}</s>` : ""}</div>
        ${sizes.length > 1 ? `<select class="ups-size" aria-label="${esc(p.sizeLabel || "Beden")}"><option value="">${esc(p.sizeLabel || "Beden")} seç</option>${sizes.map((z) => `<option ${z === pre ? "selected" : ""} ${(p.soldOut || []).includes(z) ? "disabled" : ""}>${esc(z)}</option>`).join("")}</select>` : ""}
      </div>
      <button class="ups-add" data-ups="${p.id}" aria-label="${esc(p.name)} sepete ekle">Ekle</button>
    </div>`;
  }

  /* ------------------------------------------------------------------ beden asistanı (pencere) */
  // Ürün sayfasında: product + onPick verilir; öneri o ürünün bedenine eşlenir ve "seç" butonu çıkar.
  const finderCtx = { product: null, onPick: null };
  function bindFinder() {
    const fH = $("#sfH"), fW = $("#sfW");
    if (!fH) return;
    const saved = store.get("modepario-size", null);
    if (saved) { fH.value = saved.h; fW.value = saved.w; }
    const calc = () => {
      const h = +fH.value, w = +fW.value, base = recommendSize(h, w);
      const p = finderCtx.product, m = p ? matchSize(p.sizes, base) : null;
      $("#sfHo").textContent = `${h} cm`; $("#sfWo").textContent = `${w} kg`;
      $("#sfRes").textContent = m || base;
      $("#sfLabel").textContent = p ? (m ? "Bu üründe önerilen beden" : "Önerilen beden") : "Önerilen beden";
      $("#sfNote").textContent = p ? (m ? `${p.name} için ${m} bedeni sana uygun görünüyor.` : "Bu üründe birebir karşılığı yok; beden tablosuna bakmanı öneririz.") : "Bu öneri ürün sayfalarında “Öneri” olarak işaretlenir.";
      $("#sfGo").textContent = p && m ? `${m} bedeni seç` : "Bedenimi kaydet";
      return { h, w, base, m };
    };
    fH.addEventListener("input", calc);
    fW.addEventListener("input", calc);
    $("#sfGo").addEventListener("click", () => {
      const r = calc();
      store.set("modepario-size", { h: r.h, w: r.w, size: r.base });
      if (finderCtx.onPick && r.m) finderCtx.onPick(r.m);
      else toast(`Bedenin kaydedildi: ${r.base}`);
      closeLayers();
    });
    // pencere her açıldığında güncel ürünle hesapla
    new MutationObserver(() => { if ($("#sizefinder").classList.contains("open")) calc(); }).observe($("#sizefinder"), { attributes: true, attributeFilter: ["class"] });
    calc();
  }

  /* ------------------------------------------------------------------ son baktıkların */
  function recentHTML(exceptId, title = "Son baktıkların.", eyebrow = "Kaldığın yerden devam et") {
    const list = recent.ids().filter((id) => id !== exceptId).slice(0, 8).map(prodById);
    if (!list.length) return "";
    return `<section class="section recent-sec" id="recentSec">
      <div class="section-head"><div><span class="eyebrow">${esc(eyebrow)}</span><h2 class="h2">${esc(title)}</h2></div><button class="link-line" id="recentClear" type="button">Geçmişi temizle</button></div>
      <div class="rail">${list.map((x) => card(x, { quick: false })).join("")}</div>
    </section>`;
  }
  function bindRecent() {
    $("#recentClear")?.addEventListener("click", () => { recent.clear(); $("#recentSec")?.remove(); toast("Geçmiş temizlendi"); });
  }

  /* ------------------------------------------------------------------ product card */
  function card(p, opts = {}) {
    const off = pctOff(p);
    const badges = [p.badge ? `<span class="badge ${p.badge === "Yeni" ? "dark" : ""}">${esc(p.badge)}</span>` : ""].join("");
    const sizes = p.sizes || [];
    const quick = opts.quick === false ? "" : sizes.length > 1
      ? `<div class="quick"><p>Hızlı ekle</p><div class="quick-sizes">${sizes.map((s) => `<button data-quick="${p.id}" data-size="${esc(s)}" ${(p.soldOut || []).includes(s) ? "disabled" : ""}>${esc(s)}</button>`).join("")}</div></div>`
      : `<div class="quick"><button class="btn btn-block" style="min-height:40px" data-quick="${p.id}" data-size="${esc(sizes[0] || "")}">Sepete ekle</button></div>`;
    const colors = p.colors || [];
    return `<article class="card">
      <a class="card-media" href="${urlProduct(p)}" aria-label="${esc(p.name)}">
        ${media(p, 0)}${p.images?.[1] ? media(p, 1, "second") : ""}
        <div class="badges">${badges}</div>
      </a>
      ${favBtn(p)}
      ${quick}
      <div class="card-info">
        <a class="card-name" href="${urlProduct(p)}">${esc(p.name)}</a>
        ${priceTag(p)}
        ${(() => { const rt = ratingOf(p); return rt ? `<div class="card-rate">${starsHTML(rt.avg)}<span>${rt.avg.toFixed(1)} (${rt.n})</span></div>` : ""; })()}
        <div class="card-sub">${colors.length ? `<span class="dots">${colors.map((c) => `<i class="dot" style="--c:${esc(c.hex)}" title="${esc(c.name)}"></i>`).join("")}</span><span>${colors.length} renk</span>` : `<span>${esc(p.subtitle || "")}</span>`}</div>
      </div>
    </article>`;
  }

  /* ------------------------------------------------------------------ size finder */
  function recommendSize(height, weight) {
    const rows = D.sizeGuide.rows;
    const kgCol = D.sizeGuide.head.findIndex((h) => /kilo/i.test(h));
    let idx = rows.findIndex((r) => { const [a, b] = String(r[kgCol]).split(/[–-]/).map(Number); return weight >= a && weight < b + 1; });
    if (idx < 0) idx = weight < 50 ? 0 : rows.length - 1;
    if (height >= 178 && idx < rows.length - 1) idx += 1;
    return rows[idx][0];
  }
  // Ürün bedenlerinden öneriyi karşılayanı bul ("S-M", "2-3XL" gibi aralıklar dahil).
  function matchSize(sizes, rec) {
    if (!rec || !sizes) return null;
    if (sizes.includes(rec)) return rec;
    return sizes.find((s) => {
      const m = s.match(/^(\d)-(\d)XL$/);
      if (m) return rec === `${m[1]}XL` || rec === `${m[2]}XL`;
      return s.split("-").includes(rec);
    }) || null;
  }

  /* ------------------------------------------------------------------ PAGES */
  const pages = {};

  pages.home = () => {
    const best = D.products.filter((p) => p.bestSeller).slice(0, 4);
    const fresh = D.products.filter((p) => p.isNew).concat(D.products.filter((p) => !p.isNew && !p.bestSeller)).slice(0, 4);
    const catMedia = (c) => {
      const p = D.products.find((x) => x.category === c.slug && x.images?.[1]) || D.products.find((x) => x.category === c.slug && x.images?.[0]);
      return p ? media(p, p.images[1] ? 1 : 0) : media({ name: c.name, tone: c.tone, images: [] }, 1);
    };
    const reviews = D.reviews || [];
    const faqs = [
      ["Hangi bedeni seçmeliyim?", "Sayfadaki “Bedenini bul” aracına boy ve kilonu girerek öneri alabilir, ürün sayfalarındaki beden rehberinden bel ve basen ölçülerini karşılaştırabilirsin. İki beden arasında kalırsan bize WhatsApp'tan yazman yeterli."],
      ["Kapıda ödeme yapabilir miyim?", "Evet. Siparişini verirken kapıda nakit veya kapıda kartla ödeme seçeneklerinden birini seçebilirsin. Havale/EFT ile de ödeme yapabilirsin."],
      ["Siparişim ne zaman kargoya verilir?", "Siparişler 1–3 iş günü içinde kargoya teslim edilir. Kargo takip numaran SMS veya WhatsApp ile iletilir."],
      ["İade ve değişim nasıl yapılır?", "Teslimattan itibaren 14 gün içinde iade ve değişim talebi oluşturabilirsin. Hijyen gereği iç giyim ürünlerinde ambalajı açılmamış, etiketi sökülmemiş ve denenmemiş ürünler iade alınır. Ayrıntılar için Kargo ve İade sayfasına göz at."],
      ["Korseyi gün boyu kullanabilir miyim?", "İlk günlerde birkaç saatlik kullanımla başlayıp vücudunun alışmasına göre süreyi artırmanı öneririz. Herhangi bir sağlık durumun varsa kullanmadan önce doktoruna danışmalısın."],
    ];
    $("#main").innerHTML = `
      <section class="hero">
        <div class="hero-media"><img src="assets/images/modepario-hero.webp" alt="MODEPARIO kampanya görseli" fetchpriority="high" style="--hero-x:${C.heroMobileX}%"></div>
        <div class="hero-inner">
          <div class="hero-copy">
            <span class="eyebrow">Yeni sezon · Konfor koleksiyonu</span>
            <h1 class="display">Kendi formunda,<br>kendi ritminde.</h1>
            <p>Kıyafetin altında görünmeyen, gün boyu hissettiren destek. Toparlayıcı korseler, duruş destekleri ve dikişsiz seri.</p>
            <div class="hero-ctas"><a class="btn btn-light" href="${urlCat()}">Koleksiyonu keşfet</a><a class="btn btn-outline-light" href="#beden-bul">Bedenini bul</a></div>
          </div>
          <div class="hero-tabs">${D.categories.slice(0, 3).map((c) => `<a href="${urlCat(c.slug)}">${esc(c.short || c.name)}<small>${esc(c.text)}</small></a>`).join("")}</div>
        </div>
      </section>

      <section class="trust" aria-label="Alışveriş avantajları">
        <div>${I.cash}<span><b>Kapıda ödeme</b>Nakit veya kartla</span></div>
        <div>${I.truck}<span><b>Ücretsiz kargo</b>${money(C.freeShippingThreshold)} ve üzeri</span></div>
        <div>${I.ret}<span><b>14 gün iade</b>Kolay değişim</span></div>
        <div>${I.box}<span><b>Özenli paket</b>Sade ve gizli kutu</span></div>
      </section>

      ${recentHTML()}

      <section class="section">
        <div class="section-head"><div><span class="eyebrow">Kategoriler</span><h2 class="h2">İhtiyacına göre keşfet.</h2></div><a class="link-line" href="${urlCat()}">Tüm ürünler</a></div>
        <div class="cats">${D.categories.map((c, i) => `<a class="cat ${i < 2 ? "big" : ""}" href="${urlCat(c.slug)}" style="--tone:${esc(c.tone)}"><div class="media">${catMedia(c)}</div><div class="cat-label"><div><b>${esc(c.name)}</b><small>${esc(c.text)}</small></div><span class="arrow">${I.arrow}</span></div></a>`).join("")}</div>
      </section>

      <section class="section bg-paper">
        <div class="section-head"><div><span class="eyebrow">En çok tercih edilenler</span><h2 class="h2">Çok satanlar.</h2></div><a class="link-line" href="${urlCat()}">Tümünü gör</a></div>
        <div class="grid">${best.map((p) => card(p)).join("")}</div>
      </section>

      <section class="editorial bg-forest">
        <div class="editorial-media"><img src="${esc(C.editorialImage || "assets/images/modepario-hero.webp")}" alt="" loading="lazy"></div>
        <div class="editorial-copy">
          <span class="eyebrow">MODEPARIO yaklaşımı</span>
          <h2 class="h2">Görünmeyen destek,<br>hissedilen fark.</h2>
          <span class="gold-rule"></span>
          <p>Her parçayı tek bir soruyla tasarlıyoruz: gün sonunda hâlâ rahat mısın? Nefes alan kumaşlar, iz bırakmayan kesimler ve geniş beden aralığıyla, kendini her an daha iyi hissetmen için.</p>
          <ul class="editorial-list">
            <li><span>01</span>Nefes alan, cilde dost kumaşlar</li>
            <li><span>02</span>Kıyafet altında iz bırakmayan kesimler</li>
            <li><span>03</span>XS'ten 5XL'e geniş beden aralığı</li>
          </ul>
          <div><a class="btn btn-light" href="bilgi.html#hakkimizda">Hikayemiz</a></div>
        </div>
      </section>

      <section class="section" id="beden-bul">
        <div class="finder">
          <div>
            <span class="eyebrow">Beden asistanı</span>
            <h2 class="h2" style="margin-top:14px">Bedenini 30 saniyede bul.</h2>
            <span class="gold-rule"></span>
            <p class="lead">Boyunu ve kilonu gir, sana en uygun beden önerisini hemen gösterelim. Önerin ürün sayfalarında otomatik işaretlenir.</p>
            <div class="finder-points"><div>${I.user}Kişisel öneri</div><div>${I.shield}Doğru uyum</div><div>${I.heart}Daha fazla konfor</div></div>
          </div>
          <div class="finder-box">
            <div class="range-row"><label for="fH">Boyun <output id="fHo">165 cm</output></label><input id="fH" type="range" min="145" max="195" value="165"></div>
            <div class="range-row"><label for="fW">Kilon <output id="fWo">62 kg</output></label><input id="fW" type="range" min="40" max="120" value="62"></div>
            <div class="finder-result"><span class="size" id="fRes">M</span><p><b>Önerilen beden</b>Bu öneri ürün sayfalarında “Öneri” olarak işaretlenecek.</p></div>
            <a class="btn btn-block" href="${urlCat()}" id="fGo">Bedenime uygun ürünler ${I.arrow}</a>
          </div>
        </div>
      </section>

      ${fresh.length ? `<section class="section bg-paper">
        <div class="section-head"><div><span class="eyebrow">Yeni gelenler</span><h2 class="h2">Sezonun yenileri.</h2></div><a class="link-line" href="${urlCat()}">Tümünü gör</a></div>
        <div class="grid">${fresh.map((p) => card(p)).join("")}</div>
      </section>` : ""}

      ${reviews.length ? `<section class="section">
        <div class="section-head"><div><span class="eyebrow">Gerçek müşterilerimizden</span><h2 class="h2">Sizden gelenler.</h2></div></div>
        <div class="reviews">${reviews.slice(0, 6).map((r) => `<figure class="review" style="margin:0"><div class="stars">${"★".repeat(r.rating || 5)}</div><p>“${esc(r.text)}”</p><small>${esc(r.name)}${r.product && prodBy(r.product) ? ` · ${esc(prodBy(r.product).name)}` : ""}</small></figure>`).join("")}</div>
      </section>` : ""}

      <section class="section">
        <div class="center" style="margin-bottom:40px"><span class="eyebrow">Yardım</span><h2 class="h2" style="margin-top:14px">Sıkça sorulanlar.</h2><span class="gold-rule"></span></div>
        <div class="faq">${faqs.map(([q, a], i) => `<details class="acc" ${i === 0 ? "open" : ""}><summary>${esc(q)}</summary><div class="acc-body">${esc(a)}</div></details>`).join("")}</div>
      </section>

      <section class="section bg-espresso">
        <div class="news">
          <div><span class="eyebrow" style="color:var(--caramel)">Topluluk</span><h2 class="h2" style="margin-top:14px">Yeni ürünlerden<br>ilk sen haberdar ol.</h2></div>
          <div>
            <p style="color:rgba(246,241,233,.75);margin:0 0 24px;max-width:46ch">Yeni koleksiyonlar, stok yenilemeleri ve size özel kampanyalar için Instagram'da bizi takip et ya da WhatsApp duyuru listemize katıl.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-light" href="${esc(C.instagram)}" target="_blank" rel="noopener">${I.ig} Instagram</a><a class="btn btn-outline-light" href="${wa("Merhaba, WhatsApp duyuru listenize katılmak istiyorum.")}" target="_blank" rel="noopener">WhatsApp listesi</a></div>
          </div>
        </div>
      </section>`;

    // finder
    const saved = store.get("modepario-size", null);
    const fH = $("#fH"), fW = $("#fW");
    if (saved) { fH.value = saved.h; fW.value = saved.w; }
    const upd = (persist) => {
      const h = +fH.value, w = +fW.value, s = recommendSize(h, w);
      $("#fHo").textContent = `${h} cm`; $("#fWo").textContent = `${w} kg`; $("#fRes").textContent = s;
      if (persist) store.set("modepario-size", { h, w, size: s });
    };
    fH.addEventListener("input", () => upd(true));
    fW.addEventListener("input", () => upd(true));
    upd(false);
    $("#fGo").addEventListener("click", () => upd(true));
  };

  pages.shop = () => {
    const k = params.get("k");
    const q = params.get("q");
    const cat = catBy(k);
    const title = cat ? cat.name : q ? `“${q}” için sonuçlar` : "Tüm ürünler";
    if (q) pixel.track("Search", { search_string: q });
    document.title = `${cat ? cat.name : "Mağaza"} | ${C.brand}`;
    let sort = "featured";
    let cols = store.get("modepario-cols", 4);
    $("#main").innerHTML = `
      <nav class="crumbs" aria-label="Sayfa yolu"><a href="index.html">Ana sayfa</a><span aria-hidden="true">/</span><a href="${urlCat()}">Mağaza</a>${cat ? `<span aria-hidden="true">/</span><span>${esc(cat.name)}</span>` : ""}</nav>
      <header class="shop-head"><div><span class="eyebrow">${cat ? "Koleksiyon" : "Mağaza"}</span><h1 class="display" style="font-size:clamp(38px,5vw,68px);margin-top:14px">${esc(title)}</h1>${cat ? `<p>${esc(cat.text)}</p>` : ""}</div></header>
      <div class="shop-bar">
        <div class="chips"><a class="chip ${!cat && !q ? "on" : ""}" href="${urlCat()}">Tümü</a>${D.categories.map((c) => `<a class="chip ${k === c.slug ? "on" : ""}" href="${urlCat(c.slug)}">${esc(c.name)}</a>`).join("")}</div>
        <div class="shop-tools">
          <span id="count"></span>
          <label>Sırala <select id="sort"><option value="featured">Öne çıkanlar</option><option value="new">En yeniler</option><option value="asc">Fiyat: artan</option><option value="desc">Fiyat: azalan</option></select></label>
          <div class="cols-toggle" aria-label="Görünüm"><button data-cols="2" aria-label="2 sütun"><svg class="icon" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="16"/><rect x="13" y="4" width="7" height="16"/></svg></button><button data-cols="4" aria-label="4 sütun"><svg class="icon" viewBox="0 0 24 24"><rect x="3" y="4" width="3.5" height="16"/><rect x="8" y="4" width="3.5" height="16"/><rect x="13" y="4" width="3.5" height="16"/><rect x="18" y="4" width="3" height="16"/></svg></button></div>
        </div>
      </div>
      <div class="shop-grid"><div class="grid" id="shopGrid"></div></div>`;
    const draw = () => {
      let list = D.products.filter((p) => (!cat || p.category === cat.slug) && (!q || norm(`${p.name} ${p.subtitle || ""}`).includes(norm(q))));
      if (sort === "featured") list = [...list].sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0));
      if (sort === "new") list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id);
      if (sort === "asc") list = [...list].sort((a, b) => a.price - b.price);
      if (sort === "desc") list = [...list].sort((a, b) => b.price - a.price);
      const g = $("#shopGrid");
      const picks = [...D.products].sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0)).slice(0, 4);
      g.innerHTML = list.length ? list.map((p) => card(p)).join("") : `<div class="no-results">
          <h2 class="h3">${q ? `“${esc(q)}” için sonuç bulamadık.` : "Bu seçimde ürün bulunamadı."}</h2>
          <p>${q ? "Farklı bir kelime dene (ör. korse, külot, termal) ya da en çok tercih edilenlere göz at." : "En çok tercih edilenlere göz atabilirsin."}</p>
          <div class="no-results-links"><button class="btn" data-open="search">Yeniden ara</button><a class="btn btn-ghost" href="${urlCat()}">Tüm ürünler</a></div>
          <span class="eyebrow">En çok tercih edilenler</span>
        </div>${picks.map((p) => card(p)).join("")}`;
      if (window.innerWidth > 1100) g.style.setProperty("--cols", cols); else g.style.removeProperty("--cols");
      $("#count").textContent = `${list.length} ürün`;
      $$("[data-cols]").forEach((b) => b.classList.toggle("on", +b.dataset.cols === cols));
    };
    $("#sort").addEventListener("change", (e) => { sort = e.target.value; draw(); });
    $$("[data-cols]").forEach((b) => b.addEventListener("click", () => { cols = +b.dataset.cols; store.set("modepario-cols", cols); draw(); }));
    window.addEventListener("resize", draw);
    draw();
  };

  pages.product = () => {
    const p = prodBy(params.get("u"));
    // Ürün yoksa (yanlış/eski link) başka bir ürünü değil, "bulunamadı" sayfasını göster
    if (!p) { pages.notfound(true); return; }
    const cat = catBy(p.category);
    document.title = `${p.name} | ${C.brand}`;
    setInterval(() => { const el = $("#eta"); if (el) el.outerHTML = etaHTML(); }, 60000);
    pixel.track("ViewContent", { content_ids: [p.slug], content_name: p.name, content_type: "product", content_category: cat ? cat.name : "", value: p.price });
    $('meta[name="description"]')?.setAttribute("content", p.desc);
    const rec = store.get("modepario-size", null);
    const recSize = matchSize(p.sizes, rec?.size);
    const state = { color: 0, size: (p.sizes || []).length === 1 ? p.sizes[0] : "", bundle: 1, slide: 0 };
    const n = imageCount(p);
    const off = pctOff(p);
    // askılı etiket: yalnızca beden tablosuyla eşleşen ürünlerde
    const tagSizes = (p.sizes || []).filter((z) => D.sizeGuide.rows.some((r) => matchSize([z], r[0])));
    const revs = revsOf(p).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const rt = ratingOf(p);
    const revPhotos = revs.flatMap((r) => r.photos || []);
    const reviewHTML = (r, i) => `<article class="rev ${i >= 5 ? "more" : ""}">
      <div class="rev-top">${starsHTML(Number(r.rating) || 5)}${r.date ? `<time>${esc(fmtDate(r.date))}</time>` : ""}</div>
      <p>${esc(r.text)}</p>
      ${(r.photos || []).length ? `<div class="rev-photos">${r.photos.map((ph) => `<button data-revphoto="${esc(ph)}" aria-label="Müşteri fotoğrafını büyüt"><img src="${esc(ph)}" alt="Müşteri fotoğrafı" loading="lazy"></button>`).join("")}</div>` : ""}
      <footer><b>${esc(r.name)}</b>${r.verified === true ? `<span class="rev-ok">${I.check}Doğrulanmış alıcı</span>` : ""}${r.size || r.color ? `<span>${esc([r.size && `Beden: ${r.size}`, r.color].filter(Boolean).join(" · "))}</span>` : ""}</footer>
    </article>`;
    const dist = [5, 4, 3, 2, 1].map((k) => [k, revs.filter((r) => Math.round(Number(r.rating) || 5) === k).length]);
    const related = D.products.filter((x) => x.category === p.category && x.id !== p.id).concat(D.products.filter((x) => x.category !== p.category && x.bestSeller)).filter((x) => x.id !== p.id).slice(0, 4);
    const perks = C.perks || [
      ["truck", "Ücretsiz kargo", `${money(C.freeShippingThreshold)} ve üzeri`],
      ["bolt", "Hızlı gönderim", C.cutoffHour != null ? `Aynı gün kargo (${String(C.cutoffHour).padStart(2, "0")}:00 öncesi)` : "1–3 iş günü"],
      ["cash", "Kapıda ödeme", "Nakit veya kart"],
      ["box", "Gizli paket", "Sade, isimsiz kutu"],
      ["ret", "14 gün iade", "Kolay değişim"],
      ["shield", "Güvenli alışveriş", "Bilgilerin korunur"],
    ];

    $("#main").innerHTML = `
      <nav class="crumbs" aria-label="Sayfa yolu"><a href="index.html">Ana sayfa</a><span aria-hidden="true">/</span><a href="${urlCat(cat?.slug)}">${esc(cat?.name || "Mağaza")}</a><span aria-hidden="true">/</span><span>${esc(p.name)}</span></nav>
      <section class="pdp">
        <div class="gallery${n === 1 ? " single" : ""}">
          <div class="thumbs">${Array.from({ length: n }, (_, i) => `<button class="thumb ${i ? "" : "on"}" data-go="${i}" aria-label="Görsel ${i + 1}">${media(p, i)}</button>`).join("")}</div>
          <div class="stage">
            ${p.video ? `<a class="stage-video" href="#video">${I.play}Videoyu izle</a>` : ""}
            ${(p.images || []).length ? `<button class="stage-zoom" id="stageZoom" aria-label="Görseli tam ekran aç">${I.expand}</button>` : ""}
            ${n > 1 ? `<div class="stage-dots" id="stageDots">${Array.from({ length: n }, (_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
            <a class="back-btn" id="backBtn" href="${urlCat(p.category)}" aria-label="Geri dön"><svg class="icon" viewBox="0 0 24 24"><path d="M20 12H4M10 6l-6 6 6 6"/></svg></a>
            <div class="slides" id="slides">${Array.from({ length: n }, (_, i) => `<div class="slide">${media(p, i, "", i === 0)}</div>`).join("")}</div>
            <span class="stage-count" id="stageCount">1 / ${n}</span>
            <div class="stage-nav"><button data-step="-1" aria-label="Önceki görsel">${I.left}</button><button data-step="1" aria-label="Sonraki görsel">${I.right}</button></div>
          </div>
        </div>

        <div class="buy">
          <span class="buy-cat">${esc(cat?.name || "")}</span>
          <div class="buy-title"><h1>${esc(p.name)}</h1>${favBtn(p, "lg")}</div>
          ${p.subtitle ? `<p class="buy-sub">${esc(p.subtitle)}</p>` : ""}
          ${rt ? `<a class="buy-rate" href="#yorumlar">${starsHTML(rt.avg)}<b>${rt.avg.toFixed(1)}</b><span>${rt.n} yorum</span></a>` : ""}
          ${priceTag(p, true)}
          ${etaHTML()}
          <div class="perks">${perks.map(([ic, a, b]) => `<div>${I[ic] || ""}<span><b>${esc(a)}</b>${esc(b)}</span></div>`).join("")}</div>

          ${(p.colors || []).length ? `<div class="opt-head">Renk <span id="colorName">${esc(p.colors[0].name)}</span></div>
          <div class="swatches">${p.colors.map((c, i) => `<button class="swatch ${i ? "" : "on"}" data-color="${i}" aria-label="${esc(c.name)}" title="${esc(c.name)}"><i style="--c:${esc(c.hex)}"></i></button>`).join("")}</div>` : ""}

          ${(p.sizes || []).length ? `<div class="opt-head">${esc(p.sizeLabel || "Beden")} <span id="sizeName">${state.size ? esc(state.size) : recSize ? `Önerilen: ${esc(recSize)}` : "Seçiniz"}</span><button data-open="sizeguide">Beden rehberi</button></div>
          <div class="sizes">${p.sizes.map((s) => `<button class="size-btn ${s === recSize ? "rec" : ""} ${s === state.size ? "on" : ""}" data-size="${esc(s)}" ${(p.soldOut || []).includes(s) ? "disabled" : ""}>${esc(s)}</button>`).join("")}</div>
          <p class="opt-error" id="sizeErr" role="alert"></p>
          ${!recSize && (p.sizes || []).length > 1 ? `<p style="font-size:13px;color:var(--muted);margin:6px 0 0">Bedeninden emin değil misin? <a class="link-line" style="letter-spacing:.06em" href="#" data-open="sizefinder">Bedenini bul</a></p>` : ""}` : ""}

          ${(p.bundles || []).filter((b) => b.discount > 0).length ? `<div class="opt-head" style="margin-top:30px">Çok al az öde</div>
          <div class="bundles">${p.bundles.map((b) => {
            const gross = p.price * b.qty, net = Math.round(gross * (1 - b.discount));
            return `<button class="bundle ${b.qty === 1 ? "on" : ""}" data-bundle="${b.qty}">${b.qty === 2 ? `<span class="bundle-flag">Çok tercih edilen</span>` : b.qty === 3 ? `<span class="bundle-flag" style="background:var(--forest)">En avantajlı</span>` : ""}<span class="radio"></span><span><b>${esc(b.label)}</b>${b.discount ? `<span class="tag">%${Math.round(b.discount * 100)} İNDİRİM</span>` : ""}<small>${b.discount ? `Adet başı ${money(net / b.qty)} · ${money(gross - net)} kazanç` : esc(b.note)}</small></span><span class="bundle-price">${b.discount ? `<s>${money(gross)}</s>` : ""}${money(net)}</span></button>`;
          }).join("")}</div>
          <p class="bundle-hint">Farklı renk veya beden mi istiyorsun? Her birini ayrı ekle, indirim sepette otomatik uygulanır.</p>` : ""}

          <div class="buy-actions">
            <button class="btn" id="addBtn">${I.bag} Sepete ekle · <span id="addPrice">${money(p.price)}</span></button>
            ${C.cashOnDelivery ? `<button class="btn btn-cognac" id="buyNow">${I.cash} Kapıda ödemeyle hemen al</button>` : ""}
            <a class="btn btn-wa" id="askWa" target="_blank" rel="noopener" href="#">WhatsApp'tan soru sor</a>
          </div>
          <div class="share-row">
            <span>${I.share} <span class="share-l">Arkadaşına göster:</span><span class="share-s">Paylaş:</span></span>
            <a id="shareWa" target="_blank" rel="noopener" href="#">WhatsApp'ta paylaş</a>
            <button type="button" id="shareCopy">${I.link} Linki kopyala</button>
          </div>


          ${(p.features || []).length ? `<div class="features">${p.features.map((f) => `<span>${esc(f)}</span>`).join("")}</div>` : ""}

          <details class="acc" open><summary>Ürün açıklaması</summary><div class="acc-body"><p style="margin-top:0">${esc(p.desc)}</p>${(p.details || []).length ? `<ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}</div></details>
          ${p.fabric || p.care ? `<details class="acc"><summary>Kumaş ve bakım</summary><div class="acc-body">${p.fabric ? `<p style="margin-top:0"><b style="color:var(--ink);font-weight:500">Kumaş:</b> ${esc(p.fabric)}</p>` : ""}${p.care ? `<p><b style="color:var(--ink);font-weight:500">Bakım:</b> ${esc(p.care)}</p>` : ""}</div></details>` : ""}
          <details class="acc"><summary>Beden ve kalıp</summary><div class="acc-body">Mevcut seçenekler: ${esc((p.sizes || []).join(", ") || "Tek beden")}. İki beden arasında kalırsan daha rahat kullanım için büyük bedeni seç. <a href="#" data-open="sizeguide" style="text-decoration:underline">Beden tablosunu aç</a>.</div></details>
          <details class="acc"><summary>Kargo, iade ve değişim</summary><div class="acc-body">${money(C.freeShippingThreshold)} ve üzeri siparişlerde kargo ücretsizdir, altındaki siparişlerde kargo ücreti ${money(C.shippingFee)}'dir. Teslimattan itibaren 14 gün içinde iade ve değişim talebi oluşturabilirsin. Hijyen gereği iç giyim ürünlerinde ambalajı açılmamış ve denenmemiş ürünler iade alınır. <a href="bilgi.html#iade" style="text-decoration:underline">Tüm koşullar</a></div></details>
        </div>
      </section>

      ${p.video ? `<section class="pvid" id="video">
        <div class="pvid-frame">
          <video id="pvid" muted loop playsinline preload="none" poster="${esc(p.videoPoster || (p.images || [])[0] || "")}" aria-label="${esc(p.name)} tanıtım videosu">
            <source src="${esc(p.video)}" type="${/\.webm$/i.test(p.video) ? "video/webm" : "video/mp4"}">
          </video>
          <button class="pvid-play" id="pvidPlay" aria-label="Videoyu oynat">${I.play}</button>
          <button class="pvid-sound" id="pvidSound" aria-label="Sesi aç">${I.muted}</button>
        </div>
        <div class="pvid-copy">
          <span class="eyebrow">Tanıtım videosu</span>
          <h2 class="h2">Yakından gör</h2>
          ${p.videoText || p.subtitle ? `<p>${esc(p.videoText || p.subtitle)}</p>` : ""}
          ${(p.features || []).length ? `<ul>${p.features.slice(0, 4).map((f) => `<li>${I.check}${esc(f)}</li>`).join("")}</ul>` : ""}
          <a class="btn" href="#" id="pvidBuy">${I.bag} Hemen al · ${money(p.price)}</a>
        </div>
      </section>` : ""}

      ${rt ? `<section class="section revs" id="yorumlar">
        <div class="section-head"><div><span class="eyebrow">Müşteri yorumları</span><h2 class="h2">Kullananlar ne diyor?</h2></div><button class="btn btn-ghost" data-open="reviewForm">Yorum yaz</button></div>
        <div class="revs-wrap">
          <aside class="revs-sum">
            <div class="revs-avg"><b>${rt.avg.toFixed(1)}</b><div>${starsHTML(rt.avg)}<span>${rt.n} değerlendirme</span></div></div>
            <div class="revs-bars">${dist.map(([k, c]) => `<div><span>${k} ★</span><i><em style="width:${rt.n ? (c / rt.n) * 100 : 0}%"></em></i><span>${c}</span></div>`).join("")}</div>
            ${revPhotos.length ? `<div class="revs-gal"><small>Müşteri fotoğrafları</small><div>${revPhotos.slice(0, 8).map((ph) => `<button data-revphoto="${esc(ph)}" aria-label="Müşteri fotoğrafını büyüt"><img src="${esc(ph)}" alt="" loading="lazy"></button>`).join("")}</div></div>` : ""}
          </aside>
          <div class="revs-list">${revs.map(reviewHTML).join("")}${revs.length > 5 ? `<button class="btn btn-ghost" id="moreRevs">Tüm yorumları göster (${revs.length})</button>` : ""}</div>
        </div>
      </section>` : `<section class="revs-none" id="yorumlar">
        <div><span class="stars" aria-hidden="true">${"<i>★</i>".repeat(5)}</span><p><b>Bu ürünü kullandın mı?</b> İlk yorumu sen yaz, deneyimin diğer kadınlara yol göstersin.</p></div>
        <button class="btn btn-ghost" data-open="reviewForm">Yorum yaz</button>
      </section>`}

      <div class="modal" id="reviewForm" aria-hidden="true">
        <div class="scrim" data-close></div>
        <div class="modal-panel" role="dialog" aria-labelledby="rfTitle">
          <button class="icon-btn modal-close" data-close aria-label="Kapat">${I.close}</button>
          <span class="eyebrow">Yorum yaz</span>
          <h2 class="h3" id="rfTitle" style="margin-top:12px;font-size:30px">${esc(p.name)}</h2>
          <form id="revForm" class="fields" novalidate>
            <div class="field full"><label>Puanın</label><div class="rate-pick" role="radiogroup" aria-label="Puan">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-rate="${i}" role="radio" aria-checked="${i === 5}" aria-label="${i} yıldız" class="on">★</button>`).join("")}</div></div>
            <div class="field"><label for="rvName">Görünecek ismin</label><input id="rvName" placeholder="Ör. Ayşe K." maxlength="40" required><span class="err">İsmini yaz.</span></div>
            ${(p.sizes || []).length > 1 ? `<div class="field"><label for="rvSize">Aldığın beden</label><select id="rvSize"><option value="">Seç</option>${p.sizes.map((z) => `<option>${esc(z)}</option>`).join("")}</select></div>` : ""}
            <div class="field full"><label for="rvText">Yorumun</label><textarea id="rvText" maxlength="800" placeholder="Kalıbı, kumaşı, kullanımı nasıldı?" required></textarea><span class="err">En az 10 karakter yaz.</span></div>
            <p class="full" style="margin:0;font-size:13px;color:var(--muted)">Gönder'e basınca yorumun WhatsApp'tan bize iletilir. Fotoğraf eklemek istersen aynı sohbete gönderebilirsin. Yorumlar siparişle eşleştirilip incelendikten sonra yayınlanır.</p>
            <button class="btn btn-block full" type="submit">WhatsApp ile gönder</button>
          </form>
        </div>
      </div>

      ${related.length ? `<section class="section bg-paper"><div class="section-head"><div><span class="eyebrow">Birlikte daha iyi</span><h2 class="h2">Bunları da beğenebilirsin.</h2></div><a class="link-line" href="${urlCat(cat?.slug)}">Koleksiyona git</a></div><div class="grid">${related.map((x) => card(x)).join("")}</div></section>` : ""}

      ${recentHTML(p.id, "Son baktıkların.", "Geçmişin")}

      ${tagSizes.length > 1 ? `<button class="hangtag" id="hangTag" type="button" data-open="sizefinder" aria-label="Bedenini bul">
        <span class="hangtag-pin" aria-hidden="true"></span><span class="hangtag-string" aria-hidden="true"></span>
        <span class="hangtag-card"><span class="hangtag-hole" aria-hidden="true"></span><b id="hangSize">${esc(recSize || tagSizes[0])}</b><small id="hangLabel">${recSize ? "Bedenin" : "Bedenini bul"}</small></span>
      </button>` : ""}

      <div class="sticky-atc" id="stickyAtc"><div class="t"><b>${esc(p.name)}</b><span id="stickyMeta">${money(p.price)}</span></div><button class="btn" id="stickyAdd">Sepete ekle</button></div>`;

    // gallery
    const slides = $("#slides");
    const go = (i) => { state.slide = (i + n) % n; slides.scrollTo({ left: slides.clientWidth * state.slide, behavior: "smooth" }); };
    slides.addEventListener("scroll", () => {
      const i = Math.round(slides.scrollLeft / slides.clientWidth);
      $("#stageCount").textContent = `${i + 1} / ${n}`;
      $$(".thumb").forEach((t, j) => t.classList.toggle("on", j === i));
      state.slide = i;
    }, { passive: true });
    $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.go)));
    slides.addEventListener("scroll", () => {
      const i = Math.round(slides.scrollLeft / slides.clientWidth);
      $$("#stageDots i").forEach((d, j) => d.classList.toggle("on", j === i));
    }, { passive: true });
    // görsele dokun: tam ekran
    if ((p.images || []).length) {
      slides.addEventListener("click", () => openLB(p.images, state.slide, p.name));
      $("#stageZoom").addEventListener("click", () => openLB(p.images, state.slide, p.name));
    }
    bindVideo();
    // yorumlar
    $$("[data-revphoto]").forEach((b) => b.addEventListener("click", () => openLB(revPhotos, Math.max(0, revPhotos.indexOf(b.dataset.revphoto)), "Müşteri fotoğrafı")));
    $("#moreRevs")?.addEventListener("click", (e) => { $$(".rev.more").forEach((x) => x.classList.remove("more")); e.target.remove(); });
    let rate = 5;
    $$("[data-rate]").forEach((b) => b.addEventListener("click", () => {
      rate = +b.dataset.rate;
      $$("[data-rate]").forEach((x) => { x.classList.toggle("on", +x.dataset.rate <= rate); x.setAttribute("aria-checked", String(+x.dataset.rate === rate)); });
    }));
    $("#revForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#rvName").value.trim(), text = $("#rvText").value.trim(), size = $("#rvSize")?.value || "";
      $("#rvName").closest(".field").classList.toggle("invalid", !name);
      $("#rvText").closest(".field").classList.toggle("invalid", text.length < 10);
      if (!name || text.length < 10) return;
      const msg = `Ürün yorumu — ${p.name}\nPuan: ${"★".repeat(rate)}${"☆".repeat(5 - rate)} (${rate}/5)\nİsim: ${name}${size ? `\nBeden: ${size}` : ""}\nYorum: ${text}\n\n${location.href}`;
      window.open(wa(msg), "_blank", "noopener");
      $("#revForm").innerHTML = `<p class="full" style="font-size:16px;margin:8px 0 0">Teşekkürler! Yorumun WhatsApp'ta hazır; göndermeyi unutma. İncelendikten sonra burada yayınlanacak.</p>`;
    });
    $$("[data-step]").forEach((b) => b.addEventListener("click", () => go(state.slide + +b.dataset.step)));

    // beden asistanı bu ürün için çalışsın; "seç" deyince beden butonu seçilir
    finderCtx.product = p;
    finderCtx.onPick = (z) => {
      const b = $$(".size-btn").find((x) => x.dataset.size === z && !x.disabled);
      $$(".size-btn").forEach((x) => x.classList.toggle("rec", x.dataset.size === z));
      if (b) { b.click(); $(".sizes").scrollIntoView({ behavior: "smooth", block: "center" }); toast(`${z} bedeni seçildi`); }
      setHang(z, true);
    };
    // askılı etiket: beden harfleri sırayla döner; bedeni bilinen müşteride sabit kalır
    const hang = $("#hangTag");
    let hangT = null;
    function setHang(z, known) {
      if (!hang) return;
      clearInterval(hangT);
      $("#hangSize").textContent = z;
      $("#hangLabel").textContent = known ? "Bedenin" : "Bedenini bul";
      hang.classList.toggle("known", !!known);
    }
    if (hang) {
      document.body.classList.add("has-hangtag");
      if (!recSize) {
        let k = 0;
        hangT = setInterval(() => {
          k = (k + 1) % tagSizes.length;
          const el = $("#hangSize");
          el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
          el.textContent = tagSizes[k];
        }, 1800);
      } else hang.classList.add("known");
      // beden bölümüne gelince (ya da biraz kaydırınca) sallanarak iner
      const show = () => hang.classList.add("show");
      const sz = $(".sizes");
      if (sz) new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) show(); }, { rootMargin: "0px 0px -10% 0px" }).observe(sz);
      window.addEventListener("scroll", () => { if (window.scrollY > 260) show(); }, { passive: true });
    }

    // geri: siteden geldiyse önceki sayfa, dışarıdan geldiyse ürünün kategorisi
    $("#backBtn").addEventListener("click", (e) => {
      let same = false;
      try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) {}
      if (same && history.length > 1) { e.preventDefault(); history.back(); }
    });

    // options
    const refresh = () => {
      const b = (p.bundles || []).find((x) => x.qty === state.bundle) || { qty: 1, discount: 0 };
      const total = Math.round(p.price * b.qty * (1 - b.discount));
      $("#addPrice").textContent = money(total);
      $("#stickyMeta").textContent = `${state.size ? `${state.size} · ` : ""}${money(total)}`;
      const color = p.colors?.[state.color]?.name || "";
      const shareUrl = location.href.split("#")[0];
      $("#shareWa").href = `https://wa.me/?text=${encodeURIComponent(`${p.name} — ${money(p.price)}\n${shareUrl}`)}`;
      $("#askWa").href = wa(`Merhaba, "${p.name}"${color ? ` (${color}${state.size ? ` / ${state.size}` : ""})` : ""} hakkında bilgi almak istiyorum.\n${location.href}`);
    };
    $$("[data-color]").forEach((b) => b.addEventListener("click", () => {
      state.color = +b.dataset.color;
      $$("[data-color]").forEach((x) => x.classList.toggle("on", x === b));
      $("#colorName").textContent = p.colors[state.color].name;
      const ci = p.colors[state.color].img;
      if (Number.isInteger(ci)) go(ci);
      refresh();
    }));
    $$("[data-size]", $(".buy")).forEach((b) => b.addEventListener("click", () => {
      state.size = b.dataset.size;
      $$(".size-btn").forEach((x) => x.classList.toggle("on", x === b));
      $("#sizeName").textContent = state.size;
      $("#sizeErr").textContent = "";
      refresh();
    }));
    $$("[data-bundle]").forEach((b) => b.addEventListener("click", () => {
      state.bundle = +b.dataset.bundle;
      $$("[data-bundle]").forEach((x) => x.classList.toggle("on", x === b));
      refresh();
    }));
    const add = () => {
      if ((p.sizes || []).length && !state.size) {
        $("#sizeErr").textContent = `Lütfen bir ${(p.sizeLabel || "beden").toLocaleLowerCase("tr-TR")} seç.`;
        $(".sizes").scrollIntoView({ behavior: "smooth", block: "center" });
        return false;
      }
      cart.add(p.id, p.colors?.[state.color]?.name || "", state.size, state.bundle);
      return true;
    };
    $("#addBtn").addEventListener("click", () => { if (add()) { toast(`${p.name} sepete eklendi`); openLayer("cart"); } });
    $("#stickyAdd").addEventListener("click", () => { if (add()) { toast(`${p.name} sepete eklendi`); openLayer("cart"); } });
    $("#buyNow")?.addEventListener("click", () => { if (add()) location.href = "odeme.html"; });

    // sticky bar when main button out of view
    const atc = $("#stickyAtc");
    new IntersectionObserver(([e]) => atc.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0)).observe($("#addBtn"));
    refresh();

    // structured data (Google ürün kartları)
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.desc, brand: { "@type": "Brand", name: C.brand }, image: (p.images || []).map((s) => new URL(s, location.href).href), offers: { "@type": "Offer", priceCurrency: "TRY", price: p.price, availability: "https://schema.org/InStock", url: location.href },
      ...(rt ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rt.avg.toFixed(1), reviewCount: rt.n }, review: revs.slice(0, 5).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, reviewRating: { "@type": "Rating", ratingValue: Number(r.rating) || 5 }, reviewBody: r.text, ...(r.date ? { datePublished: r.date } : {}) })) } : {}) });
    document.head.appendChild(ld);
  };

  pages.checkout = () => {
    const CITIES = "Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Şanlıurfa,Siirt,Sinop,Şırnak,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");
    const t = totals();
    const pxContents = t.rows.map((r) => pixel.item(r.p, r.qty, r.size));
    if (t.rows.length) pixel.track("InitiateCheckout", { content_ids: t.rows.map((r) => r.p.slug), contents: pxContents, content_type: "product", num_items: cart.count(), value: t.total });
    if (!t.rows.length) {
      $("#main").innerHTML = `<div class="done"><span class="eyebrow">Ödeme</span><h1 class="h2">Sepetin boş.</h1><p class="lead" style="margin:0 auto 28px">Siparişi tamamlamak için önce sepetine ürün eklemelisin.</p><a class="btn" href="${urlCat()}">Mağazaya dön</a></div>`;
      return;
    }
    const payments = [
      C.cashOnDelivery && ["kapida-nakit", "Kapıda nakit ödeme", "Ürünü teslim alırken nakit öde.", C.codFee ? `+${money(C.codFee)}` : ""],
      C.cashOnDelivery && ["kapida-kart", "Kapıda kartla ödeme", "Kuryeye kredi / banka kartıyla öde.", C.codFee ? `+${money(C.codFee)}` : ""],
      ["havale", "Havale / EFT", "Sipariş sonrası IBAN bilgisi WhatsApp'tan iletilir.", ""],
      C.paymentLink && ["online", "Online kredi kartı", "Güvenli ödeme sayfasına yönlendirilirsin.", ""],
    ].filter(Boolean);
    const field = (id, label, type = "text", attrs = "", full = false) => `<div class="field ${full ? "full" : ""}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${attrs} required><span class="err">${type === "tel" ? "Geçerli bir telefon numarası gir." : "Bu alan zorunlu."}</span></div>`;
    $("#main").innerHTML = `
      <nav class="crumbs" aria-label="Sayfa yolu"><a href="index.html">Ana sayfa</a><span aria-hidden="true">/</span><span>Ödeme</span></nav>
      <section class="checkout">
        <form id="orderForm" novalidate>
          <h1>Siparişi tamamla</h1>
          <p style="color:var(--muted);margin:0">Üyelik gerekmez. Siparişin bize ulaştıktan sonra telefonla veya WhatsApp'tan onaylanır.</p>
          <fieldset class="fieldset"><legend><i>01</i> İletişim</legend><div class="fields">
            ${field("ad", "Ad soyad", "text", 'autocomplete="name"')}
            ${field("tel", "Cep telefonu", "tel", 'autocomplete="tel" inputmode="tel" placeholder="05xx xxx xx xx"')}
            <div class="field full"><label for="eposta">E-posta (isteğe bağlı)</label><input id="eposta" name="eposta" type="email" autocomplete="email"></div>
          </div></fieldset>
          <fieldset class="fieldset"><legend><i>02</i> Teslimat adresi</legend><div class="fields">
            <div class="field"><label for="il">İl</label><select id="il" name="il" required><option value="">Seçiniz</option>${CITIES.map((c) => `<option>${c}</option>`).join("")}</select><span class="err">Lütfen il seç.</span></div>
            ${field("ilce", "İlçe", "text", 'autocomplete="address-level2"')}
            <div class="field full"><label for="adres">Açık adres</label><textarea id="adres" name="adres" autocomplete="street-address" required placeholder="Mahalle, cadde/sokak, bina ve daire no"></textarea><span class="err">Lütfen adresini yaz.</span></div>
            <div class="field full"><label for="not">Sipariş notu (isteğe bağlı)</label><input id="not" name="not" type="text" placeholder="Örn. zile basmayın, kapıcıya bırakın"></div>
          </div></fieldset>
          <fieldset class="fieldset"><legend><i>03</i> Ödeme yöntemi</legend>
            <div class="pay-opts">${payments.map(([v, a, b, c], i) => `<label class="pay-opt"><input type="radio" name="odeme" value="${v}" ${i ? "" : "checked"}><span><b>${a}</b><small>${b}</small></span><em>${c}</em></label>`).join("")}</div>
          </fieldset>
          <label class="consent"><input type="checkbox" id="onay" required><span><a href="bilgi.html#on-bilgilendirme" target="_blank">Ön bilgilendirme formu</a>nu ve <a href="bilgi.html#mesafeli-satis" target="_blank">mesafeli satış sözleşmesi</a>ni okudum, onaylıyorum. Kişisel verilerimin <a href="bilgi.html#kvkk" target="_blank">KVKK aydınlatma metni</a> kapsamında işlenmesini kabul ediyorum.</span></label>
          <p class="opt-error" id="formErr" role="alert"></p>
          <button class="btn btn-block" style="min-height:60px" type="submit">${I.lock} Siparişi onayla · <span id="payTotal">${money(t.total)}</span></button>
          <p class="secure">${I.shield} Bilgilerin yalnızca siparişini teslim etmek için kullanılır.</p>
        </form>
        <aside class="summary">
          <h3>Sipariş özeti</h3>
          <div>${t.rows.map((r) => lineHTML(r, false)).join("")}</div>
          <div style="padding-top:18px">
            <div class="sum-row"><span>Ara toplam</span><span>${money(t.subtotal)}</span></div>
            ${t.discount ? `<div class="sum-row discount"><span>Çok al az öde indirimi</span><span>−${money(t.discount)}</span></div>` : ""}
            <div class="sum-row"><span>Kargo</span><span>${t.shipping ? money(t.shipping) : "Ücretsiz"}</span></div>
            <div class="sum-row" id="codRow" style="display:none"><span>Kapıda ödeme hizmet bedeli</span><span>${money(C.codFee || 0)}</span></div>
            <div class="sum-row total"><span>Toplam</span><span id="sumTotal">${money(t.total)}</span></div>
          </div>
        </aside>
      </section>`;

    const form = $("#orderForm");
    const grand = () => {
      const m = form.odeme.value;
      const cod = C.codFee && m.startsWith("kapida") ? C.codFee : 0;
      $("#codRow").style.display = cod ? "" : "none";
      $("#sumTotal").textContent = $("#payTotal").textContent = money(t.total + cod);
      return t.total + cod;
    };
    form.addEventListener("change", grand);
    grand();
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[required]", form).forEach((el) => {
        const f = el.closest(".field");
        let valid = el.type === "checkbox" ? el.checked : el.checkValidity() && el.value.trim() !== "";
        if (el.id === "tel") valid = el.value.replace(/\D/g, "").length >= 10;
        if (f) f.classList.toggle("invalid", !valid);
        if (!valid) ok = false;
      });
      if (!$("#onay").checked) { $("#formErr").textContent = "Devam etmek için sözleşmeleri onaylamalısın."; }
      if (!ok) { if ($("#onay").checked) $("#formErr").textContent = "Lütfen işaretli alanları kontrol et."; form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus(); return; }
      $("#formErr").textContent = "";
      const d = Object.fromEntries(new FormData(form));
      const payLabel = payments.find((x) => x[0] === d.odeme)?.[1] || d.odeme;
      const total = grand();
      const no = `MP${new Date().toISOString().slice(2, 10).replace(/-/g, "")}${Math.floor(1000 + Math.random() * 9000)}`;
      const msg = [
        `Merhaba, ${C.brand} sitesinden sipariş vermek istiyorum.`,
        `Sipariş no: ${no}`,
        "",
        "— ÜRÜNLER —",
        ...t.rows.map((r, i) => `${i + 1}) ${r.p.name} · ${[r.color, r.size].filter(Boolean).join(" / ")} · ${r.qty} adet · ${money(r.net)}`),
        "",
        `Ara toplam: ${money(t.subtotal)}`,
        ...(t.discount ? [`İndirim: −${money(t.discount)}`] : []),
        `Kargo: ${t.shipping ? money(t.shipping) : "Ücretsiz"}`,
        `TOPLAM: ${money(total)}`,
        `Ödeme: ${payLabel}`,
        "",
        "— TESLİMAT —",
        d.ad, d.tel, ...(d.eposta ? [d.eposta] : []),
        `${d.adres}, ${d.ilce} / ${d.il}`,
        ...(d.not ? [`Not: ${d.not}`] : []),
      ].join("\n");
      const orders = store.get("modepario-orders", []);
      orders.push({ no, date: new Date().toISOString(), total, lines: cart.lines, customer: d });
      store.set("modepario-orders", orders);
      // Sipariş WhatsApp'a aktarıldığı an "Purchase" sayılır (eventID = sipariş no; ileride CAPI ile tekilleştirme için)
      pixel.track("Purchase", { content_ids: t.rows.map((r) => r.p.slug), contents: pxContents, content_type: "product", num_items: cart.count(), value: total }, no);
      cart.clear();
      const waUrl = wa(msg);
      window.open(waUrl, "_blank", "noopener");
      window.scrollTo(0, 0);
      $("#main").innerHTML = `<div class="done">
        <span class="eyebrow">Teşekkürler</span>
        <h1 class="h2">Siparişin alındı.</h1>
        <p class="lead" style="margin:0 auto">Sipariş numaran <b style="color:var(--ink)">${no}</b>. Siparişini kesinleştirmek için WhatsApp'ta açılan mesajı göndermen yeterli; en kısa sürede onay için dönüş yapacağız.</p>
        <div class="done-box"><pre style="white-space:pre-wrap;font:13px/1.6 var(--sans);margin:0">${esc(msg)}</pre></div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a class="btn" href="${waUrl}" target="_blank" rel="noopener">WhatsApp'ta siparişi gönder</a>
          ${d.odeme === "online" && C.paymentLink ? `<a class="btn btn-cognac" href="${esc(C.paymentLink)}" target="_blank" rel="noopener">${I.lock} Kartla öde</a>` : ""}
          <a class="btn btn-ghost" href="index.html">Ana sayfaya dön</a>
        </div></div>`;
    });
  };

  pages.notfound = (isProduct) => {
    document.title = `${isProduct ? "Ürün" : "Sayfa"} bulunamadı | ${C.brand}`;
    $('meta[name="robots"]') || document.head.insertAdjacentHTML("beforeend", '<meta name="robots" content="noindex">');
    const picks = [...D.products].sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0)).slice(0, 4);
    $("#main").innerHTML = `
      <section class="nf">
        <span class="eyebrow">404</span>
        <h1 class="display">${isProduct ? "Bu ürün artık<br>burada değil." : "Aradığın sayfa<br>burada değil."}</h1>
        <p class="lead">${isProduct ? "Ürün kaldırılmış ya da bağlantısı değişmiş olabilir. Benzer ürünlere göz atabilirsin." : "Bağlantı değişmiş ya da ürün kaldırılmış olabilir. Aradığını bulmana yardım edelim."}</p>
        <div class="nf-ctas"><a class="btn" href="${urlCat()}">Mağazaya git</a><button class="btn btn-ghost" data-open="search">Ürün ara</button></div>
      </section>
      <section class="section"><div class="section-head"><div><span class="eyebrow">Belki bunlar</span><h2 class="h2">En çok tercih edilenler.</h2></div></div>
        <div class="grid">${picks.map((p) => card(p)).join("")}</div></section>`;
  };

  pages.info = () => {
    $$("[data-wa]").forEach((a) => { a.href = wa("Merhaba!"); a.target = "_blank"; a.rel = "noopener"; });
    // Şirket bilgileri panelden (content/sirket.json); boş olanlar sarı yer tutucu olarak kalır
    const L = D.legal || {};
    const val = (k) => k === "vergi" ? [L.vergiDairesi, L.vergiNo].filter(Boolean).join(" – ") : L[k];
    $$("[data-legal]").forEach((el) => {
      const v = val(el.dataset.legal);
      if (!v) return;
      el.textContent = v; el.classList.remove("fill");
      // "Ltd. Şti." + "." → çift nokta olmasın
      const nx = el.nextSibling;
      if (/\.$/.test(v) && nx && nx.nodeType === 3 && nx.textContent.startsWith(".")) nx.textContent = nx.textContent.slice(1);
    });
    $$("[data-legal-row]").forEach((el) => { if (!L[el.dataset.legalRow]) el.remove(); });
    // Ayarlarla çelişmesin diye kargo satırları ayarlardan yazılır
    const ship = $('[data-cfg="shipping"]');
    if (ship) ship.textContent = C.freeShippingThreshold
      ? `${money(C.freeShippingThreshold)} ve üzeri siparişlerde kargo ücretsizdir. Altındaki siparişlerde kargo ücreti ${money(C.shippingFee)}.`
      : `Kargo ücreti ${money(C.shippingFee)}.`;
    const disp = $('[data-cfg="dispatch"]');
    if (disp) disp.textContent = C.cutoffHour != null
      ? `Hafta içi son sipariş saati ${String(C.cutoffHour).padStart(2, "0")}:00; bu saatten önce verilen siparişler aynı gün, sonrakiler ${C.dispatchDays || 1} iş günü içinde kargoya verilir. Kargo teslim süresi ${C.deliveryMin}–${C.deliveryMax} iş günüdür.`
      : (C.dispatchText || disp.textContent);
  };

  /* ------------------------------------------------------------------ boot */
  shell();
  if (pixel.allowed()) pixel.load(); else consentBar();
  (pages[PAGE] || (() => {}))();
  bindRecent();
  // ürün sayfası ziyareti "son baktıkların"a yazılır (sayfa çizildikten sonra)
  if (PAGE === "product") { const vp = prodBy(params.get("u")); if (vp) recent.push(vp.id); }
}, (err) => {
  // Veri dosyaları okunamadı (ör. sayfa dosyadan açıldı ya da JSON bozuk)
  console.error("[MODEPARIO] veri yüklenemedi:", err);
  const m = document.getElementById("main") || document.body;
  m.insertAdjacentHTML("afterbegin", '<div style="max-width:560px;margin:120px auto;padding:24px;text-align:center;font:15px/1.6 Inter,system-ui,sans-serif;color:#2b241e"><b>Mağaza şu an yüklenemedi.</b><br>Lütfen sayfayı yenileyin. Sorun sürerse bize WhatsApp\'tan yazın.</div>');
});
