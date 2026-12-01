'use client'

import { useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import {
  Banknote,
  Building2,
  Check,
  Copy,
  Download,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react'
import IntentLink from '@/components/common/IntentLink'
import TurnstileWidget from '@/components/common/TurnstileWidget'
import { useCart } from '@/context/CartContext'
import { downloadOrderInvoicePng } from '@/lib/invoiceGenerator'
import { makeOrderReference } from '@/lib/reference'
import { SITE_INFO } from '@/lib/siteInfo'
import {
  isValidEmail,
  isValidPhone,
  isValidPostalCode,
  normalizePhoneDigits,
} from '@/lib/validators'
import '@/styles/checkout.css'

const ProductQuickViewModal = dynamic(
  () => import('@/components/catalog/ProductQuickViewModal'),
  { ssr: false }
)

const PAYMENT_OPTIONS = [
  {
    id: 'cod',
    title: 'Cash on Delivery / Dispatch Desk',
    desc: 'Place order now and confirm dispatch terms with KPure Lahore.',
  },
  {
    id: 'bank_transfer',
    title: 'Direct Bank / Advance Transfer',
    desc: 'Receive verified KPure Lahore bank details directly on WhatsApp.',
  },
]

export default function CheckoutClient() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart, openDrawer } =
    useCart()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerCity, setCustomerCity] = useState('')
  const [customerPostal, setCustomerPostal] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [orderNotes, setOrderNotes] = useState('')

  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [transactionRef, setTransactionRef] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')

  const [confirmClear, setConfirmClear] = useState(false)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [completedOrder, setCompletedOrder] = useState(null)
  const [copiedRef, setCopiedRef] = useState(false)

  function validateForm() {
    if (!customerName.trim()) {
      setFormError('Please enter your Full Name.')
      return false
    }
    const cleanEmail = customerEmail.trim().toLowerCase()
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setFormError('Please enter a valid Email Address or leave it blank.')
      return false
    }
    const cleanPhone = normalizePhoneDigits(customerPhone)
    if (!isValidPhone(cleanPhone)) {
      setFormError(
        'Phone / WhatsApp Number must be strictly 11 digits (e.g. 03048205829).'
      )
      return false
    }
    if (!customerCity.trim()) {
      setFormError('Please enter your Delivery City.')
      return false
    }
    if (!isValidPostalCode(customerPostal.trim())) {
      setFormError('Please enter a valid Postal / ZIP Code (4–10 characters).')
      return false
    }
    if (!customerAddress.trim()) {
      setFormError('Please enter your Complete Delivery Address.')
      return false
    }
    setFormError('')
    return true
  }

  async function handleSubmitOrder(e) {
    e.preventDefault()
    if (items.length === 0) {
      setFormError('Your cart is empty.')
      return
    }
    if (!validateForm()) return

    setFormError('')
    setIsSubmitting(true)

    const orderNumber = makeOrderReference()
    const payload = {
      orderNumber,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: normalizePhoneDigits(customerPhone),
      customerCity: customerCity.trim(),
      customerPostalCode: customerPostal.trim(),
      customerAddress: customerAddress.trim(),
      orderNotes: orderNotes.trim(),
      paymentMethod,
      transactionRef: paymentMethod === 'bank_transfer' ? transactionRef.trim() : '',
      items: items.map((item) => ({
        id: item.id,
        sku: item.sku,
        quantity: item.quantity,
      })),
      companyWebsite: honeypot,
      turnstileToken,
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success) {
        setFormError(
          json?.error || 'Could not confirm your order. Please review your details and retry.'
        )
        setIsSubmitting(false)
        return
      }

      const confirmed = json.data
      const trustedItems = confirmed.items || items
      const totalAmount = Number(confirmed.totalAmount ?? subtotal) || 0

      setCompletedOrder({
        orderNumber: confirmed.orderNumber || orderNumber,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        customerCity: payload.customerCity,
        customerPostalCode: payload.customerPostalCode,
        customerAddress: payload.customerAddress,
        orderNotes: payload.orderNotes,
        paymentMethod: confirmed.paymentMethod || paymentMethod,
        transactionRef: confirmed.transactionRef || payload.transactionRef,
        items: trustedItems,
        subtotal: totalAmount,
        totalText:
          totalAmount > 0 ? `PKR ${totalAmount.toLocaleString('en-PK')}` : 'Custom Quote',
      })
      clearCart()
    } catch {
      setFormError('Network error while submitting your order. Please check your connection and retry.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function copyOrderNumber() {
    if (!completedOrder?.orderNumber) return
    try {
      await navigator.clipboard.writeText(completedOrder.orderNumber)
      setCopiedRef(true)
      setTimeout(() => setCopiedRef(false), 1800)
    } catch {
      // Ignore clipboard restrictions
    }
  }

  if (completedOrder) {
    const waLines = [
      'Assalam-o-Alaikum KPure Lahore Desk, please confirm my order:',
      '',
      `*Order Ref:* #${completedOrder.orderNumber}`,
      `*Name:* ${completedOrder.customerName}`,
      `*Phone:* ${completedOrder.customerPhone}`,
      `*City:* ${completedOrder.customerCity} (${completedOrder.customerPostalCode})`,
      `*Address:* ${completedOrder.customerAddress}`,
      `*Payment Option:* ${
        completedOrder.paymentMethod === 'bank_transfer'
          ? 'Direct Bank / Advance Transfer'
          : 'Cash on Delivery / Dispatch Desk'
      }`,
      completedOrder.transactionRef
        ? `*Transfer Ref:* ${completedOrder.transactionRef}`
        : null,
      '',
      '*Items:*',
      ...completedOrder.items.map(
        (item) =>
          `- ${item.quantity}x ${item.title} (${
            item.price > 0
              ? `PKR ${(item.price * item.quantity).toLocaleString('en-PK')}`
              : 'Quote'
          })`
      ),
      '',
      `*Order Total:* ${completedOrder.totalText}`,
      completedOrder.orderNotes ? `*Notes:* ${completedOrder.orderNotes}` : null,
    ]
      .filter(Boolean)
      .join('\n')

    const waHref = `${SITE_INFO.whatsappLink}?text=${encodeURIComponent(waLines)}`

    return (
      <div className="checkout-page">
        <header className="checkout-nav">
          <div className="checkout-nav-inner">
            <IntentLink href="/" className="checkout-brand">
              KPURE
              <span className="checkout-brand-tag">Lahore Hub</span>
            </IntentLink>
            <IntentLink href="/products" className="checkout-back-link">
              Continue Shopping &rarr;
            </IntentLink>
          </div>
        </header>

        <main className="checkout-container">
          <div className="checkout-success-card">
            <div className="checkout-success-icon" aria-hidden="true">
              <Check className="h-7 w-7" />
            </div>

            <h1 className="checkout-success-title">KPure Order Logged Successfully</h1>
            <p className="mt-1 mb-4 text-sm text-slate-600">
              Send your order slip on WhatsApp to finalize courier dispatch from 91-A Ferozpur Road, Lahore.
            </p>

            <div className="checkout-success-ref">
              <span>Order #{completedOrder.orderNumber}</span>
              <button
                type="button"
                className="checkout-copy-btn"
                onClick={copyOrderNumber}
              >
                {copiedRef ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="payment-instruction-box mb-6 text-left">
              <div className="payment-details-row">
                <span className="payment-details-label">Recipient</span>
                <span className="payment-details-value">
                  {completedOrder.customerName} ({completedOrder.customerPhone})
                </span>
              </div>
              <div className="payment-details-row">
                <span className="payment-details-label">Delivery Location</span>
                <span className="payment-details-value">
                  {completedOrder.customerAddress}, {completedOrder.customerCity}
                </span>
              </div>
              <div className="payment-details-row">
                <span className="payment-details-label">Payment Preference</span>
                <span className="payment-details-value">
                  {completedOrder.paymentMethod === 'bank_transfer'
                    ? 'Direct Bank / Advance Transfer'
                    : 'Cash on Delivery / Dispatch Confirmation'}
                </span>
              </div>
              {completedOrder.items.map((item) => (
                <div key={item.id} className="payment-details-row">
                  <span className="payment-details-label">
                    {item.quantity}x {item.title}
                  </span>
                  <span className="payment-details-value">
                    PKR {(item.price * item.quantity).toLocaleString('en-PK')}
                  </span>
                </div>
              ))}
              <div className="payment-details-row">
                <span className="payment-details-label">Nationwide Courier Shipping</span>
                <span className="payment-details-value" style={{ color: '#2c6b5e' }}>
                  Included Free
                </span>
              </div>
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--gray-200)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                }}
              >
                <span>Order Total:</span>
                <span style={{ color: 'var(--primary)' }}>{completedOrder.totalText}</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                maxWidth: '400px',
                margin: '0 auto',
              }}
            >
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="checkout-submit-btn"
                style={{ textDecoration: 'none' }}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Order on WhatsApp &rarr;</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  downloadOrderInvoicePng({
                    orderNumber: completedOrder.orderNumber,
                    customerName: completedOrder.customerName,
                    customerPhone: completedOrder.customerPhone,
                    customerCity: completedOrder.customerCity,
                    customerAddress: `${completedOrder.customerAddress} (${completedOrder.customerPostalCode})`,
                    items: completedOrder.items,
                    subtotal: completedOrder.subtotal,
                  })
                }
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0D2137] transition-colors hover:border-[#0D2137] hover:bg-[#f8fafb] cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Order Slip (PNG)</span>
              </button>

              <IntentLink
                href="/products"
                className="checkout-back-link"
                style={{ justifyContent: 'center', marginTop: '4px' }}
              >
                &larr; Return to KPure Products
              </IntentLink>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <header className="checkout-nav">
        <div className="checkout-nav-inner">
          <IntentLink href="/" className="checkout-brand">
            KPURE
            <span className="checkout-brand-tag">Lahore Hub</span>
          </IntentLink>
          <IntentLink href="/products" className="checkout-back-link">
            &larr; Continue Shopping
          </IntentLink>
        </div>
      </header>

      <main className="checkout-container">
        <div className="checkout-header-bar">
          <h1 className="checkout-title">Guest Checkout</h1>
          <p className="checkout-subtitle">
            No account or password needed — enter your delivery address and confirm dispatch with KPure Lahore.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="checkout-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--primary)', margin: '0 0 8px' }}>
              Your cart is currently empty
            </h2>
            <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 0 20px' }}>
              Select one of our KPure 100 GPD 7-stage RO plants before proceeding to checkout.
            </p>
            <IntentLink
              href="/products"
              className="checkout-submit-btn"
              style={{
                display: 'inline-flex',
                width: 'auto',
                padding: '0 28px',
                textDecoration: 'none',
              }}
            >
              Browse KPure RO Plants &rarr;
            </IntentLink>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={handleSubmitOrder}>
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              aria-hidden="true"
            />

            {/* Left Column: Step 1 Delivery & Step 2 Payment Preference */}
            <div className="checkout-main-col">
              <div className="checkout-card">
                <h2 className="checkout-section-title">
                  <span className="checkout-step-number">1</span>
                  Delivery Details
                </h2>

                <div className="checkout-form-grid">
                  <div>
                    <label htmlFor="co-name" className="checkout-field-label">
                      Full Name *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      className="checkout-input"
                      placeholder="e.g. Muhammad Usman"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value)
                        if (formError) setFormError('')
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="co-phone" className="checkout-field-label">
                      Phone / WhatsApp Number (11 Digits) *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      pattern="\d{11}"
                      className="checkout-input tabular-nums"
                      placeholder="03048205829"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 11))
                        if (formError) setFormError('')
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="co-city" className="checkout-field-label">
                      Delivery City *
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      className="checkout-input"
                      placeholder="e.g. Lahore, Islamabad, Faisalabad"
                      value={customerCity}
                      onChange={(e) => {
                        setCustomerCity(e.target.value)
                        if (formError) setFormError('')
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="co-postal" className="checkout-field-label">
                      Postal / ZIP Code *
                    </label>
                    <input
                      id="co-postal"
                      type="text"
                      maxLength={10}
                      className="checkout-input tabular-nums"
                      placeholder="e.g. 54000"
                      value={customerPostal}
                      onChange={(e) => {
                        setCustomerPostal(e.target.value.slice(0, 10))
                        if (formError) setFormError('')
                      }}
                      required
                    />
                  </div>

                  <div className="checkout-field-full">
                    <label htmlFor="co-email" className="checkout-field-label">
                      Email Address (Optional, for copy)
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      className="checkout-input"
                      placeholder="you@example.com"
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value)
                        if (formError) setFormError('')
                      }}
                    />
                  </div>

                  <div className="checkout-field-full">
                    <label htmlFor="co-address" className="checkout-field-label">
                      Complete Delivery Address *
                    </label>
                    <textarea
                      id="co-address"
                      rows={2}
                      className="checkout-textarea"
                      placeholder="House / Plaza number, street, block, sector, or nearest landmark"
                      value={customerAddress}
                      onChange={(e) => {
                        setCustomerAddress(e.target.value)
                        if (formError) setFormError('')
                      }}
                      required
                    />
                  </div>

                  <div className="checkout-field-full">
                    <label htmlFor="co-notes" className="checkout-field-label">
                      Order / Installation Notes (Optional)
                    </label>
                    <input
                      id="co-notes"
                      type="text"
                      className="checkout-input"
                      placeholder="Preferred call timing, water source (boring/municipal), or fitting request"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="checkout-card">
                <h2 className="checkout-section-title">
                  <span className="checkout-step-number">2</span>
                  Payment &amp; Dispatch Preference
                </h2>
                <p className="checkout-step-subtitle">
                  Choose how you want to coordinate advance or doorstep balance with our Lahore dispatch desk.
                </p>

                <div className="payment-mode-grid">
                  {PAYMENT_OPTIONS.map((option) => {
                    const active = paymentMethod === option.id
                    const Icon = option.id === 'cod' ? Banknote : Building2
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`payment-mode-card ${active ? 'active' : ''}`}
                        onClick={() => setPaymentMethod(option.id)}
                      >
                        <span className="payment-mode-icon">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="payment-mode-copy">
                          <span className="payment-mode-title">{option.title}</span>
                          <span className="payment-mode-desc">{option.desc}</span>
                        </span>
                        <span className="payment-mode-radio" aria-hidden="true" />
                      </button>
                    )
                  })}
                </div>

                {paymentMethod === 'cod' ? (
                  <div className="payment-instruction-box">
                    <div className="payment-cod-notice">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-[#2c6b5e]" aria-hidden="true" />
                      <div>
                        <div className="text-[13.5px] font-bold text-[#0D2137]">
                          Dispatch Confirmation &amp; Balance on Delivery
                        </div>
                        <p className="mt-1 mb-0 text-[12.5px] leading-relaxed text-slate-600">
                          Total payable:{' '}
                          <strong>PKR {subtotal.toLocaleString('en-PK')}</strong> with free foam-packed nationwide delivery. Standard courier dispatch uses PKR 20,000 booking advance and balance cash on delivery (or full COD inside Lahore) confirmed first on {SITE_INFO.whatsappDisplay}.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="payment-instruction-box">
                    <div className="text-[13px] font-bold text-[#0D2137]">
                      Direct Bank Transfer Coordination
                    </div>
                    <ol className="payment-steps-list">
                      <li>Submit your order below to lock your <strong>#ORD-KP-...</strong> reference.</li>
                      <li>Message WhatsApp <strong>{SITE_INFO.whatsappDisplay}</strong> to receive KPure Lahore&apos;s verified IBFT / account title before sending funds.</li>
                      <li>Already have a transfer reference? Enter it below (optional).</li>
                    </ol>
                    <div className="mt-3">
                      <label htmlFor="co-txref" className="checkout-field-label">
                        Transfer Reference / Tid (Optional)
                      </label>
                      <input
                        id="co-txref"
                        type="text"
                        className="checkout-input"
                        placeholder="Optional reference if pre-coordinated with Lahore desk"
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <TurnstileWidget onVerify={setTurnstileToken} />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                >
                  {formError}
                </div>
              )}
            </div>

            {/* Right Sticky Sidebar: Cart Summary */}
            <aside className="checkout-sidebar">
              <div className="checkout-cart-card">
                <div className="checkout-cart-header">
                  <h2 className="checkout-cart-title">Order Items ({itemCount})</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="checkout-edit-cart-link"
                      onClick={openDrawer}
                    >
                      Edit
                    </button>
                    {!confirmClear ? (
                      <button
                        type="button"
                        className="checkout-clear-btn"
                        onClick={() => setConfirmClear(true)}
                      >
                        Clear
                      </button>
                    ) : (
                      <span className="checkout-clear-confirm">
                        <button
                          type="button"
                          className="checkout-confirm-yes"
                          onClick={() => {
                            clearCart()
                            setConfirmClear(false)
                          }}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          className="checkout-confirm-no"
                          onClick={() => setConfirmClear(false)}
                        >
                          No
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                <div className="checkout-items-list">
                  {items.map((item) => (
                    <div key={item.id} className="checkout-item">
                      <button
                        type="button"
                        className="checkout-item-thumb"
                        onClick={() => setQuickViewProduct(item)}
                        title="View product details"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            width={160}
                            height={160}
                            sizes="64px"
                          />
                        ) : (
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>
                            KP
                          </span>
                        )}
                      </button>

                      <div className="checkout-item-details">
                        <button
                          type="button"
                          className="checkout-item-title-btn"
                          onClick={() => setQuickViewProduct(item)}
                          title="View full specifications"
                        >
                          {item.title}
                        </button>

                        <div className="checkout-item-price">
                          {item.price > 0
                            ? `PKR ${(item.price * item.quantity).toLocaleString('en-PK')}`
                            : 'Custom Quote'}
                        </div>

                        <div className="checkout-item-controls">
                          <div className="checkout-qty-group">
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
                            className="checkout-item-remove-btn"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.title}`}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-total-box">
                  <div className="checkout-total-row">
                    <span>Products Subtotal</span>
                    <span style={{ fontWeight: 600, color: '#0D2137' }}>
                      {subtotal > 0 ? `PKR ${subtotal.toLocaleString('en-PK')}` : 'Custom Quote'}
                    </span>
                  </div>

                  <div className="checkout-total-row">
                    <span>Nationwide Courier Shipping</span>
                    <span style={{ color: '#2c6b5e', fontWeight: 700 }}>
                      Free Included
                    </span>
                  </div>

                  <div className="checkout-total-row payable-row">
                    <span>Order Total</span>
                    <span className="checkout-payable-amount">
                      {subtotal > 0 ? `PKR ${subtotal.toLocaleString('en-PK')}` : 'Custom Quote'}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: '16px' }}>
                  <button
                    type="submit"
                    className="checkout-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span>Confirming Order...</span>
                    ) : (
                      <>
                        <span>Confirm KPure Order</span>
                        <span aria-hidden="true">&rarr;</span>
                      </>
                    )}
                  </button>

                  <p className="checkout-guarantee-note">
                    1-Year Booster Pump Warranty &bull; Lahore Desk Dispatch
                  </p>
                </div>
              </div>
            </aside>
          </form>
        )}
      </main>

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  )
}
