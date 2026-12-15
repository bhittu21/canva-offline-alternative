// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useRef, useState } from 'react'
import {
  Bot,
  Check,
  Eraser,
  Expand,
  ImagePlus,
  LayoutDashboard,
  PenLine,
  RefreshCw,
  Settings,
  Sparkles,
  SunMedium,
  Wand2,
  WandSparkles,
  ZoomIn
} from 'lucide-react'
import { editPrompt, layoutPrompt, parseEdits, parseLayout, parseSuggestions, type LayoutEdit } from '@shared/aiLayout'
import type { AiProviderState } from '@shared/ipc'
import type { DesignDocument, Page } from '@shared/model'
import { SCHEMA_VERSION } from '@shared/model'
import { Modal, Segmented, Switch } from '@renderer/components/ui'
import { cleanError, showToast } from '@renderer/components/toast'
import { createText } from '@renderer/editor/elementFactory'
import { renderThumbnail } from '@renderer/export/renderDesign'
import { allFonts } from '@renderer/fonts/fontList'
import { addTemplatePages, insertImage } from '@renderer/io/projectIo'
import { editPatches, layoutToPage, summarizePage } from '@renderer/ai/layoutToPage'
import { providerHost, useAi, type ConsentRequest } from '@renderer/ai/useAi'
import { searchTemplates, templateDocument } from '@renderer/library/templates'
import { editor, editorStore, selectActivePage, selectedElements, useEditor } from '@renderer/store/editorStore'
import { openDialog, usePrefs } from '@renderer/store/uiStore'
import { applyTemplate } from './DesignPanel'
import { brandFonts, insertElements, PanelFrame } from './common'

type Tab = 'design' | 'write' | 'layout' | 'photo'

const styles = ['Moderno', 'Minimalista', 'Atrevido', 'Divertido', 'Elegante', 'Corporativo', 'Retro']

/** AI Studio: the design, writing, layout and photo assistants, with honest labels for what each one needs. */
export function AiPanel({ doc }: { doc: DesignDocument }) {
  const ai = useAi()
  const [tab, setTab] = useState<Tab>('design')

  return (
    <PanelFrame
      title={
        <span className="row" style={{ gap: 8 }}>
          <Sparkles size={17} style={{ color: 'var(--accent)' }} /> Estudio IA
        </span>
      }
      action={
        <button className="icon-btn sm" title="Ajustes de IA" aria-label="Ajustes de IA" onClick={() => openDialog('settings', 'ai')}>
          <Settings size={15} />
        </button>
      }
      head={
        <div className="ai-tabs" role="tablist">
          {(
            [
              ['design', 'Diseño', <WandSparkles key="d" size={17} />],
              ['write', 'Escribir', <PenLine key="w" size={17} />],
              ['layout', 'Composición', <LayoutDashboard key="l" size={17} />],
              ['photo', 'Foto', <ImagePlus key="p" size={17} />]
            ] as const
          ).map(([id, label, icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {icon}
              {label}
            </button>
          ))}
        </div>
      }
    >
      <ProviderBar providers={ai.usable} active={ai.active} loaded={ai.providers !== null} onPick={ai.setActive} />
      {tab === 'design' && <DesignAssistant doc={doc} ai={ai} />}
      {tab === 'write' && <WritingAssistant doc={doc} ai={ai} />}
      {tab === 'layout' && <LayoutAssistant doc={doc} ai={ai} />}
      {tab === 'photo' && <PhotoTools ai={ai} />}
      {ai.consent && <ConsentDialog request={ai.consent} />}
    </PanelFrame>
  )
}

type Ai = ReturnType<typeof useAi>

function ProviderBar({ providers, active, loaded, onPick }: { providers: AiProviderState[]; active: AiProviderState | null; loaded: boolean; onPick: (id: string) => void }) {
  if (!loaded) return null
  if (!active)
    return (
      <div className="ai-hero" style={{ marginTop: 4 }}>
        <h3>
          <Bot size={17} /> Conectar un proveedor de IA
        </h3>
        <p className="small muted" style={{ margin: '6px 0 10px' }}>
          Los asistentes necesitan un modelo de IA. Usa un modelo local gratuito con Ollama o LM Studio (privado, nada sale de este equipo) o tu propia clave para Gemini, Groq, OpenRouter, OpenAI o Anthropic. No se
          envía nada a ningún sitio hasta que configures uno y lo aceptes.
        </p>
        <button className="btn primary sm" onClick={() => openDialog('settings', 'ai')}>
          <Settings size={14} /> Configurar IA
        </button>
      </div>
    )
  return (
    <div className="row" style={{ gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
      <span className={`badge ${active.local ? 'local' : 'online'}`}>{active.local ? 'En este equipo' : 'En línea'}</span>
      {providers.length > 1 ? (
        <select className="select sm grow" value={active.id} onChange={(e) => onPick(e.target.value)} aria-label="Proveedor de IA">
          {providers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} · {p.model}
            </option>
          ))}
        </select>
      ) : (
        <span className="small muted grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {active.label} · {active.model}
        </span>
      )}
    </div>
  )
}

