import { SITE } from '@/lib/site'

export default function manifest() {
  return {
    name: `${SITE.name} | ${SITE.arabicName}`,
    short_name: SITE.shortName,
    description: 'Handmade scented candles from Amman, Jordan.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4EFE4',
    theme_color: '#211D16',
    icons: [{ src: SITE.logo, sizes: 'any', type: 'image/png' }],
  }
}
