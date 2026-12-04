// معلومات الموقع الثابتة: مكان واحد لكل الروابط والبيانات اللي بيستخدمها SEO
// (الدومين الرسمي، الإنستغرام، المدينة...) عشان ما يصير تضارب بين الصفحات
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://hayacandlesstore.store").replace(/\/+$/, "");

export const SITE = {
  name: "Haya Candle Store",
  shortName: "Haya Candles",
  arabicName: "متجر هيا للشموع",
  instagram: "https://www.instagram.com/natureby.haya/",
  city: "Amman",
  country: "JO",
  currency: "JOD",
  logo: "/products/icon.png",
  ogImage: "/products/Candleengagement.png",
};

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