function ConsentDialog({ request }: { request: ConsentRequest }) {
  return (
    <Modal
      title={`¿Enviar a ${request.provider.label}?`}
      onClose={() => request.resolve(false)}
      footer={
        <>
          <button className="btn ghost" onClick={() => request.resolve(false)}>
            Cancelar
          </button>
          <button className="btn primary" onClick={() => request.resolve(true)}>
            Aceptar y enviar
          </button>
        </>
      }
    >
      <p>
        {request.what} se enviará por internet a <strong>{request.provider.label}</strong> ({providerHost(request.provider)}) usando tu clave de API, y se procesará según los términos y la política de privacidad
        de ese proveedor. Algunos planes gratuitos de los proveedores pueden usar las solicitudes para mejorar sus modelos.
      </p>
      <p className="muted small">Tu clave de API permanece cifrada en este equipo. Las imágenes y el resto de tu diseño no se envían a menos que una herramienta lo indique. Se te preguntará una vez por este proveedor; puedes retirar el consentimiento cuando quieras en Ajustes › IA.</p>
    </Modal>
  )
}

function Busy({ label }: { label: string }) {
  return (
    <div className="row" style={{ gap: 8, padding: '10px 0' }}>
      <span className="spinner" /> <span className="small muted">{label}</span>
    </div>
  )
}

// ---------------------------------------------------------------- Design assistant

