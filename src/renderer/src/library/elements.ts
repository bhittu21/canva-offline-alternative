// i18n-es: textos de la interfaz traducidos al español
import type { DesignElement, ShapeElement } from '@shared/model'
import { BLOB, HEART } from '@renderer/render/shapes'
import { base, createFrame, createIcon, createLine, createShape, grouped, textAt } from '@renderer/editor/elementFactory'
import { matchesQuery } from './searchTerms'

/**
 * The built-in element library. Every entry is original artwork made from
 * editable shapes, lines, icons and text, so anything inserted can be
 * recoloured, resized and edited like any other element. New entries only need
 * a `make` function; the panel builds thumbnails and search from this list.
 */

type Size = { width: number; height: number }

export interface ElementPreset {
  id: string
  label: string
  category: string
  keywords: string
  make: (doc: Size) => DesignElement[]
}

export const elementCategories = [
  { id: 'shapes', label: 'Formas' },
  { id: 'lines', label: 'Líneas y flechas' },
  { id: 'decor', label: 'Decorativo' },
  { id: 'callouts', label: 'Insignias y rótulos' },
  { id: 'patterns', label: 'Patrones y bordes' },
  { id: 'diagrams', label: 'Infografías y diagramas' },
  { id: 'mockups', label: 'Maquetas' }
] as const

const s = (doc: Size) => Math.min(doc.width, doc.height)

const pathShape = (name: string, path: string, viewBox: [number, number], props: Partial<ShapeElement> = {}) => (doc: Size) => [
  createShape(doc, 'path', { name, path, viewBox, ...props })
]

const outline = (doc: Size) => ({ fill: 'transparent', stroke: '#1f2329', strokeWidth: Math.max(2, Math.round(s(doc) * 0.008)) })

// ----- Original path artwork (100-unit boxes unless noted) -----

const P = {
  rightTriangle: 'M0 100V0L100 100Z',
  parallelogram: 'M24 8H100L76 92H0Z',
  trapezoid: 'M22 10H78L100 90H0Z',
  cross: 'M35 0H65V35H100V65H65V100H35V65H0V35H35Z',
  arch: 'M0 100V50A50 50 0 0 1 100 50V100Z',
  halfCircle: 'M0 50A50 50 0 0 1 100 50Z',
  quarter: 'M0 0A100 100 0 0 1 100 100H0Z',
  ring: 'M0 50A50 50 0 1 0 100 50A50 50 0 1 0 0 50ZM24 50A26 26 0 1 0 76 50A26 26 0 1 0 24 50Z',
  blockArrow: 'M0 34H60V12L100 50L60 88V66H0Z',
  doubleArrow: 'M0 50L26 18V36H74V18L100 50L74 82V64H26V82Z',
  chevron: 'M0 10H62L100 50L62 90H0L38 50Z',
  tag: 'M0 10H70L100 50L70 90H0Z',
  blob2: 'M60 4C80 6 98 24 95 44C93 60 99 74 88 86C76 98 56 92 40 95C22 98 6 86 4 68C2 52 12 42 10 28C8 12 26 2 42 4C48 5 54 4 60 4Z',
  blob3: 'M48 3C64 3 70 14 82 20C95 27 99 44 93 58C87 72 92 86 78 94C63 102 47 92 32 90C16 88 3 78 3 60C3 44 14 38 16 26C18 12 32 3 48 3Z',
  wave: 'M0 30C25 8 50 8 75 30S125 52 150 30S200 8 200 8V60H0Z',
  squiggle: 'M0 30C17 5 33 5 50 30S83 55 100 30S133 5 150 30S183 55 200 30',
  sparkle: 'M50 0C54 34 66 46 100 50C66 54 54 66 50 100C46 66 34 54 0 50C34 46 46 34 50 0Z',
  cloud: 'M26 80C12 80 4 70 4 58C4 46 14 38 26 38C28 22 40 12 55 12C70 12 82 22 84 38C92 40 98 48 98 58C98 70 90 80 78 80Z',
  bolt: 'M58 2L14 58H46L38 98L86 38H54Z',
  leaf: 'M8 92C8 40 40 8 92 8C92 60 60 92 8 92Z',
  drop: 'M50 4C50 4 86 44 86 64A36 36 0 0 1 14 64C14 44 50 4 50 4Z',
  moon: 'M62 6A44 44 0 1 0 94 70A36 36 0 1 1 62 6Z',
  shield: 'M50 4L92 18V46C92 70 74 88 50 96C26 88 8 70 8 46V18Z',
  brackets: 'M4 30V4H30M70 4H96V30M96 70V96H70M30 96H4V70',
  speech: 'M10 8H90Q96 8 96 14V60Q96 66 90 66H42L22 86L26 66H10Q4 66 4 60V14Q4 8 10 8Z',
  speechOval: 'M50 6C76 6 96 21 96 39C96 57 76 72 50 72C44 72 38 71 33 70L12 88L19 64C10 58 4 49 4 39C4 21 24 6 50 6Z',
  callout: 'M4 4H96V70H58L50 90L42 70H4Z',
  ribbon: 'M0 12H200L184 32L200 52H0L16 32Z',
  foldRibbon: 'M24 6H176V46H24ZM0 18H24V58H0L10 38ZM200 18H176V58H200L190 38Z',
  banner: 'M0 0H200V44L100 60L0 44Z',
  frameBorder: 'M0 0H100V100H0ZM7 7V93H93V7Z',
  doubleBorder: 'M0 0H100V100H0ZM4 4V96H96V4ZM8 8H92V92H8ZM11 11V89H89V11Z',
  stripes: 'M0 20L20 0M0 40L40 0M0 60L60 0M0 80L80 0M0 100L100 0M20 100L100 20M40 100L100 40M60 100L100 60M80 100L100 80',
  grid: 'M0 20H100M0 40H100M0 60H100M0 80H100M20 0V100M40 0V100M60 0V100M80 0V100M0 0H100V100H0Z',
  curvedArrow: 'M10 80C20 30 60 15 88 30M88 30L74 18M88 30L80 46',
  zigzag: 'M0 30L20 10L40 30L60 10L80 30L100 10L120 30L140 10L160 30L180 10L200 30',
  heartOutline: HEART
}

