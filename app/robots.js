import { SITE_URL } from '@/lib/site'

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // لوحة التحكم والـ API وصفحات الدفع ما إلها قيمة بنتائج البحث
      disallow: ['/admin', '/api/', '/checkout'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
