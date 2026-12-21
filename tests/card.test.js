import assert from 'node:assert/strict'
import test from 'node:test'
import { clean, readCard, linkFor, lengthOf } from '../js/card.js'
import { layout } from '../js/garden.js'
import { seeded, smooth } from '../js/math.js'

test('parameter lama dan isian kosong tetap terbaca', () => {
  assert.deepEqual(readCard('?name=Penerima&message=Halo&sender=Pengirim'), { to: 'Penerima', from: 'Pengirim', msg: 'Halo' })
  assert.deepEqual(readCard('?to=%20&name=Tamu&msg='), { to: 'Tamu', from: '', msg: '' })
  assert.deepEqual(readCard('?name=%FF&msg=%00%20'), { to: '', from: '', msg: '' })
})

test('batas berlaku pada grafem lengkap, termasuk emoji gabungan', () => {
  const family = '👩‍👧‍👦'
  assert.equal(clean(family.repeat(60), 'to'), family.repeat(40))
  assert.equal(lengthOf(clean('e\u0301'.repeat(190), 'msg')), 180)
  assert.equal(clean('Contoh\n\u202ea', 'from'), 'Contoh a')
  assert.equal(clean(' Terima\r\nkasih! ', 'msg'), 'Terima\nkasih!')
})

test('tautan aman untuk subfolder dan karakter yang berarti khusus dalam URL', () => {
  const input = { to: 'Tamu Ō & 李', from: 'A+B', msg: '<script>\nKamu #1? 100%!' }
  const url = new URL(linkFor(input, 'https://example.test/night-bloom/index.html?old=yes#bloom'))
  assert.equal(url.pathname, '/night-bloom/')
  assert.equal(url.hash, '')
  assert.equal(url.searchParams.has('old'), false)
  assert.deepEqual(readCard(url.search), input)
})

test('perkembangan dan tata letak stabil', () => {
  assert.equal(smooth(2, 4, 1), 0)
  assert.equal(smooth(2, 4, 3), .5)
  assert.equal(smooth(2, 4, 5), 1)
  assert.equal(seeded(1)(), seeded(1)())
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const { x, y, scale, bottom } = layout(width, height)
    assert.ok(x + 490 * scale < width && x - 490 * scale > 0)
    assert.ok(y - 480 * scale > 0 && y + bottom * scale > height)
  }
})