function dots(): string {
  let d = ''
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const cx = 10 + c * 20
    const cy = 10 + r * 20
    d += `M${cx - 4} ${cy}A4 4 0 1 0 ${cx + 4} ${cy}A4 4 0 1 0 ${cx - 4} ${cy}Z`
  }
  return d
}

const halftone = (() => {
  let d = ''
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    const rad = 1.2 + (c + r) * 0.55
    const cx = 8 + c * 17
    const cy = 8 + r * 17
    d += `M${cx - rad} ${cy}A${rad} ${rad} 0 1 0 ${cx + rad} ${cy}A${rad} ${rad} 0 1 0 ${cx - rad} ${cy}Z`
  }
  return d
})()

// ----- Composite pieces -----

function labelled(_doc: Size, shape: ShapeElement, text: string, color = '#ffffff', sizeRatio = 0.16): DesignElement[] {
  const fontSize = Math.max(10, Math.round(Math.min(shape.width, shape.height) * sizeRatio))
  const label = textAt({ text, x: shape.x + shape.width * 0.1, y: 0, width: shape.width * 0.8, fontSize, fill: color, align: 'center', fontFamily: 'Poppins', fontStyle: 'bold' })
  label.y = shape.y + (shape.height - label.height) / 2
  return grouped([shape, label])
}

