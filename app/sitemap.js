import { getProductsSafe } from '@/lib/products'
import { SITE_URL, absoluteUrl } from '@/lib/site'

export const revalidate = 3600

export default async function sitemap() {
  const home = {
    url: SITE_URL,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 1,
  }

  try {
    const products = await getProductsSafe()
    const productEntries = products.map((p) => ({
      url: `${SITE_URL}/product/${p.id}`,
      lastModified: new Date(p.updatedAt || p.createdAt || Date.now()),
      changeFrequency: 'weekly',
      priority: p.inStock ? 0.8 : 0.4,
      ...(p.image ? { images: [absoluteUrl(p.image)] } : {}),
    }))
    return [home, ...productEntries]
  } catch {
    return [home]
  }
}
