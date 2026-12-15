// i18n-es: textos de la interfaz traducidos al español
import { Modal } from '@renderer/components/ui'
import { commands } from '@renderer/editor/commands'

const extra: [string, string][] = [
  ['Mover la selección 1 px / 10 px', 'Flechas / Mayús + flechas'],
  ['Seleccionar varios', 'Mayús + clic, o arrastra un recuadro en el lienzo vacío'],
  ['Desplazar el lienzo', 'Mantén Espacio y arrastra, o usa el botón central del ratón'],
  ['Zoom', 'Ctrl + rueda del ratón'],
  ['Editar texto', 'Doble clic o Intro'],
  ['Cortar', 'Ctrl+X'],
  ['Deseleccionar / dejar de editar', 'Esc'],
  ['Cambiar las proporciones desde una esquina', 'Mayús mientras arrastras'],
  ['La rotación se ajusta a ángulos de 45°', 'Arrastra el tirador redondo']
]

/** Every keyboard shortcut, read from the command list so it is always accurate. */
export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const groups = [...new Set(commands.filter((c) => c.shortcut).map((c) => c.group))]
  return (
    <Modal title="Atajos de teclado" onClose={onClose} size="wide">
      <div style={{ columns: 2, columnGap: 28 }}>
        {groups.map((g) => (
          <div key={g} style={{ breakInside: 'avoid', marginBottom: 14 }}>
            <div className="palette-group" style={{ padding: '0 0 6px' }}>
              {g}
            </div>
            {commands
              .filter((c) => c.group === g && c.shortcut)
              .map((c) => (
                <div key={c.id} className="row" style={{ justifyContent: 'space-between', padding: '3px 0', gap: 12 }}>
                  <span className="small">{c.label}</span>
                  <span className="kbd">{c.shortcut}</span>
                </div>
              ))}
          </div>
        ))}
        <div style={{ breakInside: 'avoid' }}>
          <div className="palette-group" style={{ padding: '0 0 6px' }}>
            Ratón y lienzo
          </div>
          {extra.map(([label, keys]) => (
            <div key={label} className="row" style={{ justifyContent: 'space-between', padding: '3px 0', gap: 12 }}>
              <span className="small">{label}</span>
              <span className="kbd">{keys}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="muted small">Pulsa Ctrl+K para buscar cualquier comando por su nombre.</p>
    </Modal>
  )
}
