import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProductById, getProductsSafe } from '@/lib/products'
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site'
import JsonLd from '@/components/JsonLd'
import SiteHeader from '@/components/SiteHeader'
import ProductDetailActions from './ProductDetailActions'
import styles from './product.module.css'

export const revalidate = 600

const FALLBACK_IMAGE = '/products/icon.png'

// نبني صفحات المنتجات مسبقاً وقت الـ build؛ المنتجات الجديدة بتنبني أول ما حدا يفتحها
export async function generateStaticParams() {
  const products = await getProductsSafe()
  return products.map((p) => ({ id: p.id }))
}

function describe(product) {
  const base = product.desc?.trim()
    || `Handmade ${product.category === 'Packages' ? 'candle gift set' : 'scented candle'} from Haya, hand-poured in Amman.`
  return `${base} ${product.price.toFixed(3)} JOD. Delivery across Amman, Jordan, cash on delivery.`.slice(0, 300)
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const product = await getProductById(id)
  if (!product) return { title: 'Product not found', robots: { index: false } }

  const kind = product.category === 'Packages' ? 'Candle Gift Set' : 'Scented Candle'
  const title = `${product.name} | Handmade ${kind} in Amman`
  const description = describe(product)
  const image = product.image || SITE.ogImage
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/product/${product.id}`,
      type: 'website',
      images: [{ url: image, alt: product.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

function productStructuredData(product) {
  const url = `${SITE_URL}/product/${product.id}`
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: describe(product),
      image: [absoluteUrl(product.image || SITE.ogImage)],
      sku: product.id,
      url,
      category: product.category === 'Packages' ? 'Candle Gift Sets' : 'Scented Candles',
      brand: { '@type': 'Brand', name: SITE.name },
      ...(product.scents.length > 0
        ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Scents', value: product.scents.join(', ') }] }
        : {}),
      offers: {
        '@type': 'Offer',
        url,
        price: product.price.toFixed(3),
        priceCurrency: 'JOD',
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': `${SITE_URL}/#store` },
        areaServed: { '@type': 'City', name: 'Amman' },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Candles', item: `${SITE_URL}/#products` },
        { '@type': 'ListItem', position: 3, name: product.name, item: url },
      ],
    },
  ]
}

export default async function ProductPage({ params }) {
  const { id } = await params
  const product = await getProductById(id)
  if (!product) notFound()

  const related = (await getProductsSafe())
    .filter((p) => p.id !== product.id && p.inStock)
    .slice(0, 4)

  return (
    <>
    <SiteHeader alwaysVisible />
    <main className={styles.page}>
      <JsonLd data={productStructuredData(product)} />

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/#products">Candles</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" dir="auto">{product.name}</span>
      </nav>

      <div className={styles.wrapper}>
        <div className={styles.imgWrapper}>
          <Image
            src={product.image || FALLBACK_IMAGE}
            alt={`${product.name} - handmade candle by Haya, Amman`}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 480px"
            className={styles.img}
          />
          {!product.inStock && <div className={styles.soldOut}>Out of Stock</div>}
        </div>

        <div className={styles.details}>
          <span className={styles.category}>
            {product.category === 'Packages' ? '🎁 Gift Set' : '🕯️ Single Candle'}
          </span>
          <h1 className={styles.name} dir="auto">{product.name}</h1>
          <span className={styles.price}>{product.price.toFixed(3)} JOD</span>
          {product.desc && <p className={styles.desc} dir="auto">{product.desc}</p>}

          <ProductDetailActions product={product} />

          <ul className={styles.perks}>
            <li>🚚 Delivery across Amman</li>
            <li>💵 Cash on delivery</li>
            <li>🎁 15% off orders over 13 JOD</li>
            <li>🕯️ Hand-poured soy wax</li>
          </ul>
          <p lang="ar" dir="rtl" className={styles.arabicNote}>
            شمعة مصنوعة يدوياً في عمّان · توصيل لجميع مناطق عمّان · الدفع عند الاستلام
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title" className={styles.relatedTitle}>You may also love</h2>
          <div className={styles.relatedGrid}>
            {related.map((p) => (
              <Link key={p.id} href={`/product/${p.id}`} className={styles.relatedCard}>
                <div className={styles.relatedImg}>
                  <Image src={p.image || FALLBACK_IMAGE} alt={p.name} fill sizes="(max-width: 760px) 50vw, 220px" className={styles.img} />
                </div>
                <span className={styles.relatedName} dir="auto">{p.name}</span>
                <span className={styles.relatedPrice}>{p.price.toFixed(3)} JOD</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Link href="/#products" className={styles.back}>← Back to all candles</Link>
    </main>
    </>
  )
}
