import { parseSvg, type ParsedSvg } from './svgImport'

/** Icons already parsed in this session, by "prefix:name". */
const parsed = new Map<string, ParsedSvg>()
const failed = new Set<string>()
let lastRequest = 0

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Loads icons in batches per collection, one request at a time and spaced
 * out, so a page of results never floods Iconify's rate limit.
 */
export async function loadIcons(icons: string[], onIcon: (icon: string, svg: ParsedSvg) => void, cancelled?: () => boolean): Promise<void> {
  const byPrefix = new Map<string, string[]>()
  for (const icon of icons) {
    const cached = parsed.get(icon)
    if (cached) {
      onIcon(icon, cached)
      continue
    }
    if (failed.has(icon)) continue
    const [prefix, name] = icon.split(':')
    if (!prefix || !name) continue
    const list = byPrefix.get(prefix)
    if (list) list.push(name)
    else byPrefix.set(prefix, [name])
  }
  for (const [prefix, names] of byPrefix) {
    if (cancelled?.()) return
    const wait = Math.max(0, 600 - (Date.now() - lastRequest))
    if (wait > 0) await delay(wait)
    if (cancelled?.()) return
    lastRequest = Date.now()
    const svgs = await window.api.iconify.icons(prefix, names)
    for (const [name, text] of Object.entries(svgs)) {
      const icon = `${prefix}:${name}`
      const result = parseSvg(text)
      if (result) {
        parsed.set(icon, result)
        onIcon(icon, result)
      } else {
        failed.add(icon)
      }
    }
    for (const name of names) if (!svgs[name]) failed.add(`${prefix}:${name}`)
  }
}