export const elementPresets: ElementPreset[] = [
  // Shapes
  { id: 'square', label: 'Cuadrado', category: 'shapes', keywords: 'rectangle box', make: (d) => [createShape(d, 'rect', { name: 'Cuadrado' })] },
  { id: 'rounded', label: 'Cuadrado redondeado', category: 'shapes', keywords: 'rectangle round corner card', make: (d) => [createShape(d, 'rect', { name: 'Cuadrado redondeado', cornerRadius: s(d) * 0.05 })] },
  { id: 'circle', label: 'Círculo', category: 'shapes', keywords: 'round dot ellipse', make: (d) => [createShape(d, 'ellipse')] },
  { id: 'ellipse', label: 'Elipse', category: 'shapes', keywords: 'oval', make: (d) => [createShape(d, 'ellipse', { name: 'Elipse', width: s(d) * 0.4, height: s(d) * 0.26 })] },
  { id: 'triangle', label: 'Triángulo', category: 'shapes', keywords: 'pyramid', make: (d) => [createShape(d, 'triangle')] },
  { id: 'right-triangle', label: 'Triángulo rectángulo', category: 'shapes', keywords: 'corner', make: pathShape('Triángulo rectángulo', P.rightTriangle, [100, 100]) },
  { id: 'diamond', label: 'Rombo', category: 'shapes', keywords: 'rhombus', make: (d) => [createShape(d, 'diamond')] },
  { id: 'pentagon', label: 'Pentágono', category: 'shapes', keywords: 'polygon five', make: (d) => [createShape(d, 'polygon', { name: 'Pentágono', sides: 5 })] },
  { id: 'hexagon', label: 'Hexágono', category: 'shapes', keywords: 'polygon six honeycomb', make: (d) => [createShape(d, 'polygon', { name: 'Hexágono', sides: 6 })] },
  { id: 'octagon', label: 'Octágono', category: 'shapes', keywords: 'polygon eight stop', make: (d) => [createShape(d, 'polygon', { name: 'Octágono', sides: 8 })] },
  { id: 'star', label: 'Estrella', category: 'shapes', keywords: 'rating favourite', make: (d) => [createShape(d, 'star')] },
  { id: 'star-6', label: 'Estrella de seis puntas', category: 'shapes', keywords: 'star', make: (d) => [createShape(d, 'star', { name: 'Estrella', sides: 6, innerRatio: 0.55 })] },
  { id: 'burst', label: 'Estallido', category: 'shapes', keywords: 'starburst explosion sale', make: (d) => [createShape(d, 'star', { name: 'Estallido', sides: 14, innerRatio: 0.72, fill: '#ffbd59' })] },
  { id: 'heart', label: 'Corazón', category: 'shapes', keywords: 'love valentine', make: pathShape('Corazón', HEART, [100, 96], { fill: '#ff5757' }) },
  { id: 'parallelogram', label: 'Paralelogramo', category: 'shapes', keywords: 'slant', make: pathShape('Paralelogramo', P.parallelogram, [100, 100]) },
  { id: 'trapezoid', label: 'Trapecio', category: 'shapes', keywords: '', make: pathShape('Trapecio', P.trapezoid, [100, 100]) },
  { id: 'cross', label: 'Cruz', category: 'shapes', keywords: 'plus add medical', make: pathShape('Cruz', P.cross, [100, 100]) },
  { id: 'arch', label: 'Arco', category: 'shapes', keywords: 'door window', make: pathShape('Arco', P.arch, [100, 100], { fill: '#e8d5c4' }) },
  { id: 'half-circle', label: 'Medio círculo', category: 'shapes', keywords: 'semicircle', make: pathShape('Medio círculo', P.halfCircle, [100, 50]) },
  { id: 'quarter', label: 'Cuarto de círculo', category: 'shapes', keywords: 'corner pie', make: pathShape('Cuarto de círculo', P.quarter, [100, 100]) },
  { id: 'ring', label: 'Anillo', category: 'shapes', keywords: 'donut circle outline', make: pathShape('Anillo', P.ring, [100, 100]) },
  { id: 'pill', label: 'Píldora', category: 'shapes', keywords: 'button capsule rounded', make: (d) => [createShape(d, 'rect', { name: 'Píldora', width: s(d) * 0.4, height: s(d) * 0.13, cornerRadius: s(d) })] },
  { id: 'square-outline', label: 'Cuadrado con contorno', category: 'shapes', keywords: 'border frame stroke', make: (d) => [createShape(d, 'rect', { name: 'Cuadrado con contorno', ...outline(d) })] },
  { id: 'circle-outline', label: 'Círculo con contorno', category: 'shapes', keywords: 'ring stroke', make: (d) => [createShape(d, 'ellipse', { name: 'Círculo con contorno', ...outline(d) })] },
  { id: 'dashed-square', label: 'Cuadrado discontinuo', category: 'shapes', keywords: 'border stroke cut', make: (d) => [createShape(d, 'rect', { name: 'Cuadrado discontinuo', ...outline(d), dash: 'dashed', cornerRadius: s(d) * 0.02 })] },
  { id: 'dotted-circle', label: 'Círculo punteado', category: 'shapes', keywords: 'stroke', make: (d) => [createShape(d, 'ellipse', { name: 'Círculo punteado', ...outline(d), dash: 'dotted' })] },
  { id: 'transparent-box', label: 'Caja tintada', category: 'shapes', keywords: 'overlay transparent', make: (d) => [createShape(d, 'rect', { name: 'Caja tintada', fill: '#000000', opacity: 0.35, width: s(d) * 0.5, height: s(d) * 0.3 })] },

  // Lines and arrows
  { id: 'line', label: 'Línea', category: 'lines', keywords: 'divider rule straight', make: (d) => [createLine(d)] },
  { id: 'line-dashed', label: 'Línea discontinua', category: 'lines', keywords: 'divider', make: (d) => [createLine(d, { name: 'Línea discontinua', dash: 'dashed' })] },
  { id: 'line-dotted', label: 'Línea punteada', category: 'lines', keywords: 'divider', make: (d) => [createLine(d, { name: 'Línea punteada', dash: 'dotted', strokeWidth: Math.max(3, s(d) * 0.01) })] },
  { id: 'arrow', label: 'Flecha', category: 'lines', keywords: 'pointer direction', make: (d) => [createLine(d, { name: 'Flecha', endCap: 'arrow' })] },
  { id: 'arrow-solid', label: 'Flecha sólida', category: 'lines', keywords: 'pointer', make: (d) => [createLine(d, { name: 'Flecha', endCap: 'triangle' })] },
  { id: 'arrow-double', label: 'Flecha doble', category: 'lines', keywords: 'both ways', make: (d) => [createLine(d, { name: 'Flecha doble', startCap: 'triangle', endCap: 'triangle' })] },
  { id: 'connector', label: 'Conector', category: 'lines', keywords: 'flow link dots', make: (d) => [createLine(d, { name: 'Conector', startCap: 'circle', endCap: 'circle' })] },
  { id: 'arrow-dashed', label: 'Flecha discontinua', category: 'lines', keywords: 'path route', make: (d) => [createLine(d, { name: 'Flecha discontinua', dash: 'dashed', endCap: 'arrow' })] },
  { id: 'dimension', label: 'Línea de medida', category: 'lines', keywords: 'dimension bar ends', make: (d) => [createLine(d, { name: 'Línea de medida', startCap: 'bar', endCap: 'bar', strokeWidth: Math.max(2, s(d) * 0.004) })] },
  { id: 'block-arrow', label: 'Flecha de bloque', category: 'lines', keywords: 'arrow right big', make: pathShape('Flecha de bloque', P.blockArrow, [100, 100]) },
  { id: 'block-double', label: 'Flecha de bloque doble', category: 'lines', keywords: 'arrow both', make: pathShape('Flecha de bloque doble', P.doubleArrow, [100, 100]) },
  { id: 'chevron', label: 'Chevrón', category: 'lines', keywords: 'arrow step process', make: pathShape('Chevrón', P.chevron, [100, 100]) },
  { id: 'curved-arrow', label: 'Flecha curva', category: 'lines', keywords: 'hand drawn bend', make: pathShape('Flecha curva', P.curvedArrow, [100, 100], { fill: 'transparent', stroke: '#1f2329', strokeWidth: 3 }) },
  { id: 'squiggle', label: 'Garabato', category: 'lines', keywords: 'wave line wavy', make: pathShape('Garabato', P.squiggle, [200, 60], { fill: 'transparent', stroke: '#7c5cff', strokeWidth: 4 }) },
  { id: 'zigzag', label: 'Zigzag', category: 'lines', keywords: 'wave line', make: pathShape('Zigzag', P.zigzag, [200, 40], { fill: 'transparent', stroke: '#ff5757', strokeWidth: 4 }) },

  // Decorative
  { id: 'blob-1', label: 'Mancha', category: 'decor', keywords: 'organic abstract shape', make: pathShape('Mancha', BLOB, [100, 100], { fill: '#c9b8ff' }) },
  { id: 'blob-2', label: 'Mancha', category: 'decor', keywords: 'organic abstract shape', make: pathShape('Mancha', P.blob2, [100, 100], { fill: '#ffd6c9' }) },
  { id: 'blob-3', label: 'Mancha', category: 'decor', keywords: 'organic abstract shape', make: pathShape('Mancha', P.blob3, [100, 100], { fill: '#bfeedd' }) },
  { id: 'wave', label: 'Onda', category: 'decor', keywords: 'divider footer header water', make: (d) => [createShape(d, 'path', { name: 'Onda', path: P.wave, viewBox: [200, 60], width: d.width, height: d.width * 0.3, x: 0, y: d.height - d.width * 0.3, fill: '#7c5cff' })] },
  { id: 'sparkle', label: 'Destello', category: 'decor', keywords: 'star shine twinkle', make: pathShape('Destello', P.sparkle, [100, 100], { fill: '#ffbd59' }) },
  { id: 'cloud', label: 'Nube', category: 'decor', keywords: 'weather sky', make: pathShape('Nube', P.cloud, [100, 92], { fill: '#dbe7ff' }) },
  { id: 'bolt', label: 'Rayo', category: 'decor', keywords: 'flash energy power', make: pathShape('Rayo', P.bolt, [100, 100], { fill: '#ffde59' }) },
  { id: 'leaf', label: 'Hoja', category: 'decor', keywords: 'nature plant organic', make: pathShape('Hoja', P.leaf, [100, 100], { fill: '#7ed957' }) },
  { id: 'drop', label: 'Gota', category: 'decor', keywords: 'water liquid', make: pathShape('Gota', P.drop, [100, 104], { fill: '#38b6ff' }) },
  { id: 'moon', label: 'Luna', category: 'decor', keywords: 'night crescent', make: pathShape('Luna', P.moon, [100, 100], { fill: '#ffde59' }) },
  { id: 'shield', label: 'Escudo', category: 'decor', keywords: 'security badge protect', make: pathShape('Escudo', P.shield, [100, 100], { fill: '#004aad' }) },
  { id: 'brackets', label: 'Esquinas', category: 'decor', keywords: 'frame focus corners', make: pathShape('Esquinas', P.brackets, [100, 100], { fill: 'transparent', stroke: '#1f2329', strokeWidth: 3 }) },
  { id: 'circle-soft', label: 'Círculo suave', category: 'decor', keywords: 'background glow gradient', make: (d) => [createShape(d, 'ellipse', { name: 'Círculo suave', gradient: { kind: 'radial', angle: 0, stops: [{ offset: 0, color: '#c9b8ff' }, { offset: 1, color: '#f4f0ff' }] } })] },
  { id: 'gradient-blob', label: 'Mancha degradada', category: 'decor', keywords: 'abstract colourful', make: pathShape('Mancha degradada', P.blob3, [100, 100], { gradient: { kind: 'linear', angle: 135, stops: [{ offset: 0, color: '#ff9a8b' }, { offset: 1, color: '#7c5cff' }] } }) },

  // Badges and callouts
  { id: 'speech', label: 'Bocadillo de diálogo', category: 'callouts', keywords: 'chat comment talk', make: pathShape('Bocadillo', P.speech, [100, 92], { fill: '#ffffff', stroke: '#1f2329', strokeWidth: 3 }) },
  { id: 'speech-oval', label: 'Bocadillo redondo', category: 'callouts', keywords: 'chat comment talk', make: pathShape('Bocadillo', P.speechOval, [100, 92], { fill: '#ffde59' }) },
  { id: 'callout', label: 'Caja de rótulo', category: 'callouts', keywords: 'tooltip note pointer', make: pathShape('Rótulo', P.callout, [100, 94], { fill: '#1f2329' }) },
  { id: 'tag', label: 'Etiqueta', category: 'callouts', keywords: 'label price', make: pathShape('Etiqueta', P.tag, [100, 100], { fill: '#ff914d' }) },
  { id: 'ribbon', label: 'Cinta', category: 'callouts', keywords: 'banner title', make: pathShape('Cinta', P.ribbon, [200, 64], { fill: '#ff5757' }) },
  { id: 'fold-ribbon', label: 'Cinta doblada', category: 'callouts', keywords: 'banner title award', make: pathShape('Cinta', P.foldRibbon, [200, 64], { fill: '#8c52ff' }) },
  { id: 'pennant', label: 'Pancarta', category: 'callouts', keywords: 'flag header', make: pathShape('Pancarta', P.banner, [200, 60], { fill: '#1f2329' }) },
  {
    id: 'sale-badge',
    label: 'Insignia de oferta',
    category: 'callouts',
    keywords: 'discount offer promo burst',
    make: (d) => labelled(d, createShape(d, 'star', { name: 'Insignia', sides: 16, innerRatio: 0.84, fill: '#ff5757' }), '50%\nDTO', '#ffffff', 0.17)
  },
  {
    id: 'new-badge',
    label: 'Insignia circular',
    category: 'callouts',
    keywords: 'new label sticker',
    make: (d) => labelled(d, createShape(d, 'ellipse', { name: 'Insignia', fill: '#1f2329', width: s(d) * 0.22, height: s(d) * 0.22 }), 'NUEVO', '#ffde59', 0.22)
  },
  {
    id: 'button',
    label: 'Botón',
    category: 'callouts',
    keywords: 'cta call to action shop now',
    make: (d) => labelled(d, createShape(d, 'rect', { name: 'Botón', width: s(d) * 0.42, height: s(d) * 0.11, cornerRadius: s(d), fill: '#7c5cff' }), 'Comprar ya', '#ffffff', 0.36)
  },
  {
    id: 'price-tag',
    label: 'Etiqueta de precio',
    category: 'callouts',
    keywords: 'price cost offer',
    make: (d) => labelled(d, createShape(d, 'path', { name: 'Etiqueta', path: P.tag, viewBox: [100, 100], width: s(d) * 0.34, height: s(d) * 0.2, fill: '#ffbd59' }), '29 $', '#1f2329', 0.4)
  },

  // Patterns and borders
  { id: 'dots', label: 'Cuadrícula de puntos', category: 'patterns', keywords: 'pattern texture halftone', make: pathShape('Cuadrícula de puntos', dots(), [100, 100], { fill: '#1f2329' }) },
  { id: 'halftone', label: 'Semitono', category: 'patterns', keywords: 'pattern dots gradient', make: pathShape('Semitono', halftone, [100, 100], { fill: '#7c5cff' }) },
  { id: 'stripes', label: 'Rayas', category: 'patterns', keywords: 'pattern diagonal lines', make: pathShape('Rayas', P.stripes, [100, 100], { fill: 'transparent', stroke: '#1f2329', strokeWidth: 2 }) },
  { id: 'grid', label: 'Cuadrícula', category: 'patterns', keywords: 'pattern table lines', make: pathShape('Cuadrícula', P.grid, [100, 100], { fill: 'transparent', stroke: '#b9bec9', strokeWidth: 1.5 }) },
  { id: 'border', label: 'Borde de página', category: 'patterns', keywords: 'frame edge outline', make: (d) => [createShape(d, 'path', { name: 'Borde', path: P.frameBorder, viewBox: [100, 100], x: 0, y: 0, width: d.width, height: d.height, fill: '#1f2329' })] },
  { id: 'double-border', label: 'Borde doble', category: 'patterns', keywords: 'frame classic certificate', make: (d) => [createShape(d, 'path', { name: 'Borde doble', path: P.doubleBorder, viewBox: [100, 100], x: d.width * 0.04, y: d.height * 0.04, width: d.width * 0.92, height: d.height * 0.92, fill: '#c8a27a' })] },
  { id: 'inset-frame', label: 'Marco interior', category: 'patterns', keywords: 'border outline margin', make: (d) => [createShape(d, 'rect', { name: 'Marco interior', x: d.width * 0.05, y: d.height * 0.05, width: d.width * 0.9, height: d.height * 0.9, ...outline(d) })] },

  // Infographics and diagrams
  {
    id: 'step',
    label: 'Paso numerado',
    category: 'diagrams',
    keywords: 'number circle list',
    make: (d) => labelled(d, createShape(d, 'ellipse', { name: 'Paso', width: s(d) * 0.14, height: s(d) * 0.14, fill: '#7c5cff' }), '1', '#ffffff', 0.45)
  },
  { id: 'process', label: 'Proceso (3 pasos)', category: 'diagrams', keywords: 'flow chevron steps arrow', make: (d) => processSteps(d) },
  { id: 'timeline', label: 'Línea de tiempo', category: 'diagrams', keywords: 'history milestones dates', make: (d) => timeline(d) },
  { id: 'flow-start', label: 'Inicio / fin', category: 'diagrams', keywords: 'flowchart terminal pill', make: (d) => labelled(d, createShape(d, 'rect', { name: 'Inicio', width: s(d) * 0.3, height: s(d) * 0.11, cornerRadius: s(d), fill: '#12a37f' }), 'Inicio', '#ffffff', 0.3) },
  { id: 'flow-process', label: 'Caja de proceso', category: 'diagrams', keywords: 'flowchart step', make: (d) => labelled(d, createShape(d, 'rect', { name: 'Proceso', width: s(d) * 0.3, height: s(d) * 0.15, cornerRadius: s(d) * 0.012, fill: '#5271ff' }), 'Proceso', '#ffffff', 0.2) },
  { id: 'flow-decision', label: 'Decisión', category: 'diagrams', keywords: 'flowchart diamond question', make: (d) => labelled(d, createShape(d, 'diamond', { name: 'Decisión', width: s(d) * 0.26, height: s(d) * 0.2, fill: '#ffbd59' }), '¿Sí?', '#1f2329', 0.18) },
  { id: 'stat', label: 'Número grande', category: 'diagrams', keywords: 'statistic figure kpi percentage', make: (d) => stat(d) },
  { id: 'progress', label: 'Barra de progreso', category: 'diagrams', keywords: 'percentage meter loading', make: (d) => progress(d) },
  { id: 'checklist', label: 'Lista de verificación', category: 'diagrams', keywords: 'list ticks todo bullet', make: (d) => checklist(d) },

  // Mockups
  { id: 'phone', label: 'Teléfono', category: 'mockups', keywords: 'mobile smartphone device screen app', make: (d) => phone(d) },
  { id: 'laptop', label: 'Portátil', category: 'mockups', keywords: 'computer device screen website', make: (d) => laptop(d) },
  { id: 'browser', label: 'Ventana del navegador', category: 'mockups', keywords: 'website screen ui', make: (d) => browser(d) },
  { id: 'polaroid', label: 'Foto instantánea', category: 'mockups', keywords: 'polaroid photo print frame', make: (d) => polaroid(d) }
]

