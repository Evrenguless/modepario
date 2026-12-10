import type { MetadataRoute } from "next";
import { collections, products, productSlug } from "@/data/products";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap { const base = siteUrl; return [{ url: base, lastModified: new Date() }, ...collections.map((item) => ({ url: `${base}/koleksiyon/${item.slug}`, lastModified: new Date() })), ...products.map((item) => ({ url: `${base}/urun/${productSlug(item.name)}`, lastModified: new Date() }))]; }
