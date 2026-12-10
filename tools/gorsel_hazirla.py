#!/usr/bin/env python3
"""
MODEPARIO — ürün görseli hazırlama aracı
----------------------------------------
Ham fotoğrafları sitenin tasarım diline uyarlar:
  • 3:4 dikey oran, 1500x2000 px, .webp
  • Sitenin krem / kahve paletine renk eşleme (sıcak, hafif mat, yumuşak kontrast)
  • İsteğe bağlı: arka planı silip sitenin kum rengi stüdyo zeminine yerleştirme
  • İsteğe bağlı: detay (yakın plan) kırpımı

Kullanım:
  python tools/gorsel_hazirla.py GİRDİ.jpg --slug dik-durus-sutyeni --sira 2
  python tools/gorsel_hazirla.py GİRDİ.jpg --slug dik-durus-sutyeni --sira 2 --zemin
  python tools/gorsel_hazirla.py GİRDİ.jpg --slug dik-durus-sutyeni --sira 3 --detay 0.25,0.42,0.75,0.68

Çıktı: assets/images/urunler/<slug>-<sira>.webp
Gereken paketler: pillow, numpy; --zemin için ayrıca rembg ("pip install rembg[cpu]").
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H = 1500, 2000                     # 3:4
ZEMIN_UST = (232, 223, 209)           # --paper/--sand arası
ZEMIN_ALT = (212, 199, 180)           # --linen'e yakın, zemin koyulaşır
OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "images" / "urunler"


def renk_esle(im: Image.Image, sicaklik=0.06, doygunluk=0.9, siyah_kaldir=10) -> Image.Image:
    """Sitenin paletine uygun 'sıcak, mat, yumuşak' görünüm."""
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255.0
    # hafif sıcaklık: kırmızı/sarı yukarı, mavi aşağı
    a[..., 0] *= 1 + sicaklik * 0.6
    a[..., 1] *= 1 + sicaklik * 0.25
    a[..., 2] *= 1 - sicaklik * 0.7
    # doygunluğu biraz düşür (premium mat his)
    gri = a.mean(axis=2, keepdims=True)
    a = gri + (a - gri) * doygunluk
    # yumuşak S eğrisi + siyahları hafif kaldır (film tonu)
    a = np.clip(a, 0, 1)
    a = a + 0.06 * np.sin(2 * np.pi * a) * -0.5
    lo = siyah_kaldir / 255.0
    a = lo + a * (1 - lo)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def kirp_34(im: Image.Image, odak_y=0.4, kutu=None) -> Image.Image:
    """3:4 oranına kırp. kutu=(x0,y0,x1,y1) oransal verilirse önce o alan alınır."""
    if kutu:
        x0, y0, x1, y1 = kutu
        im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    w, h = im.size
    if w / h > 3 / 4:   # fazla geniş
        nw = int(h * 3 / 4); x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:               # fazla uzun
        nh = int(w * 4 / 3); y = int((h - nh) * odak_y)
        im = im.crop((0, y, w, y + nh))
    return im.resize((W, H), Image.LANCZOS)


def stüdyo_zemin(size):
    w, h = size
    t = np.linspace(0, 1, h)[:, None, None]
    top, bot = np.array(ZEMIN_UST), np.array(ZEMIN_ALT)
    g = top + (bot - top) * t ** 1.4
    g = np.repeat(g, w, axis=1)
    # merkezde hafif ışık
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w * 0.5) / w) ** 2 + ((yy - h * 0.35) / h) ** 2)
    g = g + (1 - np.clip(d * 1.6, 0, 1))[..., None] * 8
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))


def zemin_degistir(im: Image.Image) -> Image.Image:
    from rembg import new_session, remove
    mask = remove(im, session=new_session("u2net_human_seg"), only_mask=True, post_process_mask=True)
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    bg = stüdyo_zemin(im.size)
    # yumuşak gölge
    sh = mask.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.22))
    shadow = Image.new("RGB", im.size, (120, 100, 80))
    bg.paste(shadow, (18, 14), sh)
    bg.paste(im, (0, 0), mask)
    return bg


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("girdi")
    ap.add_argument("--slug", required=True, help="data.js'teki ürün slug'ı")
    ap.add_argument("--sira", type=int, default=1, help="1=ürün, 2=model, 3+=detay")
    ap.add_argument("--zemin", action="store_true", help="arka planı sitenin stüdyo zeminiyle değiştir")
    ap.add_argument("--detay", help="oransal kırpma kutusu x0,y0,x1,y1 (ör. 0.25,0.42,0.75,0.68)")
    ap.add_argument("--odak", type=float, default=0.35, help="dikey kırpma odağı 0=üst 1=alt")
    ap.add_argument("--cikti", help="özel çıktı yolu")
    a = ap.parse_args()

    im = Image.open(a.girdi).convert("RGB")
    # renk önce kişiye uygulanır; stüdyo zemini renklendirilmeden eklenir
    im = renk_esle(im)
    if a.zemin:
        im = zemin_degistir(im)
    kutu = tuple(float(v) for v in a.detay.split(",")) if a.detay else None
    im = kirp_34(im, a.odak, kutu)
    out = Path(a.cikti) if a.cikti else OUT_DIR / f"{a.slug}-{a.sira}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=84, method=6)
    print(f"{out}  ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
