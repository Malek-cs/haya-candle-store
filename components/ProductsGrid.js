'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '@/context/CartContext'
import SparkBurst from './SparkBurst'
import CandleProgress from './CandleProgress'
import styles from './ProductsGrid.module.css'

// صورة افتراضية مدمجة (لا تطلب أي ملف من السيرفر)
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23F3ECDD'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23A3823F' font-family='sans-serif' font-size='20'%3E🕯️ Haya%3C/text%3E%3C/svg%3E"

const CATEGORIES = [
  { key: 'All', label: 'All', icon: '✨' },
  { key: 'Packages', label: 'Gift Sets', icon: '🎁' },
  { key: 'Single Candle', label: 'Single Candles', icon: '🕯️' },
]

const isMulti = (product) => product.scentsCount > 1
const scentsOf = (product) => (Array.isArray(product.scents) ? product.scents : [])

export default function ProductsGrid({ products }) {
  const { addToCart, totalItems, totalPrice, openCart, DISCOUNT_THRESHOLD, DISCOUNT_RATE } = useCart()
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState({}) // id -> string (single) | string[] (multi)
  const [added, setAdded] = useState({})
  const [errors, setErrors] = useState({})
  const [imgErrors, setImgErrors] = useState({})

  const filtered = filter === 'All' ? products : products.filter((p) => p.category === filter)
  const discountPct = Math.round(DISCOUNT_RATE * 100)

  const setError = (id, msg) => setErrors((prev) => ({ ...prev, [id]: msg }))

  // منتج فيه رائحة وحدة بس: بتنختار تلقائياً
  const getSingle = (product) => {
    const scents = scentsOf(product)
    return scents.length === 1 ? scents[0] : (selected[product.id] || '')
  }
  const getMulti = (product) => {
    const scents = scentsOf(product)
    return scents.length === 1 ? [scents[0]] : (selected[product.id] || [])
  }

  const toggleMulti = (product, scent) => {
    setError(product.id, null)
    const current = getMulti(product)
    if (current.includes(scent)) {
      setSelected((prev) => ({ ...prev, [product.id]: current.filter((s) => s !== scent) }))
      return
    }
    if (current.length >= product.scentsCount) {
      setError(product.id, `You can choose up to ${product.scentsCount} scents`)
      return
    }
    setSelected((prev) => ({ ...prev, [product.id]: [...current, scent] }))
  }

  const handleAdd = (product) => {
    const scents = scentsOf(product)
    if (scents.length === 0) {
      addToCart(product)
    } else if (isMulti(product)) {
      const chosen = getMulti(product)
      if (chosen.length === 0) return setError(product.id, 'Please choose at least one scent')
      addToCart({ ...product, selectedScent: chosen.join(' / ') })
    } else {
      const scent = getSingle(product)
      if (!scent) return setError(product.id, 'Please choose a scent first')
      addToCart({ ...product, selectedScent: scent })
    }
    setAdded((prev) => ({ ...prev, [product.id]: true }))
    setTimeout(() => setAdded((prev) => ({ ...prev, [product.id]: false })), 1400)
  }

  const imageSrc = (product) =>
    imgErrors[product.id] || !product.image ? FALLBACK_IMAGE : product.image

  return (
    <div className={styles.container}>
      {/* 1. Category filter */}
      <div className={styles.tabs} role="tablist" aria-label="Filter candles">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            role="tab"
            aria-selected={filter === cat.key}
            className={`${styles.tab} ${filter === cat.key ? styles.tabActive : ''}`}
            onClick={() => setFilter(cat.key)}
          >
            <span className={styles.tabText}><span aria-hidden="true">{cat.icon}</span> {cat.label}</span>
            {filter === cat.key && (
              <motion.div layoutId="activeTab" className={styles.activeBg} transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }} />
            )}
          </button>
        ))}
      </div>

      {/* 2. Product cards */}
      <motion.div layout className={styles.grid}>
        <AnimatePresence mode="popLayout">
          {filtered.map((product) => {
            const scents = scentsOf(product)
            const multi = isMulti(product)
            const err = errors[product.id]
            const isAdded = added[product.id]
            const src = imageSrc(product)
            const showPicker = product.available && scents.length > 1

            return (
              <motion.article
                layout
                key={product.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className={`${styles.card} ${!product.available ? styles.unavailable : ''}`}
              >
                <Link href={`/product/${product.id}`} className={styles.imgWrapper} aria-label={`View ${product.name}`}>
                  <Image
                    src={src}
                    alt={product.name || 'Handmade candle'}
                    fill
                    sizes="(max-width: 767px) 50vw, (max-width: 1100px) 33vw, 280px"
                    className={styles.img}
                    unoptimized={src.startsWith('data:')}
                    onError={() => setImgErrors((prev) => (prev[product.id] ? prev : { ...prev, [product.id]: true }))}
                  />
                  {!product.available && <span className={styles.soldOut}>Out of Stock</span>}
                  {product.category === 'Packages' && product.available && <span className={styles.badge}>Gift Set</span>}
                </Link>

                <div className={styles.info}>
                  <Link href={`/product/${product.id}`} className={styles.nameLink}>
                    <h3 className={styles.name} dir="auto">{product.name}</h3>
                  </Link>
                  {product.desc && <p className={styles.desc} dir="auto">{product.desc}</p>}

                  {product.available && scents.length === 1 && (
                    <p className={styles.scentFixed} dir="auto">🌸 {scents[0]}</p>
                  )}

                  {showPicker && !multi && (
                    <select
                      className={`${styles.scentSelect} ${err ? styles.scentSelectError : ''}`}
                      value={getSingle(product)}
                      onChange={(e) => { setError(product.id, null); setSelected((prev) => ({ ...prev, [product.id]: e.target.value })) }}
                      aria-label={`Choose a scent for ${product.name}`}
                      dir="auto"
                    >
                      <option value="">🌸 Choose scent</option>
                      {scents.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}

                  {showPicker && multi && (
                    <div className={styles.scentSection}>
                      <p className={styles.scentLabel}>
                        🌸 Pick up to {product.scentsCount} scents · {getMulti(product).length} chosen
                      </p>
                      <div className={styles.scentGrid}>
                        {scents.map((s) => {
                          const active = getMulti(product).includes(s)
                          return (
                            <button
                              key={s}
                              type="button"
                              aria-pressed={active}
                              className={`${styles.scentBtn} ${active ? styles.scentActive : ''}`}
                              onClick={() => toggleMulti(product, s)}
                            >
                              {s}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {err && <p className={styles.errorText} role="alert">{err}</p>}

                  <div className={styles.footer}>
                    <span className={styles.price}>{Number(product.price).toFixed(3)} <small>JOD</small></span>
                    <div className={styles.addWrap}>
                      <button
                        className={`${styles.addBtn} ${isAdded ? styles.addedFlash : ''}`}
                        onClick={() => handleAdd(product)}
                        disabled={!product.available}
                      >
                        {!product.available ? 'Sold out' : isAdded ? '✓ Added' : 'Add to Cart'}
                      </button>
                      <SparkBurst trigger={isAdded} />
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </AnimatePresence>
      </motion.div>

      {/* 3. Floating cart bar with the discount progress */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
            className={styles.cartBarContainer}
          >
            <div className={styles.discountProgressWrapper}>
              <div className={styles.progressText}>
                {totalPrice < DISCOUNT_THRESHOLD ? (
                  <>Add <span className={styles.bold}>{(DISCOUNT_THRESHOLD - totalPrice).toFixed(3)} JOD</span> more for {discountPct}% off 🎁</>
                ) : (
                  <span className={styles.successText}>🎉 {discountPct}% off unlocked, applied at checkout</span>
                )}
              </div>
              <CandleProgress progress={totalPrice / DISCOUNT_THRESHOLD} />
            </div>

            <div className={styles.cartBar}>
              <button type="button" className={styles.cartInfo} onClick={openCart}>
                <span className={styles.cartCount}>{totalItems} {totalItems === 1 ? 'item' : 'items'} · View cart</span>
                <span className={styles.cartTotal}>{totalPrice.toFixed(3)} JOD</span>
              </button>
              <Link href="/checkout" className={styles.cartBtn}>Checkout →</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
