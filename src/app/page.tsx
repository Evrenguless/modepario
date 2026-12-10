import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { collections, products } from "@/data/products";

export default function HomePage() {
  const featured = products.slice(0, 8);
  const categoryImages = new Map(collections.map((category) => [category.slug, products.find((product) => product.category === category.slug)?.image || products[0].image]));
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow">KENDİ RİTMİNDE, KENDİNE GÖRE</span><h1>Günlük<br />konfor.</h1><p>İyi hissettiren parçalar, özenli bir seçki ve günün her anına eşlik eden rahatlık.</p><Link className="button button-light" href="/koleksiyon/korse">Koleksiyonu keşfet</Link></div>
      <div className="hero-visual"><Image src="/assets/images/modepario-hero.webp" alt="Günlük konfor parçalarıyla farklı yaşlardan üç kadın" fill priority sizes="(max-width: 700px) 100vw, 60vw" /><span className="hero-caption">Kendine iyi bakmanın sade hali.</span></div>
    </section>
    <section className="promise-row" aria-label="MODEPARIO yaklaşımı"><div>Özenle seçilmiş</div><div>Günlük konfor</div><div>Farklı ihtiyaçlar</div><div>Yardımcı ürün rehberi</div></section>
    <section className="section collection-section"><div className="section-heading"><div><p className="eyebrow">KOLEKSİYONLAR</p><h2>İhtiyacına göre keşfet.</h2></div><Link className="text-link" href="/koleksiyon/korse">Tüm koleksiyonlar</Link></div>
      <div className="collection-grid">{collections.slice(0,4).map((category) => <Link className="collection-card" href={`/koleksiyon/${category.slug}`} key={category.slug}><Image src={categoryImages.get(category.slug)!} alt="" fill sizes="(max-width: 700px) 50vw, 25vw" /><span>{category.eyebrow}</span><strong>{category.title}</strong></Link>)}</div>
    </section>
    <section className="section product-section"><div className="section-heading"><div><p className="eyebrow">MODEPARIO SEÇKİSİ</p><h2>Günün parçaları.</h2></div><Link className="text-link" href="/koleksiyon/korse">Ürünleri keşfet</Link></div><div className="product-grid">{featured.map((product) => <ProductCard product={product} key={product.id} />)}</div></section>
    <section className="editorial"><div className="editorial-image"><Image src="/assets/images/dik-durus-01.webp" alt="Dik duruş desteği ürün görseli" fill sizes="(max-width: 700px) 100vw, 50vw" /></div><div className="editorial-copy"><p className="eyebrow">KENDİNE ALAN AÇ</p><h2>Konfor, kendi ritminde.</h2><p>İhtiyacına uygun parçayı bulmak için ürün seçeneklerini ve koleksiyonları incele.</p><Link className="button button-primary" href="/koleksiyon/destek">Duruş desteklerini gör</Link></div></section>
  </>;
}