function processSteps(d: Size): DesignElement[] {
  const w = s(d) * 0.26
  const h = w * 0.42
  const total = w * 3 - w * 0.12 * 2
  const x0 = (d.width - total) / 2
  const y = (d.height - h) / 2
  const colors = ['#7c5cff', '#5271ff', '#22a6c8']
  const items: DesignElement[] = []
  ;['Planifica', 'Crea', 'Lanza'].forEach((label, i) => {
    const shape = createShape(d, 'path', { name: `Paso ${i + 1}`, path: i === 0 ? P.tag : P.chevron, viewBox: [100, 100], x: x0 + i * w * 0.88, y, width: w, height: h, fill: colors[i] })
    const fontSize = Math.round(h * 0.26)
    const text = textAt({ text: label, x: shape.x + w * 0.18, y: 0, width: w * 0.62, fontSize, fill: '#ffffff', align: 'center', fontFamily: 'Poppins', fontStyle: 'bold' })
    text.y = y + (h - text.height) / 2
    items.push(shape, text)
  })
  return grouped(items)
}

function timeline(d: Size): DesignElement[] {
  const width = d.width * 0.76
  const x0 = (d.width - width) / 2
  const y = d.height / 2
  const stroke = Math.max(3, s(d) * 0.006)
  const line = createLine(d, { name: 'Línea de tiempo', x: x0, width, strokeWidth: stroke, stroke: '#b9bec9' })
  line.y = y - line.height / 2
  const items: DesignElement[] = [line]
  const labels = ['2023', '2024', '2025', '2026']
  labels.forEach((label, i) => {
    const cx = x0 + (width * (i + 0.5)) / labels.length
    const r = s(d) * 0.025
    items.push(createShape(d, 'ellipse', { name: 'Hito', x: cx - r, y: y - r, width: r * 2, height: r * 2, fill: '#7c5cff', stroke: '#ffffff', strokeWidth: stroke }))
    const fs = Math.round(s(d) * 0.032)
    items.push(textAt({ text: label, x: cx - width / 8, y: y + r * 2, width: width / 4, fontSize: fs, align: 'center', fontFamily: 'Poppins', fontStyle: 'bold' }))
    items.push(textAt({ text: 'Hito', x: cx - width / 8, y: y - r * 2 - fs * 1.3, width: width / 4, fontSize: Math.round(fs * 0.7), align: 'center', fill: '#5b6170' }))
  })
  return grouped(items)
}

