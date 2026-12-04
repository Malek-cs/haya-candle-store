// منطق حساب الأسعار (نفس القاعدة بالفرونت إند وبالسيرفر، عشان ما نصدق أرقام جاية من المتصفح)
export const DISCOUNT_THRESHOLD = 13;
export const DISCOUNT_RATE = 0.15;

// items: [{ price, qty }]
export function computeTotals({ items, deliveryFee }) {
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const beforeDiscount = totalPrice + deliveryFee;
  const hasDiscount = beforeDiscount > DISCOUNT_THRESHOLD;
  const discountAmount = hasDiscount ? beforeDiscount * DISCOUNT_RATE : 0;
  const grandTotal = beforeDiscount - discountAmount;

  return { totalPrice, deliveryFee, hasDiscount, discountAmount, grandTotal };
}

// يحوّل الصيغ الشائعة (+962 79..., 00962..., 79..., مع مسافات أو شرطات أو أرقام عربية) إلى 07xxxxxxxx
export function normalizeJordanPhone(phone) {
  let digits = String(phone || "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\D/g, "");
  if (digits.startsWith("00962")) digits = digits.slice(5);
  else if (digits.startsWith("962")) digits = digits.slice(3);
  if (/^7[789]\d{7}$/.test(digits)) digits = `0${digits}`;
  return digits;
}

export function isValidJordanPhone(phone) {
  return /^07[789]\d{7}$/.test(phone || "");
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}
