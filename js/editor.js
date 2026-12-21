import { limits, clean, lengthOf, linkFor } from './card.js'

export function connectEditor({ preview, suspend }) {
  const dialog = document.querySelector('#editor')
  const form = document.querySelector('#card')
  const status = form.querySelector('output')
  const manual = form.querySelector('#manual')
  const share = form.querySelector('#share')
  const count = form.querySelector('#count')
  const fields = Object.keys(limits)

  function resetFeedback() {
    status.value = ''
    manual.hidden = true
    count.textContent = lengthOf(form.elements.msg.value) + ' / ' + limits.msg
  }

  function draft() {
    return Object.fromEntries(fields.map(key => [key, clean(form.elements[key].value, key)]))
  }

  function validate() {
    const card = draft()
    for (const key of fields) {
      const input = form.elements[key]
      if (lengthOf(input.value) > limits[key] || input.value.length > 1024) {
        input.focus()
        status.value = 'Persingkat isian ini hingga ' + limits[key] + ' karakter.'
        return null
      }
    }
    return card
  }

  function fallback(url) {
    manual.hidden = false
    manual.value = url
    status.value = 'Salin tautan ini secara manual.'
    manual.focus()
    manual.select()
  }

  form.addEventListener('input', resetFeedback)
  form.addEventListener('submit', event => {
    event.preventDefault()
    const card = validate()
    if (card) {
      dialog.close()
      preview(card)
    }
  })
  form.querySelector('#close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => suspend(false))
  form.querySelector('#copy').addEventListener('click', async () => {
    const card = validate()
    if (!card) return
    const url = linkFor(card, location.href)
    try {
      await navigator.clipboard.writeText(url)
      status.value = 'Tautan sudah disalin.'
      manual.hidden = true
    } catch {
      fallback(url)
    }
  })

  share.hidden = !navigator.share
  share.addEventListener('click', async () => {
    const card = validate()
    if (!card) return
    const url = linkFor(card, location.href)
    try {
      await navigator.share({ title: 'Night Bloom', url })
    } catch (error) {
      if (error.name !== 'AbortError') fallback(url)
    }
  })

  return () => {
    resetFeedback()
    suspend(true)
    dialog.showModal()
  }
}
