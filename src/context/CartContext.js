'use client'

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useSyncExternalStore,
} from 'react'

const STORAGE_KEY = 'kpure_cart_v1'
const EMPTY_JSON = '[]'

const listeners = new Set()

function emitCartChange() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribeCart(callback) {
  listeners.add(callback)
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) callback()
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage)
  }
  return () => {
    listeners.delete(callback)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage)
    }
  }
}

function getCartSnapshot() {
  if (typeof window === 'undefined') return EMPTY_JSON
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY_JSON
  } catch {
    return EMPTY_JSON
  }
}

function getServerCartSnapshot() {
  return EMPTY_JSON
}

function writeCartToStorage(nextItems) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems))
    emitCartChange()
  } catch {
    // Ignore storage quota errors
  }
}

function readCartArray() {
  try {
    const parsed = JSON.parse(getCartSnapshot())
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const rawCartJson = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  )

  const items = useMemo(() => {
    try {
      const parsed = JSON.parse(rawCartJson)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }, [rawCartJson])

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const addItem = useCallback((product, qty = 1) => {
    if (!product || !product.id) return
    const safeQty = Math.max(1, Number(qty) || 1)
    const unitPrice = Number(product.price_sale || product.price_regular || 0)

    const prev = readCartArray()
    const existingIdx = prev.findIndex((item) => item.id === product.id)
    const next =
      existingIdx > -1
        ? prev.map((item, idx) =>
            idx === existingIdx ? { ...item, quantity: item.quantity + safeQty } : item
          )
        : [
            ...prev,
            {
              id: product.id,
              slug: product.slug,
              title: product.title,
              sku: product.sku || `KP-${product.id}`,
              price: unitPrice,
              image: product.featured_image_url || product.images?.[0]?.original_url || '',
              canonical_path: product.canonical_path || '/products',
              quantity: safeQty,
            },
          ]

    writeCartToStorage(next)
  }, [])

  const updateQuantity = useCallback((productId, nextQty) => {
    const qty = Number(nextQty) || 0
    const prev = readCartArray()
    if (qty <= 0) {
      writeCartToStorage(prev.filter((item) => item.id !== productId))
      return
    }
    writeCartToStorage(
      prev.map((item) => (item.id === productId ? { ...item, quantity: qty } : item))
    )
  }, [])

  const removeItem = useCallback((productId) => {
    writeCartToStorage(readCartArray().filter((item) => item.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    writeCartToStorage([])
  }, [])

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    [items]
  )

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      ),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      isDrawerOpen: false,
      openDrawer: () => {},
      closeDrawer: () => {},
      addItem: () => {},
      updateQuantity: () => {},
      removeItem: () => {},
      clearCart: () => {},
    }
  }
  return ctx
}
