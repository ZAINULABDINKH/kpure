'use client'

import { useCart } from '../../context/CartContext'

export default function AddToCartButton({
  product,
  label = 'Add to Cart',
  className = 'catalog-btn-view',
  style = undefined,
}) {
  const { addItem } = useCart()

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => addItem(product, 1)}
      aria-label={`Add ${product?.title || 'product'} to cart`}
    >
      {label}
    </button>
  )
}
