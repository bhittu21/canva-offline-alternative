// i18n-es: textos de la interfaz traducidos al español
import { ExternalLink, FlipHorizontal2, FlipVertical2, ImageMinus, ImagePlus, Images, RotateCcw, Wallpaper } from 'lucide-react'
import type { DesignDocument, ImageElement } from '@shared/model'
import { ColorField } from '@renderer/components/ColorPicker'
import { NumberField, SliderField } from '@renderer/components/ui'
import { showError } from '@renderer/components/toast'
import { insertImage, setPageBackgroundImage } from '@renderer/io/projectIo'
import { frameMasks, maskPath } from '@renderer/render/shapes'
import { assets } from '@renderer/store/assets'
import { showPanel } from '@renderer/store/uiStore'
import { BackgroundRemoval } from './BackgroundRemoval'
import { Section, ToggleButton, updater } from './common'

type Filters = NonNullable<ImageElement['filters']>

const filterPresets: { id: string; label: string; filters: Filters | undefined }[] = [
  { id: 'none', label: 'Original', filters: undefined },
  { id: 'bw', label: 'B/N', filters: { grayscale: 1, contrast: 1.1 } },
  { id: 'sepia', label: 'Sepia', filters: { sepia: 0.8, contrast: 1.05 } },
  { id: 'warm', label: 'Cálido', filters: { sepia: 0.25, saturation: 1.2, brightness: 1.03 } },
  { id: 'cool', label: 'Frío', filters: { hue: -12, saturation: 0.9, brightness: 1.03 } },
  { id: 'vivid', label: 'Vívido', filters: { saturation: 1.5, contrast: 1.12 } },
  { id: 'fade', label: 'Desvanecido', filters: { contrast: 0.8, brightness: 1.1, saturation: 0.75 } },
  { id: 'drama', label: 'Dramático', filters: { contrast: 1.4, brightness: 0.92, saturation: 0.85 } }
]

async function pickInto(el: ImageElement): Promise<void> {
  try {
    const [image] = await window.api.importImagesDialog()
    if (image) await insertImage(image.bytes, image.mime, image.name.replace(/\.[^.]+$/, ''), { targetId: el.id, saveToLibrary: true })
  } catch (error) {
    showError(error, 'No se pudo añadir la imagen.')
  }
}

function MaskThumb({ id }: { id: string | undefined }) {
  const d = maskPath(id, 24, 24) ?? 'M0 0H24V24H0Z'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  )
}