function stat(d: Size): DesignElement[] {
  const w = s(d) * 0.4
  const big = textAt({ text: '87%', x: (d.width - w) / 2, y: d.height / 2 - s(d) * 0.1, width: w, fontSize: Math.round(s(d) * 0.13), align: 'center', fontFamily: 'Poppins', fontStyle: 'bold', fill: '#7c5cff' })
  const small = textAt({ text: 'de los clientes nos recomendaría', x: (d.width - w) / 2, y: big.y + big.height, width: w, fontSize: Math.round(s(d) * 0.026), align: 'center', fill: '#5b6170' })
  return grouped([big, small])
}

function progress(d: Size): DesignElement[] {
  const w = s(d) * 0.6
  const h = s(d) * 0.035
  const x = (d.width - w) / 2
  const y = d.height / 2
  return grouped([
    createShape(d, 'rect', { name: 'Pista', x, y, width: w, height: h, cornerRadius: h, fill: '#e4e6eb' }),
    createShape(d, 'rect', { name: 'Progreso', x, y, width: w * 0.7, height: h, cornerRadius: h, fill: '#12a37f' }),
    textAt({ text: '70%', x, y: y - h * 1.9, width: w, fontSize: Math.round(h * 1.1), align: 'right', fontFamily: 'Poppins', fontStyle: 'bold' })
  ])
}

