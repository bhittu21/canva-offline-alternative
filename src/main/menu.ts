// i18n-es: textos de la interfaz traducidos al español
import { Menu, type BrowserWindow, type MenuItemConstructorOptions } from 'electron'
import type { MenuCommand } from '@shared/ipc'
import { t } from '@shared/i18n'

export function buildMenu(getWindow: () => BrowserWindow | null, isDev: boolean): Menu {
  const send = (command: MenuCommand) => () => getWindow()?.webContents.send('menu-command', command)

  // Undo and redo are handled by the editor itself so that text boxes keep their
  // own undo while typing. The menu only shows the shortcut.
  const template: MenuItemConstructorOptions[] = [
    {
      get label() { return t('&File') },
      submenu: [
        { get label() { return t('New design') }, accelerator: 'CmdOrCtrl+N', click: send('new') },
        { get label() { return t('Open...') }, accelerator: 'CmdOrCtrl+O', click: send('open') },
        { type: 'separator' },
        { get label() { return t('Save') }, accelerator: 'CmdOrCtrl+S', click: send('save') },
        { get label() { return t('Save as...') }, accelerator: 'CmdOrCtrl+Shift+S', click: send('save-as') },
        { get label() { return t('Make a copy') }, click: send('duplicate') },
        { type: 'separator' },
        { get label() { return t('Export...') }, accelerator: 'CmdOrCtrl+E', click: send('export') },
        { get label() { return t('Import image...') }, accelerator: 'CmdOrCtrl+I', click: send('import-image') },
        { type: 'separator' },
        { get label() { return t('Settings...') }, click: send('settings') },
        { type: 'separator' },
        { get label() { return t('Close tab') }, accelerator: 'CmdOrCtrl+W', click: send('close-design') },
        { role: 'quit', get label() { return t('Exit') } }
      ]
    },
    {
      get label() { return t('&Edit') },
      submenu: [
        { get label() { return t('Undo') }, accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: send('undo') },
        { get label() { return t('Redo') }, accelerator: 'CmdOrCtrl+Y', registerAccelerator: false, click: send('redo') },
        { type: 'separator' },
        // The editor handles Ctrl+C / Ctrl+V itself (elements and images), so these
        // menu items must not swallow the shortcuts.
        { role: 'cut', get label() { return t('Cut') }, registerAccelerator: false },
        { role: 'copy', get label() { return t('Copy') }, registerAccelerator: false },
        { role: 'paste', get label() { return t('Paste') }, registerAccelerator: false },
        { type: 'separator' },
        { get label() { return t('Search commands...') }, accelerator: 'CmdOrCtrl+K', registerAccelerator: false, click: send('command-palette') }
      ]
    },
    {
      get label() { return t('&View') },
      submenu: [
        { role: 'togglefullscreen', get label() { return t('Full screen') } },
        ...(isDev ? ([{ type: 'separator' }, { role: 'reload', get label() { return t('Reload') } }, { role: 'toggleDevTools', get label() { return t('Developer tools') } }] as const) : [])
      ]
    }
  ]
  return Menu.buildFromTemplate(template)
}
