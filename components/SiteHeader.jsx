'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import styles from './SiteHeader.module.css'

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7h12l-1 13H7L6 7z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  )
}

// شريط علوي فيه السلة: بالرئيسية بيظهر بعد ما نعدّي صورة الهيرو، وبباقي الصفحات ثابت دايماً
export default function SiteHeader({ alwaysVisible = false }) {
  const { totalItems, openCart } = useCart()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (alwaysVisible) return
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [alwaysVisible])

  const visible = alwaysVisible || scrolled

  return (
    <header
      className={`${styles.bar} ${alwaysVisible ? styles.sticky : styles.floating} ${visible ? styles.visible : ''}`}
      inert={!visible}
    >
      <Link href="/" className={styles.brand} aria-label="Haya Candle Store, home">
        <span className={styles.brandMain}>HAYA</span>
        <span className={styles.brandSub}>CANDLE STORE</span>
      </Link>

      <nav className={styles.links} aria-label="Shop sections">
        <Link href="/#products">Shop</Link>
        <Link href="/#story">Our Story</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>

      <button type="button" className={styles.cartBtn} onClick={openCart} aria-label={`Open cart, ${totalItems} items`}>
        <BagIcon />
        <span className={styles.cartLabel}>Cart</span>
        {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
      </button>
    </header>
  )
}
