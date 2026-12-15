// i18n-es: textos de la interfaz traducidos al español
import type { DesignElement, TextElement } from '@shared/model'
import { createShape, grouped, textAt } from '@renderer/editor/elementFactory'

/**
 * Ready-made text combinations: original type pairings laid out in a
 * 100-unit box that is scaled to the page. Each combination is a group of
 * ordinary text and shape elements, so every part stays editable.
 */

type Size = { width: number; height: number }

export interface TextCombo {
  id: string
  label: string
  keywords: string
  make: (doc: Size) => DesignElement[]
}

type Part = Partial<TextElement> & { text: string; x: number; y: number; width: number; fontSize: number }

function combo(width: number, parts: (Part | { shape: 'rect' | 'ellipse'; x: number; y: number; w: number; h: number; fill: string; radius?: number })[]) {
  return (doc: Size): DesignElement[] => {
    const u = (Math.min(doc.width, doc.height) * 0.7) / width
    const ox = (doc.width - width * u) / 2
    let height = 0
    const els: DesignElement[] = []
    for (const p of parts) {
      if ('shape' in p) {
        els.push({ ...createShape(doc, p.shape, { fill: p.fill, cornerRadius: (p.radius ?? 0) * u, name: 'Resaltado' }), x: ox + p.x * u, y: p.y * u, width: p.w * u, height: p.h * u })
        height = Math.max(height, p.y + p.h)
      } else {
        const el = textAt({ align: 'center', ...p, x: ox + p.x * u, y: p.y * u, width: p.width * u, fontSize: p.fontSize * u, letterSpacing: (p.letterSpacing ?? 0) * u })
        els.push(el)
        height = Math.max(height, p.y + el.height / u)
      }
    }
    const oy = (doc.height - height * u) / 2
    return grouped(els.map((el) => ({ ...el, y: el.y + oy })))
  }
}

