"use client";

import { useState } from "react";
import { addCartLine } from "@/lib/cart";
import type { Product } from "@/data/products";

export function AddToCart({ product }: { product: Product }) {
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const sizes = product.sizes || [];
  const colors = product.colors || [];
  function add() {
    if (sizes.length && !size) { setMessage("Lütfen bir beden veya uzunluk seç."); return; }
    if (colors.length && !color) { setMessage("Lütfen bir renk seç."); return; }
    const variant = [size, color].filter(Boolean).join(" / ") || "Standart";
    addCartLine({ key: product.id + "|" + variant, productId: product.id, size, color, quantity });
    setMessage("Çantana eklendi.");
  }
  return <div className="purchase-panel">
    {sizes.length > 0 && <fieldset className="variant-field"><legend>{product.sizeLabel || "Beden"} seç</legend><div className="variant-options">{sizes.map((value) => <button className={size === value ? "variant is-selected" : "variant"} type="button" key={value} aria-pressed={size === value} onClick={() => setSize(value)}>{value}</button>)}</div></fieldset>}
    {colors.length > 0 && <fieldset className="variant-field"><legend>Renk seç</legend><div className="variant-options">{colors.map((value) => <button className={color === value ? "variant is-selected" : "variant"} type="button" key={value} aria-pressed={color === value} onClick={() => setColor(value)}>{value}</button>)}</div></fieldset>}
    <div className="purchase-actions"><div className="quantity-control" aria-label="Adet"><button type="button" aria-label="Adedi azalt" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button type="button" aria-label="Adedi artır" onClick={() => setQuantity(Math.min(10, quantity + 1))}>+</button></div><button className="button button-primary" type="button" onClick={add}>Çantaya ekle</button></div>
    <p className="purchase-message" aria-live="polite">{message}</p>
  </div>;
}
