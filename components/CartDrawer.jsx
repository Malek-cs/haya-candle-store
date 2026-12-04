'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import styles from './CartDrawer.module.css'

export default function CartDrawer() {
  const pathname = usePathname()
  const {
    cart, totalItems, totalPrice, updateQty, removeFromCart, itemKey,
    isCartOpen, closeCart, DISCOUNT_THRESHOLD, DISCOUNT_RATE,
  } = useCart()

  const hidden = pathname.startsWith('/admin') || pathname.startsWith('/checkout')
  const isOpen = isCartOpen && !hidden

  // إغلاق بزر Escape ومنع تمرير الصفحة خلف السلة
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') closeCart() }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, closeCart])

  if (hidden) return null

  const remaining = DISCOUNT_THRESHOLD - totalPrice
  const discountPct = Math.round(DISCOUNT_RATE * 100)

  return (
    <>
      <div className={`${styles.overlay} ${isOpen ? styles.show : ''}`} onClick={closeCart} aria-hidden="true" />

      <aside
        className={`${styles.drawer} ${isOpen ? styles.open : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        inert={!isOpen}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>Your Cart {totalItems > 0 && <span className={styles.count}>({totalItems})</span>}</h2>
          <button onClick={closeCart} className={styles.closeBtn} aria-label="Close cart">✕</button>
        </div>

        {cart.length > 0 && (
          <p className={styles.discountNote}>
            {remaining > 0
              ? <>Add <strong>{remaining.toFixed(3)} JOD</strong> more for {discountPct}% off 🎁</>
              : <>🎉 {discountPct}% off unlocked, applied at checkout</>}
          </p>
        )}

        <div className={styles.items}>
          {cart.length === 0 ? (
            <div className={styles.empty}>
              <span aria-hidden="true">🕯️</span>
              <p>Your cart is empty.</p>
              <Link href="/#products" className={styles.shopLink} onClick={closeCart}>Browse candles</Link>
            </div>
          ) : (
            cart.map(({ product, qty }) => (
              <div key={itemKey(product)} className={styles.item}>
                <div className={styles.itemDetails}>
                  <h3 dir="auto">{product.name}</h3>
                  {product.selectedScent && (
                    <span className={styles.scent} dir="auto">🌸 {product.selectedScent}</span>
                  )}
                  <p className={styles.itemPrice}>{(product.price * qty).toFixed(3)} JOD</p>
                  <div className={styles.qtyControls}>
                    <button onClick={() => updateQty(itemKey(product), qty - 1)} aria-label="Decrease quantity">−</button>
                    <span>{qty}</span>
                    <button onClick={() => updateQty(itemKey(product), qty + 1)} aria-label="Increase quantity">+</button>
                  </div>
                </div>
                <button onClick={() => removeFromCart(itemKey(product))} className={styles.remove} aria-label={`Remove ${product.name}`}>
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.total}>
              <span>Subtotal</span>
              <span>{totalPrice.toFixed(3)} JOD</span>
            </div>
            <p className={styles.footNote}>Delivery fee is added at checkout · Cash on delivery</p>
            <Link href="/checkout" className={styles.checkoutBtn} onClick={closeCart}>
              Checkout →
            </Link>
          </div>
        )}
      </aside>
    </>
  )
}