export const textCombos: TextCombo[] = [
  {
    id: 'sale',
    label: 'Gran oferta',
    keywords: 'sale discount offer percent shop',
    make: combo(100, [
      { text: 'VERANO', x: 0, y: 0, width: 100, fontSize: 9, fontFamily: 'Montserrat', fontStyle: 'bold', letterSpacing: 2.4, fill: '#1f2329' },
      { text: 'OFERTA', x: 0, y: 10, width: 100, fontSize: 26, fontFamily: 'Anton', fill: '#ff5a36' },
      { shape: 'rect', x: 22, y: 49, w: 56, h: 11, fill: '#1f2329', radius: 5.5 },
      { text: 'HASTA 50% DTO.', x: 22, y: 51.4, width: 56, fontSize: 5.2, fontFamily: 'Montserrat', fontStyle: 'bold', letterSpacing: 0.6, fill: '#ffffff' }
    ])
  },
  {
    id: 'event',
    label: 'Título de evento',
    keywords: 'event invitation date party launch',
    make: combo(100, [
      { text: 'ESTÁS INVITADO', x: 0, y: 0, width: 100, fontSize: 4.2, fontFamily: 'Josefin Sans', fontStyle: 'bold', letterSpacing: 1.6, fill: '#7c5cff' },
      { text: 'Fiesta de jardín', x: 0, y: 7, width: 100, fontSize: 13, fontFamily: 'Playfair Display', fontStyle: 'italic', fill: '#1f2329' },
      { text: 'SÁBADO · 14 JUNIO · 16 H', x: 0, y: 30, width: 100, fontSize: 4.2, fontFamily: 'Josefin Sans', letterSpacing: 0.8, fill: '#4a5061' }
    ])
  },
  {
    id: 'quote',
    label: 'Cita con autor',
    keywords: 'quote testimonial author saying',
    make: combo(100, [
      { text: '“', x: 0, y: 0, width: 100, fontSize: 26, fontFamily: 'DM Serif Display', fill: '#7c5cff', lineHeight: 0.9 },
      { text: 'La sencillez es el alma del buen diseño.', x: 6, y: 18, width: 88, fontSize: 9, fontFamily: 'DM Serif Display', fill: '#1f2329', lineHeight: 1.15 },
      { text: '— A. DISEÑADOR', x: 0, y: 43, width: 100, fontSize: 3.8, fontFamily: 'Inter', fontStyle: 'bold', letterSpacing: 1.2, fill: '#5b6170' }
    ])
  },
  {
    id: 'stat',
    label: 'Número grande',
    keywords: 'stat number percent metric kpi infographic',
    make: combo(100, [
      { text: '87%', x: 0, y: 0, width: 100, fontSize: 30, fontFamily: 'Space Grotesk', fontStyle: 'bold', fill: '#12a37f' },
      { text: 'de los clientes nos recomendaría a un amigo', x: 15, y: 37, width: 70, fontSize: 5, fontFamily: 'Inter', fill: '#3a3f4b', lineHeight: 1.3 }
    ])
  },
  {
    id: 'coming-soon',
    label: 'Próximamente',
    keywords: 'coming soon launch teaser',
    make: combo(100, [
      { text: 'muy', x: 0, y: 0, width: 100, fontSize: 15, fontFamily: 'Pacifico', fill: '#ff6b6b' },
      { text: 'PRONTO', x: 0, y: 19, width: 100, fontSize: 24, fontFamily: 'Bebas Neue', letterSpacing: 4, fill: '#1f2329' }
    ])
  },
  {
    id: 'thank-you',
    label: 'Gracias',
    keywords: 'thank you thanks card script',
    make: combo(100, [
      { text: 'Gracias', x: 0, y: 0, width: 100, fontSize: 18, fontFamily: 'Great Vibes', fill: '#1f2329' },
      { text: 'POR TU PEDIDO', x: 0, y: 24, width: 100, fontSize: 4.4, fontFamily: 'Raleway', fontStyle: 'bold', letterSpacing: 2, fill: '#7c5cff' }
    ])
  },
  {
    id: 'headline-sub',
    label: 'Titular y subtítulo',
    keywords: 'headline title subtitle hero',
    make: combo(100, [
      { text: 'Haz realidad ideas', x: 0, y: 0, width: 100, fontSize: 10, fontFamily: 'Poppins', fontStyle: 'bold', fill: '#1f2329' },
      { text: 'Una línea breve que explica la idea en pocas palabras.', x: 10, y: 16, width: 80, fontSize: 4.6, fontFamily: 'Inter', fill: '#5b6170', lineHeight: 1.35 }
    ])
  },
  {
    id: 'label-tag',
    label: 'Insignia de etiqueta',
    keywords: 'label badge tag new pill',
    make: combo(60, [
      { shape: 'rect', x: 0, y: 0, w: 60, h: 14, fill: '#ffd166', radius: 7 },
      { text: 'NOVEDAD', x: 0, y: 3.6, width: 60, fontSize: 6, fontFamily: 'Archivo Black', letterSpacing: 1, fill: '#1f2329' }
    ])
  },
  {
    id: 'menu-item',
    label: 'Elemento de menú',
    keywords: 'menu restaurant food price',
    make: combo(100, [
      { text: 'Cappuccino', x: 0, y: 0, width: 70, fontSize: 7, fontFamily: 'Cormorant Garamond', fontStyle: 'bold', fill: '#2b2118', align: 'left' },
      { text: '4,50 $', x: 70, y: 0, width: 30, fontSize: 7, fontFamily: 'Cormorant Garamond', fontStyle: 'bold', fill: '#2b2118', align: 'right' },
      { text: 'Espresso doble, leche vaporizada y una capa ligera de espuma.', x: 0, y: 10, width: 80, fontSize: 4, fontFamily: 'Lora', fontStyle: 'italic', fill: '#6b5d52', align: 'left', lineHeight: 1.35 }
    ])
  },
  {
    id: 'retro',
    label: 'Titular retro',
    keywords: 'retro vintage bold outline',
    make: combo(100, [
      { text: 'BUENA ONDA', x: 0, y: 0, width: 100, fontSize: 17, fontFamily: 'Archivo Black', fill: '#ffd166', strokeColor: '#1f2329', strokeWidth: 0.8 },
      { text: 'SOLO', x: 0, y: 21, width: 100, fontSize: 8, fontFamily: 'Lobster', fill: '#ff6b6b' }
    ])
  },
  {
    id: 'curved-badge',
    label: 'Título curvo',
    keywords: 'curved arc circle badge text',
    make: combo(100, [{ text: 'HECHO CON AMOR', x: 0, y: 0, width: 100, fontSize: 8, fontFamily: 'Oswald', fontStyle: 'bold', letterSpacing: 1.2, fill: '#7c5cff', curve: 140 }])
  },
  {
    id: 'webinar',
    label: 'Seminario web',
    keywords: 'webinar live online talk speaker',
    make: combo(100, [
      { shape: 'rect', x: 34, y: 0, w: 32, h: 9, fill: '#ff3b5c', radius: 4.5 },
      { text: '● EN DIRECTO', x: 34, y: 2.2, width: 32, fontSize: 4.2, fontFamily: 'Inter', fontStyle: 'bold', letterSpacing: 0.8, fill: '#ffffff' },
      { text: 'Diseño de sistemas', x: 0, y: 13, width: 100, fontSize: 9, fontFamily: 'Space Grotesk', fontStyle: 'bold', fill: '#1f2329' },
      { text: 'Jueves 19 H · Charla gratis en línea', x: 0, y: 27, width: 100, fontSize: 4.4, fontFamily: 'Inter', fill: '#5b6170' }
    ])
  }
]
