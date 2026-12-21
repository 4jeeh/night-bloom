export const limits = { to: 40, from: 40, msg: 180 }
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('id', { granularity: 'grapheme' })
  : null

function* characters(text) {
  if (!segmenter) yield* text
  else for (const item of segmenter.segment(text)) yield item.segment
}

export function lengthOf(text) {
  let n = 0
  for (const char of characters(text)) {
    if (char) n++
  }
  return n
}

export function clean(value, key) {
  if (typeof value !== 'string') return ''
  const plain = value.slice(0, 4096).normalize('NFC').replace(/\r\n?/g, '\n')
    .replace(/[\p{Cc}\u2028\u2029]/gu, c => c === '\n' && key === 'msg' ? '\n' : ' ')
    .replace(/[\u202a-\u202e\u2066-\u2069\ufffd]/gu, '')
    .replace(/[^\S\n]+/gu, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  let safe = '', count = 0
  for (const char of characters(plain)) {
    if (count === limits[key] || safe.length + char.length > 1024) break
    safe += char
    count++
  }
  return safe.trim()
}

export function readCard(query) {
  const params = new URLSearchParams(query)
  const field = (key, alias) => clean(params.get(key), key) || clean(params.get(alias), key)
  return { to: field('to', 'name'), from: field('from', 'sender'), msg: field('msg', 'message') }
}

export function linkFor(card, base) {
  const url = new URL('./', base)
  for (const key of Object.keys(limits)) {
    const value = clean(card[key], key)
    if (value) url.searchParams.set(key, value)
  }
  return url.href
}