function checklist(d: Size): DesignElement[] {
  const fs = Math.round(s(d) * 0.034)
  const x = d.width * 0.3
  const items: DesignElement[] = []
  ;['Primera ventaja', 'Segunda ventaja', 'Tercera ventaja'].forEach((label, i) => {
    const y = d.height / 2 - fs * 2.2 + i * fs * 1.8
    const icon = createIcon(d, 'circle-check', '#12a37f')
    items.push({ ...icon, x, y: y - fs * 0.1, width: fs * 1.3, height: fs * 1.3 })
    items.push(textAt({ text: label, x: x + fs * 1.8, y, width: d.width * 0.4, fontSize: fs }))
  })
  return grouped(items)
}

function phone(d: Size): DesignElement[] {
  const h = s(d) * 0.62
  const w = h * 0.5
  const x = (d.width - w) / 2
  const y = (d.height - h) / 2
  const bezel = w * 0.045
  return grouped([
    { ...createShape(d, 'rect', { name: 'Cuerpo del teléfono', fill: '#15171c', cornerRadius: w * 0.16 }), x, y, width: w, height: h },
    { ...createFrame(d, 'rounded', 1, { name: 'Pantalla del teléfono', cornerRadius: w * 0.12 }), mask: 'rect', x: x + bezel, y: y + bezel, width: w - bezel * 2, height: h - bezel * 2 },
    { ...createShape(d, 'rect', { name: 'Muesca de la cámara', fill: '#15171c', cornerRadius: w }), x: x + w * 0.36, y: y + bezel * 1.6, width: w * 0.28, height: w * 0.07 }
  ])
}

