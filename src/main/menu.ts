// i18n-es: textos de la interfaz traducidos al español
import { Menu, type BrowserWindow, type MenuItemConstructorOptions } from 'electron'
import type { MenuCommand } from '@shared/ipc'

export function buildMenu(getWindow: () => BrowserWindow | null, isDev: boolean): Menu {
  const send = (command: MenuCommand) => () => getWindow()?.webContents.send('menu-command', command)

  // Undo and redo are handled by the editor itself so that text boxes keep their
  // own undo while typing. The menu only shows the shortcut.
  const template: MenuItemConstructorOptions[] = [
    {
      label: '&Archivo',
      submenu: [
        { label: 'Nuevo diseño', accelerator: 'CmdOrCtrl+N', click: send('new') },
        { label: 'Abrir...', accelerator: 'CmdOrCtrl+O', click: send('open') },
        { type: 'separator' },
        { label: 'Guardar', accelerator: 'CmdOrCtrl+S', click: send('save') },
        { label: 'Guardar como...', accelerator: 'CmdOrCtrl+Shift+S', click: send('save-as') },
        { label: 'Hacer una copia', click: send('duplicate') },
        { type: 'separator' },
        { label: 'Exportar...', accelerator: 'CmdOrCtrl+E', click: send('export') },
        { label: 'Importar imagen...', accelerator: 'CmdOrCtrl+I', click: send('import-image') },
        { type: 'separator' },
        { label: 'Ajustes...', click: send('settings') },
        { type: 'separator' },
        { label: 'Cerrar pestaña', accelerator: 'CmdOrCtrl+W', click: send('close-design') },
        { role: 'quit', label: 'Salir' }
      ]
    },
    {
      label: '&Editar',
      submenu: [
        { label: 'Deshacer', accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: send('undo') },
        { label: 'Rehacer', accelerator: 'CmdOrCtrl+Y', registerAccelerator: false, click: send('redo') },
        { type: 'separator' },
        // The editor handles Ctrl+C / Ctrl+V itself (elements and images), so these
        // menu items must not swallow the shortcuts.
        { role: 'cut', label: 'Cortar', registerAccelerator: false },
        { role: 'copy', label: 'Copiar', registerAccelerator: false },
        { role: 'paste', label: 'Pegar', registerAccelerator: false },
        { type: 'separator' },
        { label: 'Buscar comandos...', accelerator: 'CmdOrCtrl+K', registerAccelerator: false, click: send('command-palette') }
      ]
    },
    {
      label: '&Ver',
      submenu: [
        { role: 'togglefullscreen', label: 'Pantalla completa' },
        ...(isDev ? ([{ type: 'separator' }, { role: 'reload', label: 'Recargar' }, { role: 'toggleDevTools', label: 'Herramientas de desarrollo' }] as const) : [])
      ]
    }
  ]
  return Menu.buildFromTemplate(template)
}
