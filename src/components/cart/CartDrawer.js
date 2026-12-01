'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import IntentLink from '../common/IntentLink'
import { useCart } from '../../context/CartContext'

const ProductQuickViewModal = dynamic(() => import('../catalog/ProductQuickViewModal'), {
  ssr: false,
})

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isDrawerOpen && !quickViewProduct) {
        closeDrawer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDrawerOpen, closeDrawer, quickViewProduct])

  if (!isDrawerOpen) return null

  return (
    <>
      <div
        className="cart-drawer-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart Drawer"
      >
        <div className="cart-drawer-backdrop" onClick={closeDrawer} />

        <aside className="cart-drawer-panel">
          <div className="cart-drawer-header">
            <div>
              <h2 className="cart-drawer-title">Your Order Cart ({itemCount})</h2>
              <p className="cart-drawer-subtitle">
                Free courier shipping nationwide from Lahore branch
              </p>
            </div>
            <button
              type="button"
              className="cart-drawer-close"
              onClick={closeDrawer}
              aria-label="Close cart drawer"
            >
              &times;
            </button>
          </div>

          {items.length === 0 ? (
            <div className="cart-drawer-empty">
              <h3 className="cart-empty-heading">Your cart is empty</h3>
              <p className="cart-empty-text">
                Select a KPure 100 GPD 7-stage RO system to inspect specs and complete your guest order.
              </p>
              <IntentLink
                href="/products"
                className="catalog-btn-view"
                onClick={closeDrawer}
                style={{
                  padding: '0 24px',
                  minHeight: '44px',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Explore KPure Systems
              </IntentLink>
            </div>
          ) : (
            <div className="cart-drawer-scroll">
              <div className="cart-toolbar-row">
                <span className="cart-toolbar-count">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
                </span>

                {showClearConfirm ? (
                  <div className="cart-clear-confirm-group">
                    <span className="cart-confirm-text">Clear all?</span>
                    <button
                      type="button"
                      className="cart-confirm-yes-btn"
                      onClick={() => {
                        clearCart()
                        setShowClearConfirm(false)
                      }}
                      aria-label="Confirm clear cart"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      className="cart-confirm-no-btn"
                      onClick={() => setShowClearConfirm(false)}
                      aria-label="Cancel clear cart"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="cart-clear-btn"
                    onClick={() => setShowClearConfirm(true)}
                    aria-label="Clear all items from cart"
                  >
                    Clear Cart
                  </button>
                )}
              </div>

              <div className="cart-items-list">
                {items.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <button
                      type="button"
                      className="cart-item-thumb-btn"
                      onClick={() => setQuickViewProduct(item)}
                      title="Click to inspect details"
                      aria-label={`View details for ${item.title}`}
                    >
                      <div className="cart-item-thumb">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            width={160}
                            height={160}
                            sizes="64px"
                          />
                        ) : (
                          <span>KP</span>
                        )}
                      </div>
                    </button>

                    <div className="cart-item-info">
                      <button
                        type="button"
                        className="cart-item-name-btn"
                        onClick={() => setQuickViewProduct(item)}
                        title="Click to view specifications"
                      >
                        {item.title}
                      </button>

                      <div className="cart-item-price">
                        {item.price > 0
                          ? `PKR ${(item.price * item.quantity).toLocaleString('en-PK')}`
                          : 'Custom Quote'}
                      </div>

                      <div className="cart-item-controls">
                        <div className="cart-qty-box">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-item-remove"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.title} from cart`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-drawer-footer">
                <div className="cart-subtotal-bar">
                  <span>Order Subtotal</span>
                  <strong>
                    {subtotal > 0 ? `PKR ${subtotal.toLocaleString('en-PK')}` : 'Custom Quote'}
                  </strong>
                </div>

                <IntentLink
                  href="/checkout"
                  className="cart-checkout-btn"
                  onClick={closeDrawer}
                >
                  Proceed to Guest Checkout &rarr;
                </IntentLink>

                <p className="cart-footer-note">
                  Downloadable Order Slip &amp; direct WhatsApp confirmation included at checkout.
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  )
}