/** Photo and frame settings: replace, frame shape, crop, filters, border and background removal. */
export function ImageSections({ el, doc }: { el: ImageElement; doc: DesignDocument }) {
  const update = updater(el)
  const info = el.assetId ? doc.assets.find((a) => a.id === el.assetId) : undefined
  const f = el.filters ?? {}
  const setFilter = (key: keyof Filters, value: number) => update({ filters: { ...f, [key]: value } }, 'Adjust photo')
  const crop = el.crop ?? { zoom: 1, focusX: 0.5, focusY: 0.5 }

  return (
    <>
      <Section title={el.assetId ? 'Foto' : 'Marco vacío'}>
        {!el.assetId && (
          <p className="muted small" style={{ margin: '0 0 10px' }}>
            Arrastra una foto desde Fotos o Subidas a este marco, o elige una aquí.
          </p>
        )}
        <div className="tool-row">
          <button className="btn sm" onClick={() => void pickInto(el)}>
            <ImagePlus size={14} /> {el.assetId ? 'Reemplazar' : 'Elegir imagen'}
          </button>
          <button className="btn sm" onClick={() => showPanel('photos')}>
            <Images size={14} /> Fotos de stock
          </button>
          {el.assetId && (
            <button className="btn sm ghost" title="Vaciar el marco conservando su forma y tamaño" onClick={() => update({ assetId: null, crop: undefined }, 'Remove photo')}>
              <ImageMinus size={14} /> Marco vacío
            </button>
          )}
          {el.assetId && (
            <button
              className="btn sm ghost"
              title="Usar esta foto como fondo de la página"
              onClick={() => {
                const a = assets.get(el.assetId!)
                if (a) void setPageBackgroundImage(a.bytes, a.mime, info?.name ?? 'Fondo', info?.credit)
              }}
            >
              <Wallpaper size={14} /> Establecer como fondo
            </button>
          )}
        </div>
        {info?.credit && (
          <p className="muted small" style={{ marginTop: 10 }}>
            Foto de{' '}
            {info.credit.authorUrl ? (
              <a href="#" onClick={(e) => (e.preventDefault(), window.api.openExternal(info.credit!.authorUrl!))}>
                {info.credit.author}
              </a>
            ) : (
              info.credit.author
            )}{' '}
            en {info.credit.source}
            {info.credit.sourceUrl && (
              <>
                {' '}
                <a href="#" title="Abrir la página de la foto" onClick={(e) => (e.preventDefault(), window.api.openExternal(info.credit!.sourceUrl!))}>
                  <ExternalLink size={11} />
                </a>
              </>
            )}
          </p>
        )}
      </Section>

      <Section title="Forma del marco">
        <div className="tile-grid cols-5" style={{ gap: 6 }}>
          <button className="tile" title="Rectángulo" aria-pressed={!el.mask || el.mask === 'rect'} onClick={() => update({ mask: undefined }, 'Frame shape')} style={!el.mask || el.mask === 'rect' ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : undefined}>
            <MaskThumb id={undefined} />
          </button>
          {frameMasks
            .filter((m) => m.id !== 'rect')
            .map((m) => (
              <button key={m.id} className="tile" title={m.label} aria-pressed={el.mask === m.id} style={el.mask === m.id ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : undefined} onClick={() => update({ mask: m.id }, 'Frame shape')}>
                <MaskThumb id={m.id} />
              </button>
            ))}
        </div>
        {(!el.mask || el.mask === 'rect') && (
          <div style={{ marginTop: 10 }}>
            <NumberField label="Radio de esquina" value={el.cornerRadius ?? 0} min={0} max={Math.min(el.width, el.height) / 2} onChange={(cornerRadius) => update({ cornerRadius }, 'Corners')} suffix="px" />
          </div>
        )}
      </Section>

      {el.assetId && (
        <Section
          title="Recortar"
          action={
            el.crop && (
              <button className="icon-btn sm" title="Restablecer recorte" aria-label="Restablecer recorte" onClick={() => update({ crop: undefined }, 'Reset crop')}>
                <RotateCcw size={14} />
              </button>
            )
          }
        >
          <div className="stack" style={{ gap: 8 }}>
            <SliderField label="Zoom" value={crop.zoom} min={1} max={5} step={0.01} onChange={(zoom) => update({ crop: { ...crop, zoom } }, 'Crop')} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Izquierda – derecha" value={crop.focusX} min={0} max={1} step={0.01} onChange={(focusX) => update({ crop: { ...crop, focusX } }, 'Crop')} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Arriba – abajo" value={crop.focusY} min={0} max={1} step={0.01} onChange={(focusY) => update({ crop: { ...crop, focusY } }, 'Crop')} display={{ scale: 100, suffix: '%' }} />
            <div className="tool-row">
              <ToggleButton on={!!el.flipX} title="Voltear horizontalmente" onClick={() => update({ flipX: !el.flipX }, 'Flip')}>
                <FlipHorizontal2 size={16} />
              </ToggleButton>
              <ToggleButton on={!!el.flipY} title="Voltear verticalmente" onClick={() => update({ flipY: !el.flipY }, 'Flip')}>
                <FlipVertical2 size={16} />
              </ToggleButton>
            </div>
            <p className="muted small" style={{ margin: 0 }}>
              La foto siempre llena el marco sin estirarse. Cambia el tamaño del marco para modificar la forma del recorte.
            </p>
          </div>
        </Section>
      )}

      {el.assetId && (
        <Section title="Filtros y ajustes">
          <div className="chips" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
            {filterPresets.map((p) => (
              <button key={p.id} className={`chip${JSON.stringify(p.filters ?? {}) === JSON.stringify(el.filters ?? {}) ? ' on' : ''}`} onClick={() => update({ filters: p.filters }, 'Photo filter')}>
                {p.label}
              </button>
            ))}
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <SliderField label="Brillo" value={f.brightness ?? 1} min={0} max={2} step={0.01} onChange={(v) => setFilter('brightness', v)} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Contraste" value={f.contrast ?? 1} min={0} max={2} step={0.01} onChange={(v) => setFilter('contrast', v)} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Saturación" value={f.saturation ?? 1} min={0} max={3} step={0.01} onChange={(v) => setFilter('saturation', v)} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Tono" value={f.hue ?? 0} min={-180} max={180} onChange={(v) => setFilter('hue', v)} display={{ scale: 1, suffix: '°' }} />
            <SliderField label="Blanco y negro" value={f.grayscale ?? 0} min={0} max={1} step={0.01} onChange={(v) => setFilter('grayscale', v)} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Sepia" value={f.sepia ?? 0} min={0} max={1} step={0.01} onChange={(v) => setFilter('sepia', v)} display={{ scale: 100, suffix: '%' }} />
            <SliderField label="Desenfoque" value={f.blur ?? 0} min={0} max={30} step={0.5} onChange={(v) => setFilter('blur', v)} display={{ scale: 1, decimals: 1 }} />
          </div>
        </Section>
      )}

      <Section title="Borde">
        <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
          <div className="grow">
            <NumberField label="Ancho" value={el.borderWidth ?? 0} min={0} max={500} onChange={(borderWidth) => update({ borderWidth, borderColor: el.borderColor ?? '#ffffff' }, 'Border')} suffix="px" />
          </div>
          <ColorField label="Color del borde" value={el.borderColor ?? '#ffffff'} onChange={(borderColor) => update({ borderColor, borderWidth: el.borderWidth || 8 }, 'Border colour')} compact />
        </div>
      </Section>

      {el.assetId && <BackgroundRemoval element={el} />}
    </>
  )
}
