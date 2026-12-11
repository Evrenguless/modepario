#!/usr/bin/env python3
"""
MODEPARIO — ürünleri dışa aktar (Shopify + Meta katalog)

content/urunler.json dosyasındaki ürünlerden iki CSV üretir:

  disa-aktarim/shopify-urunler.csv  Shopify → Ürünler → İçe aktar ile yüklenir.
                                    Renk × beden varyantları, eski fiyat (Compare At),
                                    görseller ve renk görselleri dahil.
  disa-aktarim/meta-katalog.csv     Meta Commerce Manager → Katalog → Veri kaynağı.
                                    Ürün id'si = slug; sitedeki Pixel olaylarındaki
                                    content_ids ile aynıdır, böylece dinamik reklamlar eşleşir.

Kullanım:
  python3 tools/disa_aktar.py
  python3 tools/disa_aktar.py --site https://www.modepario.com/

--site: görsellerin ve ürün sayfalarının tam adresi için sitenin kök adresi
        (Shopify görselleri bu adresten indirir).
"""
import argparse
import csv
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VARSAYILAN_SITE = "https://evrenguless.github.io/modepario/"

SHOPIFY_COLS = [
    "Handle", "Title", "Body (HTML)", "Vendor", "Product Category", "Type", "Tags", "Published",
    "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value",
    "Variant SKU", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty",
    "Variant Inventory Policy", "Variant Fulfillment Service", "Variant Price", "Variant Compare At Price",
    "Variant Requires Shipping", "Variant Taxable", "Image Src", "Image Position", "Image Alt Text",
    "Variant Image", "SEO Title", "SEO Description", "Status",
]
META_COLS = [
    "id", "title", "description", "availability", "condition", "price", "sale_price",
    "link", "image_link", "additional_image_link", "brand", "product_type", "item_group_id",
]


def url(site, path):
    path = (path or "").strip()
    if not path or re.match(r"^https?://", path):
        return path
    return site.rstrip("/") + "/" + path.lstrip("/")


def body_html(p):
    parts = []
    if p.get("desc"):
        parts.append(f"<p>{html.escape(p['desc'])}</p>")
    if p.get("features"):
        parts.append("<ul>" + "".join(f"<li>{html.escape(x)}</li>" for x in p["features"]) + "</ul>")
    if p.get("details"):
        parts.append("<h4>Detaylar</h4><ul>" + "".join(f"<li>{html.escape(x)}</li>" for x in p["details"]) + "</ul>")
    if p.get("fabric"):
        parts.append(f"<h4>Kumaş</h4><p>{html.escape(p['fabric'])}</p>")
    if p.get("care"):
        parts.append(f"<h4>Bakım</h4><p>{html.escape(p['care'])}</p>")
    return "".join(parts)


def money(n):
    return f"{float(n or 0):.2f}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--site", default=VARSAYILAN_SITE, help="sitenin kök adresi")
    ap.add_argument("--cikti", default=str(ROOT / "disa-aktarim"), help="çıktı klasörü")
    a = ap.parse_args()

    settings = json.loads((ROOT / "content/ayarlar.json").read_text("utf-8"))
    cats = {c["slug"]: c["name"] for c in json.loads((ROOT / "content/kategoriler.json").read_text("utf-8"))}
    products = [p for p in json.loads((ROOT / "content/urunler.json").read_text("utf-8")) if p.get("active", True)]
    brand = settings.get("brand", "MODEPARIO")
    out = Path(a.cikti)
    out.mkdir(parents=True, exist_ok=True)

    # ---------------------------------------------------------------- Shopify
    rows = []
    for p in products:
        handle = p["slug"]
        images = [url(a.site, x) for x in p.get("images", []) if x]
        colors = [c for c in p.get("colors", []) if c.get("name")] or [{"name": "Standart"}]
        sizes = p.get("sizes") or ["Standart"]
        sold = set(p.get("soldOut") or [])
        compare = p.get("compareAt") or 0
        tags = [cats.get(p.get("category"), p.get("category", ""))]
        if p.get("bestSeller"):
            tags.append("Çok satan")
        if p.get("isNew"):
            tags.append("Yeni")
        if p.get("badge"):
            tags.append(p["badge"])
        # renk görselleri de ürün görsellerine eklenmeli ki Shopify varyanta bağlayabilsin
        for c in colors:
            ci = url(a.site, c.get("image", ""))
            if ci and ci not in images:
                images.append(ci)

        variants = [(c, z) for c in colors for z in sizes]
        n = max(len(variants), len(images))
        for i in range(n):
            r = dict.fromkeys(SHOPIFY_COLS, "")
            r["Handle"] = handle
            if i == 0:
                r.update({
                    "Title": p["name"], "Body (HTML)": body_html(p), "Vendor": brand,
                    "Type": cats.get(p.get("category"), ""), "Tags": ", ".join(dict.fromkeys(t for t in tags if t)),
                    "Published": "TRUE" if p.get("active", True) else "FALSE",
                    "Option1 Name": "Renk", "Option2 Name": "Beden",
                    "SEO Title": f"{p['name']} | {brand}", "SEO Description": (p.get("desc") or "")[:320],
                    "Status": "active",
                })
            if i < len(variants):
                c, z = variants[i]
                r.update({
                    "Option1 Value": c["name"], "Option2 Value": z,
                    "Variant SKU": f"{handle}-{c['name']}-{z}".lower().replace(" ", "-"),
                    "Variant Grams": "250", "Variant Inventory Tracker": "shopify",
                    "Variant Inventory Qty": "0" if z in sold else "100",
                    "Variant Inventory Policy": "deny", "Variant Fulfillment Service": "manual",
                    "Variant Price": money(p.get("price")),
                    "Variant Compare At Price": money(compare) if compare and compare > p.get("price", 0) else "",
                    "Variant Requires Shipping": "TRUE", "Variant Taxable": "TRUE",
                    "Variant Image": url(a.site, c.get("image", "")),
                })
            if i < len(images):
                r.update({"Image Src": images[i], "Image Position": str(i + 1), "Image Alt Text": p["name"]})
            rows.append(r)

    with open(out / "shopify-urunler.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=SHOPIFY_COLS)
        w.writeheader()
        w.writerows(rows)

    # ---------------------------------------------------------------- Meta katalog
    with open(out / "meta-katalog.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=META_COLS)
        w.writeheader()
        for p in products:
            images = [url(a.site, x) for x in p.get("images", []) if x]
            compare = p.get("compareAt") or 0
            on_sale = compare and compare > p.get("price", 0)
            all_sold = p.get("sizes") and set(p["sizes"]) <= set(p.get("soldOut") or [])
            w.writerow({
                "id": p["slug"],
                "title": p["name"],
                "description": p.get("desc") or p.get("subtitle") or p["name"],
                "availability": "out of stock" if all_sold else "in stock",
                "condition": "new",
                "price": f"{money(compare if on_sale else p.get('price'))} TRY",
                "sale_price": f"{money(p.get('price'))} TRY" if on_sale else "",
                "link": url(a.site, f"urun.html?u={p['slug']}"),
                "image_link": images[0] if images else "",
                "additional_image_link": ",".join(images[1:10]),
                "brand": brand,
                "product_type": cats.get(p.get("category"), ""),
                "item_group_id": p["slug"],
            })

    print(f"{len(products)} ürün → {out / 'shopify-urunler.csv'} ({len(rows)} satır)")
    print(f"{len(products)} ürün → {out / 'meta-katalog.csv'}")


if __name__ == "__main__":
    main()
