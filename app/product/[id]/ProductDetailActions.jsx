'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import gridStyles from '@/components/ProductsGrid.module.css'
import SparkBurst from '@/components/SparkBurst'
import styles from './product.module.css'

export default function ProductDetailActions({ product }) {
  const { addToCart, totalItems, openCart } = useCart()
  const scents = Array.isArray(product.scents) ? product.scents : []
  const isMulti = product.scentsCount > 1
  const onlyOne = scents.length === 1

  const [selectedScents, setSelectedScents] = useState(onlyOne ? [scents[0]] : [])
  const [singleScent, setSingleScent] = useState(onlyOne ? scents[0] : '')
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  const toggleScent = (scent) => {
    setError('')
    if (!isMulti) return setSingleScent(scent)
    if (selectedScents.includes(scent)) {
      setSelectedScents((prev) => prev.filter((s) => s !== scent))
    } else if (selectedScents.length >= product.scentsCount) {
      setError(`You can choose up to ${product.scentsCount} scents`)
    } else {
      setSelectedScents((prev) => [...prev, scent])
    }
  }

  const handleAdd = () => {
    if (scents.length === 0) {
      addToCart(product)
    } else if (isMulti) {
      if (selectedScents.length === 0) return setError('Please choose at least one scent')
      addToCart({ ...product, selectedScent: selectedScents.join(' / ') })
    } else {
      if (!singleScent) return setError('Please choose a scent first')
      addToCart({ ...product, selectedScent: singleScent })
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  return (
    <div className={styles.actions}>
      {product.inStock && scents.length > 0 && (
        <div className={gridStyles.scentSection}>
          <p className={`${gridStyles.scentLabel} ${error ? gridStyles.scentLabelError : ''}`} role={error ? 'alert' : undefined}>
            {error
              ? `⚠️ ${error}`
              : onlyOne
              ? '🌸 Scent'
              : isMulti
              ? `🌸 Pick up to ${product.scentsCount} scents · ${selectedScents.length} chosen`
              : '🌸 Choose a scent'}
          </p>
          <div className={gridStyles.scentGrid}>
            {scents.map((s) => {
              const active = isMulti ? selectedScents.includes(s) : singleScent === s
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  className={`${gridStyles.scentBtn} ${styles.scentBtnLarge} ${active ? gridStyles.scentActive : ''}`}
                  onClick={() => toggleScent(s)}
                >
                  {s}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className={styles.addRow}>
        <button
          className={`${gridStyles.addBtn} ${styles.addBtnLarge} ${added ? gridStyles.addedFlash : ''}`}
          onClick={handleAdd}
          disabled={!product.inStock}
        >
          {!product.inStock ? 'Out of Stock' : added ? '✓ Added to Cart' : 'Add to Cart'}
        </button>
        <SparkBurst trigger={added} />
      </div>

      {totalItems > 0 && (
        <button type="button" className={styles.viewCart} onClick={openCart}>
          🛒 View cart ({totalItems}) and checkout →
        </button>
      )}
    </div>
  )
}
