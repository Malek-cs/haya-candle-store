import { CartProvider } from '@/context/CartContext'
import CartDrawer from '@/components/CartDrawer'
import { SITE, SITE_URL } from '@/lib/site'
import './globals.css'

const TITLE = 'Haya Candles | Handmade Scented Candles in Amman, Jordan | شموع هيا'
const DESCRIPTION =
  'Handmade soy scented candles and candle gift sets from Amman, Jordan. Fast delivery across Amman, cash on delivery. ' +
  'شموع معطرة مصنوعة يدوياً وهدايا شموع في عمّان، الأردن، مع توصيل لجميع مناطق عمّان والدفع عند الاستلام.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: '%s | Haya Candles Jordan',
  },
  description: DESCRIPTION,
  applicationName: SITE.name,
  keywords: [
    'candles Jordan', 'candles Amman', 'scented candles Jordan', 'handmade candles Amman',
    'soy candles Jordan', 'candle gifts Jordan', 'candle gift sets Amman', 'Haya candles',
    'شموع', 'شموع معطرة', 'شموع عمان', 'شموع الأردن', 'شموع يدوية', 'هدايا شموع', 'شمع معطر', 'متجر شموع',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: SITE.name,
    locale: 'en_JO',
    alternateLocale: ['ar_JO'],
    type: 'website',
    images: [{ url: SITE.ogImage, alt: 'Haya handmade scented candles, Amman Jordan' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SITE.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  verification: { google: 'rCCZ8ScKFmlVUEDKI6ZR77edjB6XQ-O3hppwTkANBaQ' },
  icons: { icon: SITE.logo, apple: SITE.logo },
  other: {
    'geo.region': 'JO-AM',
    'geo.placename': 'Amman',
  },
}

export const viewport = {
  themeColor: '#211D16',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr">
      <head>
        {/* Google Fonts via link (next/font breaks the Turbopack build here). The root layout covers every page. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: `
          :root {
            --font-sans: 'IBM Plex Sans Arabic', system-ui, sans-serif;
            --font-serif: 'Amiri', serif;
            --font-arabic: 'Amiri', serif;
          }
        `}} />
      </head>
      <body style={{
        fontFamily: 'var(--font-sans)',
        backgroundColor: '#F4EFE4',
        margin: 0
      }}>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  )
}
