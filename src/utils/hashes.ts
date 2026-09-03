import type { Algo } from '@/types'

// ─────────────────────────────────────────────────────────────────
//  CRC-32
// ─────────────────────────────────────────────────────────────────
const CRC32_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[i] = c
  }
  return t
})()

export function crc32(buffer: ArrayBuffer): string {
  const b = new Uint8Array(buffer)
  let crc = 0xffffffff
  for (let i = 0; i < b.length; i++) crc = (crc >>> 8) ^ CRC32_TABLE[(crc ^ b[i]) & 0xff]!
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0')
}

// ─────────────────────────────────────────────────────────────────
//  MD5 (pure JS, RFC 1321)
// ─────────────────────────────────────────────────────────────────
function md5Bytes(buffer: ArrayBuffer): Uint8Array {
  const b = new Uint8Array(buffer)
  const len = b.length
  const words: number[] = []
  for (let i = 0; i < len; i++) words[i >> 2]! |= b[i]! << ((i % 4) * 8)
  words[len >> 2]! |= 0x80 << ((len % 4) * 8)
  words[(((len + 8) >> 6) << 4) + 14] = len * 8

  let a = 1732584193
  let bv = -271733879
  let c = -1732584194
  let d = 271733878

  const T = new Int32Array(64)
  for (let i = 0; i < 64; i++) T[i] = (Math.abs(Math.sin(i + 1)) * 4294967296) | 0

  const safe = (n: number): number => n | 0
  const rotl = (v: number, n: number): number => (v << n) | (v >>> (32 - n))
  const add = (...args: number[]): number => args.reduce((s, x) => safe(s + x), 0)
  const S: number[][] = [
    [7, 12, 17, 22],
    [5, 9, 14, 20],
    [4, 11, 16, 23],
    [6, 10, 15, 21],
  ]

  for (let i = 0; i < words.length; i += 16) {
    const [aa, bb, cc, dd] = [a, bv, c, d] as const
    for (let j = 0; j < 64; j++) {
      let f: number
      let g: number
      if (j < 16) {
        f = (bv & c) | (~bv & d)
        g = j
      } else if (j < 32) {
        f = (d & bv) | (~d & c)
        g = (5 * j + 1) % 16
      } else if (j < 48) {
        f = bv ^ c ^ d
        g = (3 * j + 5) % 16
      } else {
        f = c ^ (bv | ~d)
        g = (7 * j) % 16
      }
      const tmp = d
      d = c
      c = bv
      const sRow = S[j >> 4]!
      bv = add(bv, rotl(add(a, f, T[j]!, words[i + g] ?? 0), sRow[j % 4]!))
      a = tmp
    }
    a = add(a, aa)
    bv = add(bv, bb)
    c = add(c, cc)
    d = add(d, dd)
  }

  const out = new Uint8Array(16)
  ;[a, bv, c, d].forEach((v, i) => {
    out[i * 4] = v & 0xff
    out[i * 4 + 1] = (v >> 8) & 0xff
    out[i * 4 + 2] = (v >> 16) & 0xff
    out[i * 4 + 3] = (v >> 24) & 0xff
  })
  return out
}

export function hex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// ─────────────────────────────────────────────────────────────────
//  Unified hash computation
// ─────────────────────────────────────────────────────────────────
const SUBTLE_MAP: Record<string, string> = {
  sha1: 'SHA-1',
  sha256: 'SHA-256',
  sha384: 'SHA-384',
  sha512: 'SHA-512',
}

export async function computeHash(algo: Algo, buffer: ArrayBuffer): Promise<string> {
  if (algo === 'md5') return hex(md5Bytes(buffer))
  if (algo === 'crc32') return crc32(buffer)
  const digest = await crypto.subtle.digest(SUBTLE_MAP[algo]!, buffer)
  return hex(new Uint8Array(digest))
}

export function formatSize(n: number): string {
  if (n < 1024) return n + ' B'
  if (n < 1024 ** 2) return (n / 1024).toFixed(1) + ' KB'
  if (n < 1024 ** 3) return (n / 1024 ** 2).toFixed(2) + ' MB'
  return (n / 1024 ** 3).toFixed(2) + ' GB'
}
