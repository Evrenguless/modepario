import Link from "next/link";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><Link className="footer-brand" href="/">MODEPARIO</Link><p>Günlük konfora eşlik eden seçili parçalar.</p></div>
      <div><h2>Alışveriş</h2><Link href="/koleksiyon/korse">Korse koleksiyonu</Link><Link href="/koleksiyon/destek">Duruş desteği</Link><Link href="/koleksiyon/termal">Termal ürünler</Link></div>
      <div><h2>Bilgi</h2><span>İletişim bilgileri mağaza kurulurken eklenecek.</span><span>Kargo ve iade bilgileri mağaza kurulumu sırasında eklenecek.</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} MODEPARIO</span><span>Güvenli ödeme altyapısı mağaza bağlantısıyla etkinleştirilecek.</span></div>
  </footer>;
}
