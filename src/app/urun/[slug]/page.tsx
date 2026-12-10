import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { formatPrice, getProductBySlug, productSlug, products } from "@/data/products";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return products.map((product) => ({ slug: productSlug(product.name) })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const product = getProductBySlug(slug);
  return product ? { title: product.name.replace(/^REYNEV\s+/, ""), description: product.desc } : {};
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params; const product = getProductBySlug(slug);
  if (!product) notFound();
  const related = products.filter((item) => item.id !== product.id && item.category === product.category).slice(0,4);
  const gallery = product.images?.length ? product.images : [product.image];
  return <article className="product-page">
    <nav className="breadcrumbs" aria-label="Sayfa yolu"><Link href="/">Ana sayfa</Link><span>/</span><Link href={`/koleksiyon/${product.category}`}>{product.label}</Link><span>/</span><span>{product.name.replace(/^REYNEV\s+/, "")}</span></nav>
    <div className="product-detail">
      <div className={gallery.length > 1 ? "detail-gallery has-thumbnails" : "detail-gallery"}>{gallery.length > 1 && <div className="detail-thumbnails">{gallery.map((src, index) => <a href={`#product-image-${index}`} aria-label={`Ürün görseli ${index + 1}`} key={src}><Image src={src} alt="" width={80} height={100} /></a>)}</div>}<div className="detail-images">{gallery.map((src, index) => <figure id={`product-image-${index}`} key={src}><Image src={src} alt={`${product.name} ürün görseli ${index + 1}`} width={900} height={1125} priority={index === 0} sizes="(max-width: 800px) 100vw, 55vw" /></figure>)}</div></div>
      <div className="detail-copy"><p className="eyebrow">{product.label}</p><h1>{product.name.replace(/^REYNEV\s+/, "")}</h1><p className="detail-price">{formatPrice(product.price)}</p><p className="detail-description">{product.desc}</p><AddToCart product={product} /><div className="product-assurance"><span>Seçenek bilgileri katalog verisine göre</span><span>Ödeme ve teslimat koşulları mağaza kurulurken tanımlanacak</span></div></div>
    </div>
    <section className="product-information"><div><p className="eyebrow">ÜRÜNÜ YAKINDAN TANI</p><h2>Ürün detayları</h2></div><div><p>{product.desc}</p><details><summary>Beden ve kalıp</summary><p>{product.sizes?.length ? `Seçenekler: ${product.sizes.join(", ")}.` : "Beden bilgisi katalogda henüz tanımlı değil."} Ürüne özel ölçü bilgisi doğrulandığında burada yayınlanacak.</p></details><details><summary>Kargo ve iade</summary><p>Gerçek teslimat ve iade koşulları ödeme altyapısı ve mağaza politikaları belirlendiğinde eklenecek.</p></details></div></section>
    {related.length > 0 && <section className="section related-products"><div className="section-heading"><div><p className="eyebrow">AYNI KOLEKSİYONDAN</p><h2>Bunlara da göz at.</h2></div></div><div className="product-grid">{related.map((item) => <ProductCard product={item} key={item.id} />)}</div></section>}
  </article>;
}
