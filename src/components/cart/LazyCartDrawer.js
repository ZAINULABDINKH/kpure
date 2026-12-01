'use client'

import dynamic from 'next/dynamic'
import { useCart } from '../../context/CartContext'

const CartDrawer = dynamic(() => import('./CartDrawer'), { ssr: false })

export default function LazyCartDrawer() {
  const { isDrawerOpen, itemCount } = useCart()
  if (!isDrawerOpen && itemCount === 0) return null
  return <CartDrawer />
}
