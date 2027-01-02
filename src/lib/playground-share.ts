/**
 * Playground state codec: the shareable `#p=` fragment.
 *
 * The state { format, profile, tree, vocabulary } is JSON, deflated with
 * CompressionStream('deflate-raw') and base64url-encoded (prefix `z`);
 * when compression is unavailable the plain JSON is base64url-encoded
 * with prefix `u`. Pure, stateless, browser + Node.
 */

export interface PlaygroundState {
  format: 'yaml' | 'lml'
  profile: string
  tree: string
  vocabulary: string
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded =
    value.replace(/-/g, '+').replace(/_/g, '/') +
    '='.repeat((4 - (value.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

interface ByteTransform {
  readable: ReadableStream<Uint8Array>
  writable: WritableStream<BufferSource>
}

async function pipe(
  bytes: Uint8Array,
  stream: ByteTransform,
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  // Start the write; its rejection (e.g. malformed deflate input) is
  // surfaced through the reader, so it must never become unhandled.
  const input = new Uint8Array(bytes)
  const writing = writer.write(input).then(() => writer.close())
  writing.catch(() => {})
  const reader = stream.readable.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      total += value.length
    }
  } finally {
    reader.releaseLock()
    await writing.catch(() => {})
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return out
}

async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  return pipe(bytes, new CompressionStream('deflate-raw'))
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  return pipe(bytes, new DecompressionStream('deflate-raw'))
}

function isState(value: unknown): value is PlaygroundState {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) return false
  const v = value as Record<string, unknown>
  return (
    (v.format === 'yaml' || v.format === 'lml') &&
    typeof v.profile === 'string' &&
    typeof v.tree === 'string' &&
    typeof v.vocabulary === 'string'
  )
}

/** Encodes the state into a compact token for `#p=<token>`. */
export async function encodeShareToken(state: PlaygroundState): Promise<string> {
  const json = JSON.stringify({
    format: state.format,
    profile: state.profile,
    tree: state.tree,
    vocabulary: state.vocabulary,
  })
  const bytes = encoder.encode(json)
  try {
    if (typeof CompressionStream !== 'undefined') {
      const compressed = await deflate(bytes)
      if (decoder.decode(await inflate(compressed)) === json) {
        return 'z' + bytesToBase64Url(compressed)
      }
    }
  } catch {
    // fall through to the uncompressed form
  }
  return 'u' + bytesToBase64Url(bytes)
}

/** Decodes a `#p=<token>` token, or null when it is malformed. */
export async function decodeShareToken(token: string): Promise<PlaygroundState | null> {
  try {
    if (typeof token !== 'string' || token.length < 2 || token.length > 2_000_000) return null
    const kind = token[0]
    if (kind !== 'z' && kind !== 'u') return null
    const bytes = base64UrlToBytes(token.slice(1))
    if (kind === 'z') {
      if (typeof DecompressionStream === 'undefined') return null
      const raw = await inflate(bytes)
      const parsed = JSON.parse(decoder.decode(raw))
      return isState(parsed) ? parsed : null
    }
    const parsed = JSON.parse(decoder.decode(bytes))
    return isState(parsed) ? parsed : null
  } catch {
    return null
  }
}

export type PlaygroundHash =
  | { kind: 'share'; token: string }
  | { kind: 'preset'; id: string }
  | null

/** Parses `#p=<token>` or `#preset=<id>` from a location hash. */
export function parsePlaygroundHash(hash: string): PlaygroundHash {
  const clean = (hash ?? '').replace(/^#/, '')
  if (clean.startsWith('p=')) return { kind: 'share', token: clean.slice(2) }
  if (clean.startsWith('preset=')) {
    try {
      return { kind: 'preset', id: decodeURIComponent(clean.slice(7)) }
    } catch {
      // A malformed percent-escape is a malformed hash, not a crash.
      return null
    }
  }
  return null
}

/** Former preset ids kept as compatibility aliases for existing #preset= links. */
export const LEGACY_PRESET_IDS: Record<string, string> = {
  'i18n-sota': 'i18n-label-style',
}

/** Resolves a preset id, mapping legacy ids from old #preset= links to current ids. */
export function resolvePresetId(id: string): string {
  return LEGACY_PRESET_IDS[id] ?? id
}
