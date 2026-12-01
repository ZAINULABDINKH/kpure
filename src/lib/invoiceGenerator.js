import { SITE_INFO } from './siteInfo'

/**
 * Client-side HTML5 Canvas Generator producing an 800x1200 Order Slip PNG
 * for KPure Pakistan WhatsApp confirmation & customer records.
 */

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || '').split(' ')
  let line = ''
  let currentY = y
  let lineCount = 0

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' '
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && i > 0) {
      lineCount++
      if (lineCount >= maxLines) {
        ctx.fillText(line.trim() + '…', x, currentY)
        return currentY + lineHeight
      }
      ctx.fillText(line.trim(), x, currentY)
      line = words[i] + ' '
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY)
    currentY += lineHeight
  }
  return currentY
}

export function generateOrderInvoiceDataUrl({
  orderNumber,
  customerName,
  customerPhone,
  customerCity,
  customerAddress,
  items = [],
  subtotal = 0,
}) {
  if (typeof document === 'undefined') return null

  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 1200
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // 1. Clean White Background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 800, 1200)

  // 2. Top Primary Brand Header (#0D2137) + Secondary Mint Accent Stripe (#8FBCB0)
  ctx.fillStyle = '#0D2137'
  ctx.fillRect(0, 0, 800, 166)
  ctx.fillStyle = '#8FBCB0'
  ctx.fillRect(0, 166, 800, 8)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 38px sans-serif'
  ctx.fillText('KPURE PAKISTAN', 48, 72)

  ctx.font = '500 15px sans-serif'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
  ctx.fillText('7-Stage Reverse Osmosis Water Systems — Made in Vietnam', 48, 104)
  ctx.fillText(
    `Lahore Branch Desk: ${SITE_INFO.whatsappDisplay} | 91-A Ferozpur Road, Lahore`,
    48,
    130
  )

  ctx.textAlign = 'right'
  ctx.fillStyle = '#8FBCB0'
  ctx.font = 'bold 20px sans-serif'
  ctx.fillText(`ORDER #${orderNumber}`, 752, 70)

  const dateStr = new Date().toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  ctx.font = '500 14px sans-serif'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
  ctx.fillText(`Date: ${dateStr}`, 752, 98)
  ctx.textAlign = 'left'

  // 3. Customer & Delivery Details Box
  ctx.fillStyle = '#f6faf9'
  ctx.fillRect(48, 204, 704, 155)
  ctx.strokeStyle = '#cfe2dc'
  ctx.lineWidth = 1.5
  ctx.strokeRect(48, 204, 704, 155)

  ctx.fillStyle = '#0D2137'
  ctx.font = 'bold 15px sans-serif'
  ctx.fillText('CUSTOMER & DELIVERY DETAILS', 68, 236)

  ctx.font = '600 15px sans-serif'
  ctx.fillStyle = '#1f2937'
  ctx.fillText(`Name: ${customerName || 'Valued Customer'}`, 68, 268)
  ctx.fillText(`Phone: ${customerPhone || 'N/A'}`, 430, 268)
  ctx.fillText(`City: ${customerCity || 'Pakistan'}`, 68, 298)

  ctx.font = '500 14px sans-serif'
  ctx.fillStyle = '#475569'
  wrapCanvasText(
    ctx,
    `Address: ${customerAddress || 'Confirmed via WhatsApp'}`,
    68,
    328,
    660,
    20,
    2
  )

  // 4. Itemized Table Header
  let y = 392
  ctx.fillStyle = '#0D2137'
  ctx.fillRect(48, y, 704, 44)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 14px sans-serif'
  ctx.fillText('ITEM DESCRIPTION', 66, y + 27)
  ctx.textAlign = 'center'
  ctx.fillText('QTY', 500, y + 27)
  ctx.textAlign = 'right'
  ctx.fillText('UNIT PRICE', 625, y + 27)
  ctx.fillText('TOTAL', 736, y + 27)
  ctx.textAlign = 'left'
  y += 44

  // 5. Item Rows
  const displayItems = items.slice(0, 9)
  for (let i = 0; i < displayItems.length; i++) {
    const item = displayItems[i]
    const rowHeight = 58
    if (i % 2 === 1) {
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(48, y, 704, rowHeight)
    }

    ctx.strokeStyle = '#e2e8f0'
    ctx.beginPath()
    ctx.moveTo(48, y + rowHeight)
    ctx.lineTo(752, y + rowHeight)
    ctx.stroke()

    ctx.fillStyle = '#0D2137'
    ctx.font = '600 14px sans-serif'
    wrapCanvasText(ctx, item.title, 66, y + 24, 395, 18, 2)

    ctx.textAlign = 'center'
    ctx.font = 'bold 14px sans-serif'
    ctx.fillText(String(item.quantity), 500, y + 32)

    const unitP = Number(item.price) || 0
    const lineTotal = unitP * (Number(item.quantity) || 1)

    ctx.textAlign = 'right'
    ctx.font = '500 14px sans-serif'
    ctx.fillText(unitP > 0 ? `PKR ${unitP.toLocaleString('en-PK')}` : 'Quote', 625, y + 32)

    ctx.font = 'bold 14px sans-serif'
    ctx.fillText(lineTotal > 0 ? `PKR ${lineTotal.toLocaleString('en-PK')}` : 'Quote', 736, y + 32)
    ctx.textAlign = 'left'

    y += rowHeight
  }

  // 6. Total Box
  y += 24
  ctx.fillStyle = '#0D2137'
  ctx.fillRect(420, y, 332, 64)

  ctx.fillStyle = '#8FBCB0'
  ctx.font = 'bold 15px sans-serif'
  ctx.fillText('ORDER TOTAL:', 440, y + 38)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 20px sans-serif'
  ctx.fillText(
    subtotal > 0 ? `PKR ${subtotal.toLocaleString('en-PK')}` : 'Custom Quote',
    734,
    y + 39
  )
  ctx.textAlign = 'left'

  // 7. Footer Branch & Delivery Notes
  const footerY = 1070
  ctx.strokeStyle = '#e2e8f0'
  ctx.beginPath()
  ctx.moveTo(48, footerY)
  ctx.lineTo(752, footerY)
  ctx.stroke()

  ctx.fillStyle = '#0D2137'
  ctx.font = 'bold 14px sans-serif'
  ctx.fillText('KPure Pakistan — Genuine 7-Stage RO Plants with 1-Year Pump Warranty', 48, footerY + 32)

  ctx.fillStyle = '#475569'
  ctx.font = '500 12.5px sans-serif'
  ctx.fillText(
    'Lahore Branch: 91-A Ferozpur Road, Lahore · WhatsApp: 0304-8205829 · Landline: 042-37502222',
    48,
    footerY + 56
  )
  ctx.fillText('Hours: Saturday to Thursday, 9:00 AM – 7:00 PM · Free Delivery Nationwide', 48, footerY + 78)

  return canvas.toDataURL('image/png')
}

export function downloadOrderInvoicePng(orderData) {
  const dataUrl = generateOrderInvoiceDataUrl(orderData)
  if (!dataUrl) return false

  const link = document.createElement('a')
  link.download = `KPure-Order-${orderData.orderNumber || 'Slip'}.png`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return true
}
