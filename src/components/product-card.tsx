import Image from "next/image";
import Link from "next/link";
import { formatPrice, productSlug, type Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  return <article className="product-card">
    <Link className="product-photo" href={`/urun/${productSlug(product.name)}`} aria-label={`${product.name}, ürünü görüntüle`}>
      <Image src={product.image} alt={`${product.name} ürün görseli`} fill sizes="(max-width: 640px) 48vw, (max-width: 1000px) 32vw, 24vw" />
    </Link>
    <div className="product-copy"><div className="product-name">{product.name.replace(/^REYNEV\s+/, "")}</div><div className="product-label">{product.label}</div>
      <div className="product-price"><span className="currency">₺</span><span>{Number(product.price).toLocaleString("tr-TR")}</span></div>
    </div>
    <Link className="product-cta" href={`/urun/${productSlug(product.name)}`}>Ürünü incele</Link>
  </article>;
}
