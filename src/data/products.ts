export type Product = {
  id: number;
  name: string;
  category: string;
  label: string;
  price: number;
  image: string;
  images?: string[];
  desc: string;
  sizes?: string[];
  sizeLabel?: string;
  colors?: string[];
};

export const products: Product[] = [{id:1,name:'REYNEV Bel Korsesi Latex 3 Sıra Agraflı',category:'korse',label:'Toparlayıcı Korseler',price:499,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_2a58da2a-36a0-4d4b-af81-68da457eb471.webp?v=1792139543&width=900',desc:'Üç sıra agrafıyla sıkılığı ayarlanabilen, bel ve karın bölgesini saran toparlayıcı korse. Siyah ve ten rengi seçenekleri bulunur.',sizes:['2XS','XS','S-M','L-XL','2-3XL','4-5XL'],colors:['Siyah','Ten']},
{id:2,name:'REYNEV Lohusa Bel Korsesi',category:'korse',label:'Toparlayıcı Korseler',price:449,image:'https://reynev.com/cdn/shop/files/03-ana-gorsel.webp?v=1791899621&width=900',desc:'Doğum sonrası kullanım için tasarlanmış, ayarlanabilir ve hafif destekli bel korsesi.',sizes:['XS','S-M','L-XL','2-3XL','4-5XL'],colors:['Ten','Siyah']},
{id:3,name:'REYNEV Sarma Kum Saati Bel Korsesi',category:'korse',label:'Toparlayıcı Korseler',price:399,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_dc08afc3-ff36-4975-91b1-0bdeb7c9628b.webp?v=1791983360&width=900',desc:'Ayarlanabilir sarma bantlı tasarım. 2 metre ve 3 metre seçenekleriyle sunulur.',sizes:['2 METRE','3 METRE'],sizeLabel:'Uzunluk',colors:[]},
{id:4,name:'REYNEV Dik Duruş Sütyeni',category:'destek',label:'Duruş Desteği',price:699,image:'/assets/images/dik-durus-01.webp',images:['/assets/images/dik-durus-01.webp','/assets/images/dik-durus-02.webp','/assets/images/dik-durus-03.webp','/assets/images/dik-durus-04.webp'],desc:'Önden kopçalı, sırt destekli ve telsiz tasarıma sahip toparlayıcı sütyen. Siyah ve leopar desen seçenekleri bulunur.',sizes:['S','M','L','XL','2XL','3XL'],colors:['Bej','Siyah','Leopar']},
{id:5,name:'REYNEV Duruş Düzeltici Basic',category:'destek',label:'Duruş Destekleri',price:399,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_01b5cbd2-7000-468b-a5c1-62ca79682bcf.webp?v=1791978202&width=900',desc:'Hafif omuz dikleştirici bant. Kadın ve erkek kullanımına uygun ayarlanabilir yapı.',sizes:['Standart'],colors:[]},
{id:6,name:'REYNEV Duruş Düzeltici Çift Balenli',category:'destek',label:'Duruş Destekleri',price:549,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_50544db8-5395-470a-be97-4847eabfd4c8.webp?v=1792166274&width=900',desc:'Çift balenli premium sırt korsesi. Ayarlanabilir bel bandı ve geniş omuz askıları.',sizes:[],colors:[]},
{id:7,name:'REYNEV Işık Geçirmeyen Uyku Bandı',category:'uyku',label:'Uyku & Konfor',price:349,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_33b9ba11-3081-4b5b-a23c-07a76bb555ee.webp?v=1792414724&width=900',desc:'Yumuşak yüzeyli, ayarlanabilir ve unisex uyku bandı. Farklı yazı seçenekleri bulunur.',sizes:['Standart'],colors:[]},
{id:8,name:'REYNEV İyonizer Body Korse',category:'korse',label:'Toparlayıcı Korseler',price:749,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_692d9dc1-a9ec-4102-99f9-37e67e0e89db.webp?v=1791964226&width=900',desc:'Göğüs altından bacaklara uzanan tek parça, önden agraflı body korse.',sizes:[],colors:[]},
{id:9,name:'REYNEV İyonizer Korse Külot',category:'korse',label:'Toparlayıcı Korseler',price:599,image:'https://reynev.com/cdn/shop/files/reynev-iyonizer-yuksek-bel-korse-kulot-ana.webp?v=1790263497&width=900',desc:'Yüksek bel formunda, lazer kesim ve push-up detaylı toparlayıcı korse külot.',sizes:['XS','S-M','L-XL','2-3XL','4-5XL'],colors:['Ten','Siyah']},
{id:10,name:'REYNEV İyonizer Şort Korse',category:'korse',label:'Toparlayıcı Korseler',price:699,image:'https://reynev.com/cdn/shop/files/reynev-iyonizer-sort-korse-ana-gorsel.webp?v=1790241456&width=900',desc:'Yüksek bel ve uzun paça formunda toparlayıcı şort korse.',sizes:['S-M','L-XL','2-3XL','4-5XL'],colors:[]},
{id:11,name:'REYNEV Kışlık Peluş Diz Üstü Çorap',category:'termal',label:'Kışlık Ürünler',price:399,image:'https://reynev.com/cdn/shop/files/02-ana-gorsel.webp?v=1791474002&width=900',desc:'Yumuşak peluş dokulu, sıcak tutmaya yardımcı diz üstü çorap.',sizes:['Standart'],colors:[]},
{id:12,name:'REYNEV Peluş Astarlı Termal Külotlu Çorap',category:'termal',label:'Kışlık Ürünler',price:699,image:'https://reynev.com/cdn/shop/files/02-ana-gorsel_64cab589-8460-407e-a680-5fb71f1af42c.webp?v=1791536208&width=900',desc:'İnce çorap görünümünde, iç kısmı peluş astarlı termal külotlu çorap.',sizes:[],colors:[]},
{id:13,name:'REYNEV Şardonlu Termal İçlik Takımı',category:'termal',label:'Kışlık Ürünler',price:499,image:'https://reynev.com/cdn/shop/files/01-tayt.webp?v=1791386225&width=900',desc:'Alt ve üst parçadan oluşan, %65 pamuklu unisex termal içlik takımı.',sizes:[],colors:[]},
{id:14,name:'REYNEV Erkek Kompresyon Korse Atlet',category:'erkek',label:'Erkek Ürünleri',price:549,image:'https://reynev.com/cdn/shop/files/01-kapak_437e0b3f-899c-4bd3-b84a-044d76c2f67b.webp?v=1791362770&width=900',desc:'Göğüs ve karın bölgesini saran, nefes alan esnek kumaşlı erkek korse atlet.',sizes:[],colors:[]},
{id:15,name:'REYNEV Kadın Dikişsiz Korse Atlet',category:'korse',label:'Toparlayıcı Korseler',price:699,image:'https://reynev.com/cdn/shop/files/01-ana-gorsel_9a7c8997-ada9-4c18-a9b6-e18e01c48ac3.webp?v=1792496860&width=900',desc:'Dikişsiz formda, göğüs destekli ve karın bölgesini toparlayıcı korse atlet.',sizes:['S','M','L','XL','2XL'],colors:['Beyaz','Siyah','Ten']}
];

export function productSlug(name: string): string {
  return name.toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => productSlug(product.name) === slug);
}

export const collections = [
  { slug: "korse", title: "Toparlayıcı korseler", eyebrow: "01 / FORM", description: "Günlük kullanım için farklı destek ve kalıp seçenekleri." },
  { slug: "destek", title: "Duruş destekleri", eyebrow: "02 / DESTEK", description: "Duruşunu desteklemeye yardımcı parçalar." },
  { slug: "termal", title: "Termal ve kışlık", eyebrow: "03 / SICAKLIK", description: "Soğuk günler için sıcak tutan katmanlar." },
  { slug: "uyku", title: "Uyku ve konfor", eyebrow: "04 / RAHATLA", description: "Dinlenme rutinine eşlik eden rahat parçalar." },
  { slug: "erkek", title: "Erkek ürünleri", eyebrow: "05 / ERKEK", description: "Erkek koleksiyonundan seçili ürünler." },
] as const;

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(price);
}