function laptop(d: Size): DesignElement[] {
  const w = s(d) * 0.7
  const h = w * 0.62
  const x = (d.width - w) / 2
  const y = (d.height - h) / 2
  const screenW = w * 0.8
  const screenH = h * 0.86
  const sx = x + (w - screenW) / 2
  const bezel = screenW * 0.03
  return grouped([
    { ...createShape(d, 'rect', { name: 'Tapa del portátil', fill: '#2a2d35', cornerRadius: screenW * 0.03 }), x: sx, y, width: screenW, height: screenH },
    { ...createFrame(d, 'rect', 1, { name: 'Pantalla del portátil' }), x: sx + bezel, y: y + bezel, width: screenW - bezel * 2, height: screenH - bezel * 2 },
    { ...createShape(d, 'path', { name: 'Base del portátil', path: 'M8 0H92L100 70Q100 100 92 100H8Q0 100 0 70Z', viewBox: [100, 100], fill: '#c6cad3' }), x, y: y + screenH, width: w, height: h - screenH }
  ])
}

function browser(d: Size): DesignElement[] {
  const w = s(d) * 0.72
  const h = w * 0.66
  const x = (d.width - w) / 2
  const y = (d.height - h) / 2
  const bar = h * 0.09
  const r = bar * 0.17
  return grouped([
    { ...createShape(d, 'rect', { name: 'Ventana', fill: '#ffffff', stroke: '#d6d9e0', strokeWidth: 1, cornerRadius: w * 0.015, shadow: { color: '#000000', blur: 30, offsetX: 0, offsetY: 10, opacity: 0.15 } }), x, y, width: w, height: h },
    { ...createShape(d, 'rect', { name: 'Barra de título', fill: '#eff1f4', cornerRadius: 0 }), x, y, width: w, height: bar },
    ...['#ff5f57', '#febc2e', '#28c840'].map((fill, i) => ({ ...createShape(d, 'ellipse', { name: 'Botón de ventana', fill }), x: x + bar * 0.5 + i * r * 3, y: y + bar / 2 - r, width: r * 2, height: r * 2 })),
    { ...createShape(d, 'rect', { name: 'Barra de direcciones', fill: '#ffffff', cornerRadius: bar }), x: x + w * 0.2, y: y + bar * 0.22, width: w * 0.6, height: bar * 0.56 },
    { ...createFrame(d, 'rect', 1, { name: 'Contenido de la página' }), x, y: y + bar, width: w, height: h - bar }
  ])
}

function polaroid(d: Size): DesignElement[] {
  const w = s(d) * 0.42
  const h = w * 1.18
  const x = (d.width - w) / 2
  const y = (d.height - h) / 2
  const m = w * 0.06
  const caption = textAt({ text: 'Verano 2026', x, y: y + w + m * 0.2, width: w, fontSize: Math.round(w * 0.08), align: 'center', fontFamily: 'Caveat', fill: '#3f4450' })
  return grouped([
    { ...createShape(d, 'rect', { name: 'Tarjeta de foto', fill: '#ffffff', shadow: { color: '#000000', blur: 24, offsetX: 0, offsetY: 8, opacity: 0.18 } }), x, y, width: w, height: h },
    { ...createFrame(d, 'rect', 1, { name: 'Foto' }), x: x + m, y: y + m, width: w - m * 2, height: w - m * 2 },
    caption
  ]).map((el) => ({ ...el, rotation: 0 }))
}

export function searchPresets(query: string): ElementPreset[] {
  if (!query.trim()) return elementPresets
  return elementPresets.filter((p) => matchesQuery(`${p.label} ${p.keywords} ${p.category}`, query))
}

export { base }
