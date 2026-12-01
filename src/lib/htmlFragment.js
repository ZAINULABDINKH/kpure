const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
])

const BLOCK_CLOSES_P = new Set([
  'address', 'article', 'aside', 'blockquote', 'details', 'div', 'dl', 'fieldset', 'figcaption',
  'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr',
  'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul',
])

export function balanceHtmlFragment(html) {
  if (!html || typeof html !== 'string') return ''
  const stack = []
  const out = []
  const tagRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>/g
  let lastIdx = 0
  let match

  while ((match = tagRe.exec(html)) !== null) {
    if (match.index > lastIdx) out.push(html.slice(lastIdx, match.index))
    lastIdx = tagRe.lastIndex
    const fullTag = match[0]
    if (fullTag.startsWith('<!--')) {
      out.push(fullTag)
      continue
    }
    const isClosing = match[1] === '/'
    const tagName = match[2].toLowerCase()
    const attrs = match[3] || ''
    const isSelfClosing = VOID_TAGS.has(tagName) || /\/\s*$/.test(attrs)

    if (!isClosing) {
      if (tagName === 'li' && stack[stack.length - 1] === 'li') {
        stack.pop()
        out.push('</li>')
      }
      if (BLOCK_CLOSES_P.has(tagName) && stack[stack.length - 1] === 'p') {
        stack.pop()
        out.push('</p>')
      }
      out.push(fullTag)
      if (!isSelfClosing) stack.push(tagName)
      continue
    }

    const matchIdx = stack.lastIndexOf(tagName)
    if (matchIdx === -1) continue
    while (stack.length > matchIdx) {
      const openTag = stack.pop()
      out.push(openTag === tagName ? fullTag : `</${openTag}>`)
    }
  }

  if (lastIdx < html.length) out.push(html.slice(lastIdx))
  while (stack.length > 0) out.push(`</${stack.pop()}>`)
  return out.join('')
}

const ALLOWED_INLINE_STYLE_PROPS = new Set(['color', 'font-family', 'text-align'])

function sanitizeInlineStyle(styleValue) {
  const safeRules = []
  for (const decl of String(styleValue || '').split(';')) {
    const idx = decl.indexOf(':')
    if (idx <= 0) continue
    const prop = decl.slice(0, idx).trim().toLowerCase()
    const val = decl.slice(idx + 1).trim()
    if (!ALLOWED_INLINE_STYLE_PROPS.has(prop) || !val) continue
    if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) continue
    safeRules.push(`${prop}: ${val}`)
  }
  return safeRules.join('; ')
}

export function sanitizeGuideHtml(html) {
  if (!html || typeof html !== 'string') return ''
  const clean = html
    .replace(/<(script|style|iframe|object|embed|form|input|button|textarea|select)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|meta|link|base)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1="#"')
    .replace(/\s+style\s*=\s*("([^"]*)"|'([^']*)')/gi, (_m, _q, dq, sq) => {
      const safe = sanitizeInlineStyle(dq ?? sq ?? '')
      return safe ? ` style="${safe}"` : ''
    })

  return balanceHtmlFragment(clean).trim()
}
