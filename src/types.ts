export type Algo = 'md5' | 'sha1' | 'sha256' | 'sha384' | 'sha512' | 'crc32'

export interface FileEntry {
  id: string
  name: string
  size: number
  buffer: ArrayBuffer | null
  hashes: Partial<Record<Algo, string>>
}

export const ALL_ALGOS: Algo[] = ['md5', 'sha1', 'sha256', 'sha384', 'sha512', 'crc32']

export const ALGO_META: Record<Algo, { label: string; note?: string }> = {
  md5: { label: 'MD5', note: 'legacy' },
  sha1: { label: 'SHA-1', note: 'legacy' },
  sha256: { label: 'SHA-256' },
  sha384: { label: 'SHA-384' },
  sha512: { label: 'SHA-512' },
  crc32: { label: 'CRC-32' },
}
