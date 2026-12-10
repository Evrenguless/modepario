import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { collections, products } from "@/data/products";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return collections.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const collection = collections.find((item) => item.slug === slug);
  return collection ? { title: collection.title, description: collection.description } : {};
}
export default async function CollectionPage({ params }: Props) {
  const { slug } = await params; const collection = collections.find((item) => item.slug === slug);
  if (!collection) notFound();
  const items = products.filter((product) => product.category === slug);
  return <section className="section listing-page"><div className="section-heading"><div><p className="eyebrow">{collection.eyebrow}</p><h1>{collection.title}</h1><p className="listing-description">{collection.description}</p></div><span className="result-count">{items.length} ürün</span></div><div className="product-grid">{items.map((product) => <ProductCard product={product} key={product.id} />)}</div></section>;
}
