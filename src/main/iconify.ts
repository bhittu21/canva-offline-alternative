// i18n-es: textos de la interfaz traducidos al español
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import type { IconifyCollection, IconifySearchResult } from '@shared/ipc'
import { expectOk, request, ServiceError } from './net'
import { t } from '@shared/i18n'

/**
 * Online icon search through the free Iconify API (iconify.design). Only the
 * search words are sent; downloaded icons are cached on disk so they keep
 * working offline afterwards.
 */

const API = 'https://api.iconify.design'
const LIMIT = 60
const MAX_ICON_TEXT = 200_000
const ID = /^[a-z0-9-]{1,64}$/

const cacheDir = (): string => join(app.getPath('userData'), 'iconify-cache')

export async function searchIconify(query: string, start: number): Promise<IconifySearchResult> {
  const q = query.trim().slice(0, 120)
  if (!q) return { icons: [], total: 0, start: 0, limit: LIMIT }
  const from = Number.isFinite(start) && start > 0 ? Math.floor(start) : 0
  const response = await expectOk(await request(`${API}/search?query=${encodeURIComponent(q)}&limit=${LIMIT}&start=${from}`, {}, 'Iconify'), 'Iconify')
  const data = (await response.json()) as { icons?: unknown; total?: unknown; start?: unknown; limit?: unknown }
  const icons = Array.isArray(data.icons) ? data.icons.filter((i): i is string => typeof i === 'string' && /^[a-z0-9-]+:[a-z0-9-]+$/.test(i)) : []
  return {
    icons,
    total: typeof data.total === 'number' ? data.total : icons.length,
    start: typeof data.start === 'number' ? data.start : from,
    limit: typeof data.limit === 'number' ? data.limit : LIMIT
  }
}

/**
 * Returns the SVG text of several icons of one collection. Cached icons are
 * read from disk; the rest are downloaded in a single request, which keeps
 * well below Iconify's rate limit.
 */
export async function readIconifyIcons(prefix: string, names: string[]): Promise<Record<string, string>> {
  if (!ID.test(prefix)) throw new ServiceError(t('Invalid icon name.'))
  const wanted = [...new Set(names.filter((name) => ID.test(name)))].slice(0, 100)
  const out: Record<string, string> = {}
  const missing: string[] = []
  for (const name of wanted) {
    try {
      const cached = await fs.readFile(join(cacheDir(), prefix, `${name}.svg`), 'utf8')
      if (cached.length <= MAX_ICON_TEXT) out[name] = cached
      else missing.push(name)
    } catch {
      missing.push(name)
    }
  }
  if (missing.length === 0) return out
  const response = await expectOk(await request(`${API}/${prefix}.json?icons=${missing.join(',')}`, {}, 'Iconify', 30_000), 'Iconify')
  const data = (await response.json()) as {
    width?: unknown
    height?: unknown
    icons?: Record<string, { body?: unknown; width?: unknown; height?: unknown }>
    aliases?: Record<string, { parent?: unknown }>
  }
  const rootWidth = typeof data.width === 'number' && data.width > 0 ? data.width : 24
  const rootHeight = typeof data.height === 'number' && data.height > 0 ? data.height : 24
  for (const name of missing) {
    const alias = data.aliases?.[name]
    const icon = data.icons?.[name] ?? (alias && typeof alias.parent === 'string' ? data.icons?.[alias.parent] : undefined)
    if (!icon || typeof icon.body !== 'string') continue
    const width = typeof icon.width === 'number' && icon.width > 0 ? icon.width : rootWidth
    const height = typeof icon.height === 'number' && icon.height > 0 ? icon.height : rootHeight
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${icon.body.slice(0, MAX_ICON_TEXT)}</svg>`
    await fs.mkdir(join(cacheDir(), prefix), { recursive: true })
    await fs.writeFile(join(cacheDir(), prefix, `${name}.svg`), svg, 'utf8')
    out[name] = svg
  }
  return out
}

const collectionCache = new Map<string, IconifyCollection>()

export async function iconifyCollection(prefix: string): Promise<IconifyCollection> {
  if (!ID.test(prefix)) throw new ServiceError(t('Invalid collection name.'))
  const cached = collectionCache.get(prefix)
  if (cached) return cached
  const response = await expectOk(await request(`${API}/collection?prefix=${encodeURIComponent(prefix)}`, {}, 'Iconify'), 'Iconify')
  const data = (await response.json()) as { info?: Record<string, unknown> }
  const info = data.info ?? {}
  const author = (info.author ?? {}) as Record<string, unknown>
  const license = (info.license ?? {}) as Record<string, unknown>
  const result: IconifyCollection = {
    prefix,
    name: typeof info.name === 'string' ? info.name : prefix,
    author: typeof author.name === 'string' ? author.name : '',
    license: typeof license.title === 'string' ? license.title : typeof license.spdx === 'string' ? license.spdx : '',
    licenseUrl: typeof license.url === 'string' ? license.url : ''
  }
  collectionCache.set(prefix, result)
  return result
}
