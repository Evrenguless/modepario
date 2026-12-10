"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";

export function SiteHeader() {
  const [count, setCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const update = () => setCount(readCart().reduce((sum, line) => sum + line.quantity, 0));
    update();
    window.addEventListener("modepario:cart-change", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("modepario:cart-change", update); window.removeEventListener("storage", update); };
  }, []);
  return <>
    <div className="announcement">Günlük konfor için özenle seçildi</div>
    <header className="site-header">
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      <Link className="brand" href="/">MODEPARIO</Link>
      <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Ana menü">
        <Link href="/koleksiyon/korse" onClick={() => setMenuOpen(false)}>Korseler</Link>
        <Link href="/koleksiyon/destek" onClick={() => setMenuOpen(false)}>Duruş desteği</Link>
        <Link href="/koleksiyon/termal" onClick={() => setMenuOpen(false)}>Termal</Link>
        <Link href="/koleksiyon/uyku" onClick={() => setMenuOpen(false)}>Uyku & konfor</Link>
      </nav>
      <Link className="bag-link" href="/sepet" aria-label={`Alışveriş çantası, ${count} ürün`}>ÇANTA <span>{count}</span></Link>
    </header>
  </>;
}
