export type CartLine = { key: string; productId: number; size: string; color: string; quantity: number };
const CART_KEY = "modepario-cart-v2";

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(CART_KEY) || "[]") as CartLine[]; }
  catch { return []; }
}

export function writeCart(lines: CartLine[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new CustomEvent("modepario:cart-change"));
}

export function addCartLine(line: CartLine) {
  const lines = readCart();
  const existing = lines.find((item) => item.key === line.key);
  if (existing) existing.quantity += line.quantity;
  else lines.push(line);
  writeCart(lines);
}
