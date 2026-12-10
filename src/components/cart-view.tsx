"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, productSlug, products } from "@/data/products";
import { readCart, writeCart, type CartLine } from "@/lib/cart";

export function CartView() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [message, setMessage] = useState("");
  useEffect(() => { const update = () => setLines(readCart()); update(); window.addEventListener("modepario:cart-change", update); return () => window.removeEventListener("modepario:cart-change", update); }, []);
  const total = lines.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.price || 0) * line.quantity, 0);
  function save(next: CartLine[]) { setLines(next); writeCart(next); }
  if (!lines.length) return <section className="empty-cart"><p>Çantan henüz boş.</p><Link className="button button-primary" href="/koleksiyon/korse">Koleksiyonu keşfet</Link></section>;
  return <div className="cart-layout"><div className="cart-lines">{lines.map((line) => { const product = products.find((item) => item.id === line.productId); if (!product) return null; return <article className="cart-line" key={line.key}><Image src={product.image} alt="" width={110} height={138} /><div><Link href={`/urun/${productSlug(product.name)}`}>{product.name.replace(/^REYNEV\s+/, "")}</Link><p>{[line.size, line.color].filter(Boolean).join(" / ")}</p><strong>{formatPrice(product.price)}</strong><div className="cart-edit"><button type="button" onClick={() => save(lines.map((item) => item.key === line.key ? { ...item, quantity: Math.max(0, item.quantity - 1) } : item).filter((item) => item.quantity > 0))}>−</button><span>{line.quantity}</span><button type="button" onClick={() => save(lines.map((item) => item.key === line.key ? { ...item, quantity: item.quantity + 1 } : item))}>+</button><button type="button" onClick={() => save(lines.filter((item) => item.key !== line.key))}>Kaldır</button></div></div></article>; })}</div><aside className="cart-summary"><h2>Sipariş özeti</h2><div className="summary-total"><span>Ara toplam</span><strong>{formatPrice(total)}</strong></div><p>Kargo ve ödeme bilgileri mağaza altyapısı bağlandığında burada gösterilecek.</p><button type="button" className="button button-primary" onClick={() => setMessage("Ödeme altyapısı henüz bağlanmadı.")}>Ödemeye geç</button><p aria-live="polite">{message}</p></aside></div>;
}
