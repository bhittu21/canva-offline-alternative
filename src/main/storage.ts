// i18n-es: textos de la interfaz traducidos al español
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import type { LibraryItem, RecoveryItem, TemplateItem } from '@shared/ipc'
import { writeFileAtomic } from './files'
import { t } from '@shared/i18n'

/**
 * Local storage in the user's app-data folder:
 *   library/     images you imported, reusable in any design ("Uploads")
 *   templates/   designs you saved as templates
 *   recovery/    autosaved copies of open designs, for crash recovery
 *   thumbnails/  previews for the recent designs list
 */

const dir = (name: string) => join(app.getPath('userData'), name)
const validId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id)

function checkId(id: unknown): string {
  if (!validId(id)) throw new Error(t('Invalid id.'))
  return id
}

async function readIndex<T>(folder: string): Promise<T[]> {
  try {
    const list = JSON.parse(await fs.readFile(join(dir(folder), 'index.json'), 'utf8'))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

async function writeIndex<T>(folder: string, list: T[]): Promise<void> {
  await fs.mkdir(dir(folder), { recursive: true })
  await writeFileAtomic(join(dir(folder), 'index.json'), new TextEncoder().encode(JSON.stringify(list, null, 1)))
}

const MAX_LIBRARY_BYTES = 50 * 1024 * 1024

// ----- Library -----

export const library = {
  list: () => readIndex<LibraryItem>('library'),

  async add(name: string, mime: string, bytes: Uint8Array, width: number, height: number, thumbnail: string): Promise<LibraryItem> {
    if (!/^image\/(png|jpeg|webp|gif|bmp|svg\+xml)$/.test(mime)) throw new Error(t('Only images can be added to your uploads.'))
    if (!(bytes instanceof Uint8Array) || bytes.byteLength > MAX_LIBRARY_BYTES) throw new Error(t('This image is too large for your uploads.'))
    // Identical images are stored once.
    const id = createHash('sha256').update(bytes).digest('hex').slice(0, 24)
    const list = await library.list()
    const existing = list.find((item) => item.id === id)
    if (existing) return existing
    await fs.mkdir(dir('library'), { recursive: true })
    await writeFileAtomic(join(dir('library'), `${id}.bin`), bytes)
    const item: LibraryItem = {
      id,
      name: String(name).slice(0, 200),
      mime,
      width: Number(width) || 0,
      height: Number(height) || 0,
      bytes: bytes.byteLength,
      addedAt: new Date().toISOString(),
      thumbnail: typeof thumbnail === 'string' && thumbnail.startsWith('data:image/') && thumbnail.length < 200_000 ? thumbnail : ''
    }
    await writeIndex('library', [item, ...list].slice(0, 2000))
    return item
  },

  async read(id: unknown): Promise<{ bytes: Uint8Array; mime: string }> {
    const safe = checkId(id)
    const item = (await library.list()).find((i) => i.id === safe)
    if (!item) throw new Error(t('This upload no longer exists.'))
    return { bytes: new Uint8Array(await fs.readFile(join(dir('library'), `${safe}.bin`))), mime: item.mime }
  },

  async remove(id: unknown): Promise<void> {
    const safe = checkId(id)
    await writeIndex('library', (await library.list()).filter((i) => i.id !== safe))
    await fs.rm(join(dir('library'), `${safe}.bin`), { force: true })
  }
}

// ----- Templates -----

export const templates = {
  list: () => readIndex<TemplateItem>('templates'),

  async save(title: string, project: Uint8Array, info: { width: number; height: number; pages: number; thumbnail?: string }): Promise<TemplateItem> {
    if (!(project instanceof Uint8Array) || project.byteLength > 300 * 1024 * 1024) throw new Error(t('This design cannot be saved as a template.'))
    const id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    await fs.mkdir(dir('templates'), { recursive: true })
    await writeFileAtomic(join(dir('templates'), `${id}.odesign`), project)
    const item: TemplateItem = {
      id,
      title: String(title || t('My template')).slice(0, 200),
      width: Number(info?.width) || 0,
      height: Number(info?.height) || 0,
      pages: Number(info?.pages) || 1,
      createdAt: new Date().toISOString(),
      thumbnail: typeof info?.thumbnail === 'string' && info.thumbnail.startsWith('data:image/') && info.thumbnail.length < 400_000 ? info.thumbnail : undefined
    }
    await writeIndex('templates', [item, ...(await templates.list())])
    return item
  },

  async read(id: unknown): Promise<Uint8Array> {
    return new Uint8Array(await fs.readFile(join(dir('templates'), `${checkId(id)}.odesign`)))
  },

  async remove(id: unknown): Promise<void> {
    const safe = checkId(id)
    await writeIndex('templates', (await templates.list()).filter((t) => t.id !== safe))
    await fs.rm(join(dir('templates'), `${safe}.odesign`), { force: true })
  }
}

// ----- Recovery -----

export const recovery = {
  async write(id: unknown, title: string, filePath: string | null, project: Uint8Array, thumbnail?: string): Promise<void> {
    const safe = checkId(id)
    if (!(project instanceof Uint8Array)) throw new Error(t('Nothing to save.'))
    await fs.mkdir(dir('recovery'), { recursive: true })
    await writeFileAtomic(join(dir('recovery'), `${safe}.odesign`), project)
    const meta: RecoveryItem = {
      id: safe,
      title: String(title || t('Untitled design')).slice(0, 200),
      filePath: typeof filePath === 'string' ? filePath : null,
      savedAt: new Date().toISOString(),
      thumbnail: typeof thumbnail === 'string' && thumbnail.startsWith('data:image/') && thumbnail.length < 400_000 ? thumbnail : undefined
    }
    await writeFileAtomic(join(dir('recovery'), `${safe}.json`), new TextEncoder().encode(JSON.stringify(meta)))
  },

  async list(): Promise<RecoveryItem[]> {
    let names: string[]
    try {
      names = await fs.readdir(dir('recovery'))
    } catch {
      return []
    }
    const items: RecoveryItem[] = []
    for (const name of names.filter((n) => n.endsWith('.json'))) {
      try {
        items.push(JSON.parse(await fs.readFile(join(dir('recovery'), name), 'utf8')))
      } catch {
        // A damaged entry is skipped.
      }
    }
    return items.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
  },

  async read(id: unknown): Promise<Uint8Array> {
    return new Uint8Array(await fs.readFile(join(dir('recovery'), `${checkId(id)}.odesign`)))
  },

  async remove(id: unknown): Promise<void> {
    const safe = checkId(id)
    await fs.rm(join(dir('recovery'), `${safe}.odesign`), { force: true })
    await fs.rm(join(dir('recovery'), `${safe}.json`), { force: true })
  },

  /**
   * Keeps the recovery folder small. Copies of open tabs (`keep`) always stay.
   * Others are removed when older than 30 days, when half written (a design
   * without its details file or the other way round), or oldest first while
   * the folder is over 1 GB. Returns what is left.
   */
  async prune(keep: unknown): Promise<{ count: number; bytes: number }> {
    const keepIds = new Set(Array.isArray(keep) ? keep.filter((k): k is string => typeof k === 'string') : [])
    const folder = dir('recovery')
    let names: string[]
    try {
      names = await fs.readdir(folder)
    } catch {
      return { count: 0, bytes: 0 }
    }
    const entries = new Map<string, { bytes: number; time: number; parts: number }>()
    for (const name of names) {
      const match = /^(.+)\.(odesign|json)$/.exec(name)
      if (!match) continue
      try {
        const info = await fs.stat(join(folder, name))
        const e = entries.get(match[1]) ?? { bytes: 0, time: 0, parts: 0 }
        e.bytes += info.size
        e.time = Math.max(e.time, info.mtimeMs)
        e.parts++
        entries.set(match[1], e)
      } catch {
        // Removed meanwhile.
      }
    }
    const drop = async (id: string) => {
      await fs.rm(join(folder, `${id}.odesign`), { force: true })
      await fs.rm(join(folder, `${id}.json`), { force: true })
      entries.delete(id)
    }
    const monthAgo = Date.now() - 30 * 24 * 3600 * 1000
    for (const [id, e] of [...entries]) {
      if (keepIds.has(id)) continue
      if (e.parts < 2 || e.time < monthAgo) await drop(id)
    }
    const total = () => [...entries.values()].reduce((sum, e) => sum + e.bytes, 0)
    const oldest = [...entries].filter(([id]) => !keepIds.has(id)).sort((a, b) => a[1].time - b[1].time)
    while (total() > RECOVERY_MAX_BYTES && oldest.length > 0) await drop(oldest.shift()![0])
    return { count: entries.size, bytes: total() }
  }
}

const RECOVERY_MAX_BYTES = 1024 * 1024 * 1024

// ----- Recent design thumbnails -----

const thumbPath = (projectPath: string) => join(dir('thumbnails'), `${createHash('sha1').update(projectPath).digest('hex')}.png`)

export async function saveThumbnail(projectPath: string, png: Uint8Array): Promise<void> {
  if (!(png instanceof Uint8Array) || png.byteLength > 2_000_000) return
  await fs.mkdir(dir('thumbnails'), { recursive: true })
  await writeFileAtomic(thumbPath(projectPath), png)
}

export async function readThumbnailDataUrl(projectPath: string): Promise<string | undefined> {
  try {
    return `data:image/png;base64,${(await fs.readFile(thumbPath(projectPath))).toString('base64')}`
  } catch {
    return undefined
  }
}
