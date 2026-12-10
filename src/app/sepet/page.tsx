import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
export const metadata: Metadata = { title: "Alışveriş çantası" };
export default function CartPage() { return <section className="section cart-page"><p className="eyebrow">MODEPARIO</p><h1>Alışveriş çantası</h1><CartView /></section>; }
