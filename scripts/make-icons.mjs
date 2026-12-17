// Generates the PWA icons (public/icons/*.png) with no dependencies.
// A white leaf (two-circle "vesica" shape) on a brand-green gradient. Run: node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const CRC = new Int32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c
})
const crc32 = (buf) => {
  let c = -1
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function png(size, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

const mix = (a, b, t) => a + (b - a) * t
const TOP = [35, 137, 74] // #23894A
const BOT = [11, 61, 34] // #0B3D22

/** maskable: full-bleed background and a smaller leaf inside the safe zone. */
function draw(size, { maskable = false } = {}) {
  const buf = Buffer.alloc(size * size * 4)
  const SS = 4 // supersampling
  const radius = maskable ? 0 : 0.22 // corner radius as fraction
  const leafScale = maskable ? 0.62 : 0.78
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let bgA = 0
      let leafA = 0
      let vein = 0
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (px + (sx + 0.5) / SS) / size // 0..1
          const y = (py + (sy + 0.5) / SS) / size
          // rounded square
          const r = radius
          const cx = Math.min(Math.max(x, r), 1 - r)
          const cy = Math.min(Math.max(y, r), 1 - r)
          const inBg = r === 0 || (x - cx) ** 2 + (y - cy) ** 2 <= r * r
          if (!inBg) continue
          bgA++
          // leaf: rotate -45°, vesica of two circles
          const u = (x - 0.5) / leafScale
          const v = (y - 0.5) / leafScale
          const a = Math.SQRT1_2
          const lx = u * a - v * a
          const ly = u * a + v * a
          const R = 0.5
          const d = 0.28
          if ((lx - 0) ** 2 + (ly - d) ** 2 <= R * R && (lx - 0) ** 2 + (ly + d) ** 2 <= R * R && Math.abs(lx) < 0.42) {
            leafA++
            if (Math.abs(ly) < 0.018 && lx > -0.36 && lx < 0.3) vein++
          }
        }
      }
      const n = SS * SS
      const t = py / size
      const bg = [mix(TOP[0], BOT[0], t), mix(TOP[1], BOT[1], t), mix(TOP[2], BOT[2], t)]
      const lf = leafA / n
      const vn = vein / n
      const leafCol = [255, 255, 255].map((c, i) => mix(c, bg[i], vn * 0.85))
      const i = (py * size + px) * 4
      for (let k = 0; k < 3; k++) buf[i + k] = Math.round(mix(bg[k], leafCol[k], lf))
      buf[i + 3] = Math.round((bgA / n) * 255)
    }
  }
  return png(size, buf)
}

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/icon-192.png', draw(192))
writeFileSync('public/icons/icon-512.png', draw(512))
writeFileSync('public/icons/maskable-512.png', draw(512, { maskable: true }))
writeFileSync('public/icons/apple-touch-icon.png', draw(180, { maskable: true }))
console.log('icons written to public/icons/')
