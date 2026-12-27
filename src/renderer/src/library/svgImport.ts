// i18n-es: mensajes internos en español
import type { DesignDocument, DesignElement } from '@shared/model'
import { createShape, grouped } from '@renderer/editor/elementFactory'

/**
 * Reads an SVG file into editable shapes. Only geometry and simple paint
 * attributes are used: scripts, styles, text, images and external references
 * are ignored, so a malicious file cannot run anything.
 */

export interface SvgPart {
  d: string
  fill: string | null
  stroke: string | null
  strokeWidth: number
}

export interface ParsedSvg {
  width: number
  height: number
  parts: SvgPart[]
}

const MAX_PARTS = 400
const MAX_TEXT = 3_000_000
const MAX_PATH = 20_000
const PATH_CHARS = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]*$/
const SKIP_TAGS = new Set([
  'defs',
  'script',
  'style',
  'clippath',
  'mask',
  'symbol',
  'marker',
  'pattern',
  'lineargradient',
  'radialgradient',
  'filter',
  'title',
  'desc',
  'metadata',
  'text',
  'tspan',
  'image',
  'use',
  'foreignobject'
])

const toNumber = (value: string | null | undefined, fallback = 0): number => {
  const n = parseFloat(value ?? '')
  return Number.isFinite(n) ? n : fallback
}

const positive = (value: string | null | undefined, fallback = 0): number => {
  const n = toNumber(value)
  return n > 0 ? n : fallback
}

function styleOf(el: Element): Record<string, string> {
  const out: Record<string, string> = {}
  for (const bit of (el.getAttribute('style') ?? '').split(';')) {
    const colon = bit.indexOf(':')
    if (colon > 0) out[bit.slice(0, colon).trim().toLowerCase()] = bit.slice(colon + 1).trim()
  }
  return out
}