function DesignAssistant({ doc, ai }: { doc: DesignDocument; ai: Ai }) {
  const prefs = usePrefs()
  const [brief, setBrief] = useState('')
  const [style, setStyle] = useState('Moderno')
  const [useBrand, setUseBrand] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ page: Page; skipped: number; title: string } | null>(null)
  const preview = useRef<HTMLDivElement>(null)

  const generate = async () => {
    if (!brief.trim()) return
    setBusy(true)
    setError(null)
    const brand = prefs?.brand
    const prompt = layoutPrompt({
      width: doc.width,
      height: doc.height,
      brief,
      style,
      brandColors: useBrand ? brand?.colors : undefined,
      brandName: useBrand ? brand?.name : undefined,
      fonts: allFonts().filter((f) => f.source !== 'system').map((f) => f.family)
    })
    const answer = await ai.send(
      {
        feature: 'Design assistant',
        json: true,
        maxTokens: 4000,
        temperature: 0.8,
        messages: [
          { role: 'system', content: 'You are a senior graphic designer. You answer with a single JSON object and nothing else.' },
          { role: 'user', content: prompt }
        ]
      },
      'Tu solicitud de diseño (las palabras que escribiste, el tamaño de la página y los colores de tu marca)'
    )
    setBusy(false)
    if ('error' in answer) return setError(answer.error)
    try {
      const { layout, skipped } = parseLayout(answer.text)
      const fallback = useBrand && brand ? { heading: brand.headingFont, body: brand.bodyFont } : { heading: 'Poppins', body: 'Inter' }
      setResult({ page: layoutToPage(layout, doc, fallback), skipped, title: layout.title })
    } catch (e) {
      setError(cleanError(e, 'No se pudo usar la respuesta de la IA.'))
    }
  }

  useEffect(() => {
    if (!result || !preview.current) return
    const tmp: DesignDocument = { schemaVersion: SCHEMA_VERSION, title: result.title, width: doc.width, height: doc.height, pages: [result.page], assets: [] }
    let cancelled = false
    void renderThumbnail(tmp, result.page, 520).then((canvas) => {
      if (!cancelled && preview.current) preview.current.replaceChildren(canvas)
    })
    return () => {
      cancelled = true
    }
  }, [result, doc.width, doc.height])

  const accept = (replace: boolean) => {
    if (!result) return
    const tmp: DesignDocument = { schemaVersion: SCHEMA_VERSION, title: result.title, width: doc.width, height: doc.height, pages: [result.page], assets: [] }
    if (replace) {
      const pageId = editorStore.getState().activePageId
      editor.change('AI design', (d) => {
        const i = d.pages.findIndex((p) => p.id === pageId)
        d.pages.splice(i < 0 ? 0 : i, 1, structuredClone(result.page))
      })
      editor.setActivePage(result.page.id)
    } else {
      // The button already says "Add as new page", so don't ask again.
      addTemplatePages(tmp, false)
    }
    setResult(null)
    showToast('Añadido. Todo es editable; arrastra fotos a los marcos grises.')
  }

  // Offline: templates that match the words typed.
  const matches = brief.trim() ? searchTemplates(brief.split(/\s+/).filter((w) => w.length > 3).slice(0, 1).join(' ')).slice(0, 4) : []

  return (
    <div className="panel-section">
      <label className="field">
        <span className="field-label">Describe el diseño que necesitas</span>
        <textarea
          className="textarea"
          rows={4}
          value={brief}
          maxLength={1500}
          placeholder="p. ej. publicación de Instagram para la venta de cruasanes de fin de semana de una panadería, 20 % de descuento, cálida y cercana"
          onChange={(e) => setBrief(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.ctrlKey || e.metaKey) && void generate()}
        />
      </label>
      <div className="chips" style={{ flexWrap: 'wrap', margin: '8px 0' }}>
        {styles.map((s) => (
          <button key={s} className={`chip${style === s ? ' on' : ''}`} onClick={() => setStyle(s)}>
            {s}
          </button>
        ))}
      </div>
      <Switch label="Usar los colores y las fuentes de mi marca" checked={useBrand} onChange={setUseBrand} />
      <button className="btn primary block" style={{ marginTop: 10 }} disabled={!ai.active || busy || !brief.trim()} onClick={() => void generate()}>
        <Wand2 size={16} /> {result ? 'Generar otro' : 'Generar diseño'}
      </button>
      {busy && <Busy label="Diseñando… con modelos locales puede tardar hasta un minuto." />}
      {error && <div className="notice error" style={{ marginTop: 10 }}>{error}</div>}

      {result && (
        <div className="stack" style={{ gap: 8, marginTop: 12 }}>
          <div className="ai-preview" ref={preview} />
          {result.skipped > 0 && <p className="small muted">{result.skipped} parte{result.skipped === 1 ? '' : 's'} no válida{result.skipped === 1 ? '' : 's'} descartada{result.skipped === 1 ? '' : 's'}.</p>}
          <div className="tool-row">
            <button className="btn primary sm" onClick={() => accept(false)}>
              <Check size={14} /> Añadir como página nueva
            </button>
            <button className="btn sm" onClick={() => accept(true)}>
              Reemplazar esta página
            </button>
            <button className="btn sm ghost" onClick={() => void generate()} disabled={busy}>
              <RefreshCw size={14} /> Regenerar
            </button>
          </div>
          <p className="small muted">La salida de la IA puede contener errores; revisa el texto antes de publicar.</p>
        </div>
      )}

      {matches.length > 0 && !result && (
        <div style={{ marginTop: 14 }}>
          <span className="field-label">Funciona sin conexión: plantillas coincidentes</span>
          <div className="tool-row" style={{ marginTop: 6 }}>
            {matches.map((t) => (
              <button key={t.id} className="btn sm" onClick={() => void applyTemplate(templateDocument(t), `builtin:${t.id}`)}>
                {t.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Writing assistant

const rewrites = [
  { id: 'shorter', label: 'Más corto', instruction: 'Make it shorter and punchier, keeping the meaning.' },
  { id: 'longer', label: 'Más largo', instruction: 'Expand it a little with one or two helpful details.' },
  { id: 'formal', label: 'Profesional', instruction: 'Rewrite it in a clear, professional tone.' },
  { id: 'friendly', label: 'Amigable', instruction: 'Rewrite it in a warm, friendly tone.' },
  { id: 'fix', label: 'Corregir gramática', instruction: 'Correct spelling, grammar and punctuation only. Keep the wording otherwise.' },
  { id: 'translate', label: 'Traducir', instruction: 'Translate it into {language}.' }
]

function WritingAssistant({ doc, ai }: { doc: DesignDocument; ai: Ai }) {
  const selectedText = useEditor((s) => {
    const page = selectActivePage(s)
    const el = page?.elements.find((e) => s.selectedIds.length === 1 && e.id === s.selectedIds[0])
    return el?.type === 'text' ? el : null
  })
  const [mode, setMode] = useState<'new' | 'rewrite' | 'headlines'>('new')
  const [prompt, setPrompt] = useState('')
  const [language, setLanguage] = useState('Español')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (selectedText && mode === 'new') setMode('rewrite')
  }, [selectedText?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (instruction: string, source: string) => {
    setBusy(true)
    setError(null)
    setSuggestions([])
    const answer = await ai.send(
      {
        feature: 'Writing assistant',
        json: true,
        maxTokens: 1200,
        temperature: 0.7,
        messages: [
          { role: 'system', content: 'You are a concise copywriter for graphic designs. Answer only with JSON: {"suggestions": [string, ...]}.' },
          { role: 'user', content: `${instruction}\nGive 3 alternative versions.\n\n${source}` }
        ]
      },
      mode === 'rewrite' ? 'El texto seleccionado y tu instrucción' : 'Las palabras que escribiste'
    )
    setBusy(false)
    if ('error' in answer) return setError(answer.error)
    const list = parseSuggestions(answer.text, 6)
    if (list.length === 0) setError('La respuesta de la IA estaba vacía. Inténtalo de nuevo.')
    setSuggestions(list)
  }

  const place = (value: string) => {
    if (selectedText && mode === 'rewrite') {
      editor.updateElement(selectedText.id, { text: value }, 'AI rewrite')
    } else {
      const fontsFor = brandFonts()
      insertElements([createText(doc, mode === 'headlines' ? 'heading' : 'body', fontsFor, { text: value })], 'Add AI text')
    }
  }

  return (
    <div className="panel-section">
      <Segmented
        block
        value={mode}
        onChange={(m) => {
          setMode(m)
          setSuggestions([])
        }}
        options={[
          { value: 'new', label: 'Escribir' },
          { value: 'rewrite', label: 'Reescribir' },
          { value: 'headlines', label: 'Titulares' }
        ]}
      />
      {mode === 'rewrite' ? (
        selectedText ? (
          <div className="stack" style={{ gap: 8, marginTop: 10 }}>
            <div className="ai-result" style={{ maxHeight: 100, overflow: 'auto' }}>
              {selectedText.text}
            </div>
            <div className="tool-row">
              {rewrites.map((r) => (
                <button key={r.id} className="btn sm" disabled={!ai.active || busy} onClick={() => void run(r.instruction.replace('{language}', language), `Text: """${selectedText.text}"""`)}>
                  {r.label}
                </button>
              ))}
            </div>
            <label className="field">
              <span className="field-label">Traducir a</span>
              <input className="input sm" value={language} onChange={(e) => setLanguage(e.target.value.slice(0, 40))} />
            </label>
          </div>
        ) : (
          <p className="small muted" style={{ marginTop: 10 }}>
            Selecciona un cuadro de texto en la página para reescribirlo.
          </p>
        )
      ) : (
        <div className="stack" style={{ gap: 8, marginTop: 10 }}>
          <textarea
            className="textarea"
            rows={3}
            value={prompt}
            maxLength={1000}
            placeholder={mode === 'headlines' ? '¿De qué trata? p. ej. un retiro de yoga de verano junto al mar' : '¿Qué debería decir? p. ej. un breve mensaje de bienvenida para el menú de una cafetería'}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            className="btn primary block"
            disabled={!ai.active || busy || !prompt.trim()}
            onClick={() =>
              void run(
                mode === 'headlines' ? 'Write short, catchy headlines (at most 8 words each) for a design about the topic below.' : 'Write short copy for a graphic design as described below. Keep each version under 60 words.',
                `Topic: """${prompt}"""`
              )
            }
          >
            <PenLine size={15} /> {mode === 'headlines' ? 'Sugerir titulares' : 'Escribir texto'}
          </button>
        </div>
      )}
      {busy && <Busy label="Escribiendo…" />}
      {error && <div className="notice error" style={{ marginTop: 10 }}>{error}</div>}
      {suggestions.map((s, i) => (
        <div key={i} className="ai-result" style={{ marginTop: 8 }}>
          {s}
          <div className="tool-row" style={{ marginTop: 6 }}>
            <button className="btn sm" onClick={() => place(s)}>
              {selectedText && mode === 'rewrite' ? 'Reemplazar texto' : 'Añadir a la página'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- Layout assistant

const layoutExamples = ['Haz el titular más grande y céntralo', 'Usa un fondo oscuro con texto claro', 'Alinea todo al margen izquierdo', 'Haz que se vea más minimalista']

function LayoutAssistant({ doc, ai }: { doc: DesignDocument; ai: Ai }) {
  const page = useEditor(selectActivePage) ?? doc.pages[0]
  const [request, setRequest] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [plan, setPlan] = useState<{ summary: string; edits: LayoutEdit[]; skipped: number } | null>(null)

  const ask = async () => {
    setBusy(true)
    setError(null)
    setPlan(null)
    const answer = await ai.send(
      {
        feature: 'Layout assistant',
        json: true,
        maxTokens: 3000,
        temperature: 0.3,
        messages: [
          { role: 'system', content: 'You are a precise layout designer. You answer with a single JSON object and nothing else.' },
          {
            role: 'user',
            content: editPrompt({ width: doc.width, height: doc.height, request, items: summarizePage(page), background: page.background, fonts: allFonts().filter((f) => f.source !== 'system').map((f) => f.family) })
          }
        ]
      },
      'Una descripción de esta página (tipos de elementos, posiciones, colores y las palabras de tus cuadros de texto; sin imágenes) y tu solicitud'
    )
    setBusy(false)
    if ('error' in answer) return setError(answer.error)
    try {
      const result = parseEdits(answer.text, new Set(page.elements.map((e) => e.id)), doc)
      if (result.edits.length === 0) setError('La IA no sugirió ningún cambio que pudiera hacer. Prueba a describir el cambio de otra forma.')
      else setPlan(result)
    } catch (e) {
      setError(cleanError(e, 'No se pudo usar la respuesta de la IA.'))
    }
  }

  const apply = () => {
    if (!plan) return
    const { patches, deletes, background } = editPatches(page, plan.edits)
    editor.changePage('AI layout changes', (p) => {
      for (const el of p.elements) if (patches[el.id]) Object.assign(el, patches[el.id])
      p.elements = p.elements.filter((el) => !deletes.includes(el.id) || el.locked)
      if (background) {
        p.background = background
        delete p.backgroundGradient
      }
    })
    setPlan(null)
    showToast('Cambios aplicados. Pulsa Ctrl+Z para deshacerlos todos a la vez.')
  }

  // Offline helpers that need no AI.
  const centreAll = () =>
    editor.changePage('Centre everything', (p) => {
      for (const el of p.elements) if (!el.locked) el.x = (doc.width - el.width) / 2
    })
  const spaceEvenly = () =>
    editor.changePage('Space evenly', (p) => {
      const items = p.elements.filter((el) => !el.locked && el.width < doc.width * 0.95).sort((a, b) => a.y - b.y)
      if (items.length < 2) return
      const margin = doc.height * 0.08
      const total = items.reduce((s, el) => s + el.height, 0)
      const gap = Math.max(0, (doc.height - margin * 2 - total) / (items.length - 1))
      let y = margin
      for (const el of items) {
        el.y = y
        y += el.height + gap
      }
    })

  const counts = plan ? plan.edits.reduce((m, e) => ((m[e.op] = (m[e.op] ?? 0) + 1), m), {} as Record<string, number>) : {}

  return (
    <div className="panel-section">
      <label className="field">
        <span className="field-label">¿Qué debe cambiar en esta página?</span>
        <textarea className="textarea" rows={3} value={request} maxLength={1000} placeholder="p. ej. Haz el título más grande y mueve la fecha debajo" onChange={(e) => setRequest(e.target.value)} />
      </label>
      <div className="chips" style={{ flexWrap: 'wrap', margin: '8px 0' }}>
        {layoutExamples.map((x) => (
          <button key={x} className="chip" onClick={() => setRequest(x)}>
            {x}
          </button>
        ))}
      </div>
      <button className="btn primary block" disabled={!ai.active || busy || !request.trim() || page.elements.length === 0} onClick={() => void ask()}>
        <Sparkles size={15} /> Sugerir cambios
      </button>
      {page.elements.length === 0 && <p className="small muted">Esta página está vacía. Añade algo primero o usa la pestaña Diseño.</p>}
      {busy && <Busy label="Revisando tu página…" />}
      {error && <div className="notice error" style={{ marginTop: 10 }}>{error}</div>}
      {plan && (
        <div className="ai-result" style={{ marginTop: 10 }}>
          <strong>{plan.summary || 'Cambios sugeridos'}</strong>
          <div className="small muted" style={{ marginTop: 4 }}>
            {[counts.update && `${counts.update} cambio${counts.update === 1 ? '' : 's'}`, counts.delete && `${counts.delete} eliminado${counts.delete === 1 ? '' : 's'}`, counts.background && 'fondo cambiado'].filter(Boolean).join(' · ')}
            {plan.skipped > 0 && ` · ${plan.skipped} sugerencia${plan.skipped === 1 ? '' : 's'} no válida${plan.skipped === 1 ? '' : 's'} ignorada${plan.skipped === 1 ? '' : 's'}`}
          </div>
          <div className="tool-row" style={{ marginTop: 8 }}>
            <button className="btn primary sm" onClick={apply}>
              <Check size={14} /> Aplicar
            </button>
            <button className="btn sm ghost" onClick={() => setPlan(null)}>
              Descartar
            </button>
          </div>
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <span className="field-label">Arreglos rápidos (sin conexión)</span>
        <div className="tool-row" style={{ marginTop: 6 }}>
          <button className="btn sm" onClick={centreAll} disabled={page.elements.length === 0}>
            Centrar todo
          </button>
          <button className="btn sm" onClick={spaceEvenly} disabled={page.elements.length < 2}>
            Distribuir de arriba abajo
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Photo tools

function Capability(props: { icon: React.ReactNode; title: string; badge: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="capability">
      <span className="cap-icon">{props.icon}</span>
      <div className="grow">
        <div className="row" style={{ justifyContent: 'space-between', gap: 6 }}>
          <strong>{props.title}</strong>
          {props.badge}
        </div>
        <div className="small muted" style={{ marginTop: 2 }}>
          {props.children}
        </div>
      </div>
    </div>
  )
}

function PhotoTools({ ai }: { ai: Ai }) {
  const imageProvider = ai.usable.find((p) => p.imageModel) ?? null
  const [prompt, setPrompt] = useState('')
  const [size, setSize] = useState<'1024x1024' | '1536x1024' | '1024x1536'>('1024x1024')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const selected = useEditor((s) => s.selectedIds.length)
  const imageSelected = selected === 1 && selectedElements()[0]?.type === 'image'

  const generate = async () => {
    if (!imageProvider || !prompt.trim()) return
    if (!(await ai.ensureConsent(imageProvider, 'La descripción de tu imagen'))) return
    setBusy(true)
    setError(null)
    try {
      const image = await window.api.ai.generateImage({ providerId: imageProvider.id, prompt, size })
      await insertImage(image.bytes, image.mime, prompt.slice(0, 50), { credit: { source: `${imageProvider.label} (generada por IA)`, author: 'Imagen de IA' }, saveToLibrary: true })
      showToast('Imagen generada añadida')
    } catch (e) {
      setError(cleanError(e, 'No se pudo generar la imagen.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel-section">
      <Capability icon={<ImagePlus size={16} />} title="Generar una imagen" badge={<span className={`badge ${imageProvider ? 'online' : 'planned'}`}>{imageProvider ? 'En línea' : 'Requiere configuración'}</span>}>
        {imageProvider ? (
          <>
            Usa {imageProvider.label} · {imageProvider.imageModel}. La generación de imágenes suele ser de pago por imagen; consulta los precios de tu proveedor.
            <textarea className="textarea" rows={2} style={{ marginTop: 8 }} value={prompt} maxLength={1000} placeholder="p. ej. limones en acuarela sobre un fondo azul claro" onChange={(e) => setPrompt(e.target.value)} />
            <div className="row" style={{ gap: 6, marginTop: 6 }}>
              <select className="select sm" value={size} onChange={(e) => setSize(e.target.value as typeof size)} aria-label="Tamaño de imagen">
                <option value="1024x1024">Cuadrado</option>
                <option value="1536x1024">Horizontal</option>
                <option value="1024x1536">Vertical</option>
              </select>
              <button className="btn primary sm grow" disabled={busy || !prompt.trim()} onClick={() => void generate()}>
                {busy ? <span className="spinner" /> : <Wand2 size={14} />} Generar
              </button>
            </div>
            {error && <div className="notice error" style={{ marginTop: 8 }}>{error}</div>}
          </>
        ) : (
          <>
            Necesita un proveedor con un modelo de imágenes, como OpenAI (configura el modelo de imágenes en{' '}
            <a href="#" onClick={(e) => (e.preventDefault(), openDialog('settings', 'ai'))}>
              Ajustes de IA
            </a>
            ). Los modelos de texto locales no pueden crear imágenes.
          </>
        )}
      </Capability>
      <Capability icon={<Eraser size={16} />} title="Quitar fondo" badge={<span className="badge online">En línea · remove.bg</span>}>
        {imageSelected ? 'Usa «Quitar fondo» en el panel de la derecha.' : 'Selecciona una foto y usa «Quitar fondo» en el panel de la derecha.'} Necesita tu propia clave de remove.bg.
      </Capability>
      <Capability icon={<SunMedium size={16} />} title="Filtros, recorte, volteo y marcos" badge={<span className="badge offline">Sin conexión</span>}>
        Selecciona una foto para ajustar brillo, contraste, color, desenfoque, recorte y forma del marco. Funciona sin internet.
      </Capability>
      <Capability icon={<Wand2 size={16} />} title="Borrador mágico (eliminar objetos)" badge={<span className="badge planned">Previsto</span>}>
        Todavía no disponible.
      </Capability>
      <Capability icon={<ZoomIn size={16} />} title="Escalar / mejorar" badge={<span className="badge planned">Previsto</span>}>
        Todavía no disponible.
      </Capability>
      <Capability icon={<Expand size={16} />} title="Ampliar imagen (rellenar más allá de los bordes)" badge={<span className="badge planned">Previsto</span>}>
        Todavía no disponible.
      </Capability>
    </div>
  )
}
