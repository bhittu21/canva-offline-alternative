// i18n-es: textos de la interfaz traducidos al español
import { promises as fs } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { dialog, type BrowserWindow } from 'electron'
import type { SvgFileInfo } from '@shared/ipc'
import { t } from '@shared/i18n'

/**
 * The person's own SVG folder. It is read locally and never uploaded:
 * the folder path is remembered in preferences and the files are only
 * opened when the Elements panel asks for them.
 */

const MAX_FILES = 500
const MAX_DEPTH = 5
const MAX_BYTES = 2 * 1024 * 1024

export async function chooseSvgFolder(window: BrowserWindow | null): Promise<string | null> {
  const options: Electron.OpenDialogOptions = {
    get title() { return t('Choose SVG folder') },
    get buttonLabel() { return t('Use this folder') },
    properties: ['openDirectory']
  }
  const result = window ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
  return result.canceled ? null : (result.filePaths[0] ?? null)
}

export async function scanSvgFolder(folder: unknown): Promise<SvgFileInfo[]> {
  if (typeof folder !== 'string' || !folder) return []
  const found: SvgFileInfo[] = []

  const walk = async (dir: string, depth: number): Promise<void> => {
    if (depth > MAX_DEPTH || found.length >= MAX_FILES) return
    let entries
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      if (found.length >= MAX_FILES) return
      if (entry.name.startsWith('.')) continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(full, depth + 1)
      } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.svg') {
        try {
          const stat = await fs.stat(full)
          if (stat.size <= MAX_BYTES) found.push({ path: full, name: relative(folder, full).replace(/\.svg$/i, '').replace(/\\/g, '/'), size: stat.size })
        } catch {
          // A file that disappears while scanning is simply skipped.
        }
      }
    }
  }

  await walk(folder, 0)
  return found
}

export async function readSvgFile(path: unknown): Promise<string> {
  if (typeof path !== 'string' || extname(path).toLowerCase() !== '.svg') throw new Error(t('That file is not an SVG.'))
  const stat = await fs.stat(path)
  if (!stat.isFile() || stat.size > MAX_BYTES) throw new Error(t('That SVG is too large.'))
  return fs.readFile(path, 'utf8')
}