/** Keeps only plain CSS colours; gradients, url() references and variables are dropped. */
function paint(value: string | null | undefined): string | null {
  if (!value) return null
  const v = value.trim()
  if (!v || v === 'none' || v === 'transparent' || v === 'inherit') return null
  if (v === 'currentColor') return '#1f2329'
  if (v.includes('url(') || v.includes('var(') || v.includes(';')) return null
  if (!/^[#a-zA-Z][a-zA-Z0-9#(),.%\s-]{0,63}$/.test(v)) return null
  return v
}

function cleanPath(d: string | null): string | null {
  if (!d) return null
  const s = d.trim().slice(0, MAX_PATH)
  return s && PATH_CHARS.test(s) ? s : null
}

function pointsPath(points: string | null, close: boolean): string | null {
  const nums = (points ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n))
  if (nums.length < 4) return null
  let d = `M${nums[0]} ${nums[1]}`
  for (let i = 2; i + 1 < nums.length; i += 2) d += `L${nums[i]} ${nums[i + 1]}`
  return close ? `${d}Z` : d
}

function geometry(tag: string, el: Element): string | null {
  switch (tag) {
    case 'path':
      return el.getAttribute('d')
    case 'rect': {
      const x = toNumber(el.getAttribute('x'))
      const y = toNumber(el.getAttribute('y'))
      const w = positive(el.getAttribute('width'))
      const h = positive(el.getAttribute('height'))
      if (!w || !h) return null
      const rx = Math.min(positive(el.getAttribute('rx')), w / 2, h / 2)
      const ry = Math.min(positive(el.getAttribute('ry')) || rx, h / 2)
      if (!rx && !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`
      const rX = rx || ry
      const rY = ry || rx
      return `M${x + rX} ${y}H${x + w - rX}A${rX} ${rY} 0 0 1 ${x + w} ${y + rY}V${y + h - rY}A${rX} ${rY} 0 0 1 ${x + w - rX} ${y + h}H${x + rX}A${rX} ${rY} 0 0 1 ${x} ${y + h - rY}V${y + rY}A${rX} ${rY} 0 0 1 ${x + rX} ${y}Z`
    }
    case 'circle': {
      const cx = toNumber(el.getAttribute('cx'))
      const cy = toNumber(el.getAttribute('cy'))
      const r = positive(el.getAttribute('r'))
      return r ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z` : null
    }
    case 'ellipse': {
      const cx = toNumber(el.getAttribute('cx'))
      const cy = toNumber(el.getAttribute('cy'))
      const rx = positive(el.getAttribute('rx'))
      const ry = positive(el.getAttribute('ry'))
      return rx && ry ? `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z` : null
    }
    case 'line':
      return `M${toNumber(el.getAttribute('x1'))} ${toNumber(el.getAttribute('y1'))}L${toNumber(el.getAttribute('x2'))} ${toNumber(el.getAttribute('y2'))}`
    case 'polygon':
      return pointsPath(el.getAttribute('points'), true)
    case 'polyline':
      return pointsPath(el.getAttribute('points'), false)
    default:
      return null
  }
}

interface Inherited {
  fill: string
  stroke: string
  strokeWidth: number
}

export function parseSvg(text: string): ParsedSvg | null {
  if (!text || text.length > MAX_TEXT) return null
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const svg = doc.documentElement
  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length > 0) return null

  const box = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
  const width = Math.min(10_000, box.length === 4 && box[2] > 0 ? box[2] : positive(svg.getAttribute('width'), 100))
  const height = Math.min(10_000, box.length === 4 && box[3] > 0 ? box[3] : positive(svg.getAttribute('height'), 100))

  const parts: SvgPart[] = []
  const walk = (node: Element, parent: Inherited): void => {
    if (parts.length >= MAX_PARTS) return
    const tag = node.nodeName.toLowerCase()
    if (SKIP_TAGS.has(tag)) return
    const style = styleOf(node)
    const raw = (key: string): string | undefined => style[key] ?? node.getAttribute(key) ?? undefined
    const fillRaw = raw('fill') ?? parent.fill
    const strokeRaw = raw('stroke') ?? parent.stroke
    const strokeWidth = toNumber(raw('stroke-width'), parent.strokeWidth)
    const d = cleanPath(geometry(tag, node))
    if (d) {
      const fill = paint(fillRaw)
      const stroke = paint(strokeRaw)
      const explicitFill = raw('fill') !== undefined
      parts.push({
        d,
        fill: (tag === 'line' || tag === 'polyline') && !explicitFill ? null : fill,
        stroke,
        strokeWidth: stroke ? Math.max(0, strokeWidth) : 0
      })
    }
    for (const child of Array.from(node.children)) walk(child, { fill: fillRaw, stroke: strokeRaw, strokeWidth })
  }
  walk(svg, { fill: 'black', stroke: 'none', strokeWidth: 1 })
  return parts.length ? { width, height, parts } : null
}

/** Builds editable shape elements for a parsed SVG, all sharing the same box. */
export function svgToElements(doc: Pick<DesignDocument, 'width' | 'height'>, parsed: ParsedSvg, name: string): DesignElement[] {
  const size = Math.round(Math.min(doc.width, doc.height) * 0.3)
  const ratio = parsed.width / parsed.height
  const width = ratio >= 1 ? size : size * ratio
  const height = ratio >= 1 ? size / ratio : size
  const x = (doc.width - width) / 2
  const y = (doc.height - height) / 2
  const scale = Math.min(width / parsed.width, height / parsed.height)
  const shapes = parsed.parts.map((part) =>
    createShape(doc, 'path', {
      name,
      x,
      y,
      width,
      height,
      viewBox: [parsed.width, parsed.height],
      path: part.d,
      fill: part.fill ?? 'transparent',
      stroke: part.stroke ?? 'transparent',
      strokeWidth: part.stroke ? Math.max(0.25, part.strokeWidth * scale) : 0
    })
  )
  return shapes.length > 1 ? grouped(shapes) : shapes
}
