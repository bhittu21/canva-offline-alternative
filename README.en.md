<div align="center">

<img src="docs/images/logo.png" alt="Design Studio logo" width="120" />

# Design Studio: the best free, offline Canva alternative

[Español](README.md) · **English**

**Make social media posts, presentations, posters, menus and résumés on your PC. No internet, no account, no subscription.**

<img src="https://img.shields.io/badge/Linux-AppImage-6b4dff?style=for-the-badge&logo=linux&logoColor=white" alt="Linux AppImage" />

<img src="https://img.shields.io/badge/language-english%20%7C%20espa%C3%B1ol-2fa8ff" alt="English and Spanish" />
<img src="https://img.shields.io/badge/works-100%25%20offline-7b5cff" alt="Works 100% offline" />
<img src="https://img.shields.io/badge/login-not%20needed-ff5757" alt="No login needed" />

**[🌐 Original project website](https://bhittu21.github.io/canva-offline-alternative/)**

<img src="docs/images/screenshots/03-editor.png" alt="Design Studio editor in dark mode with a summer sale Instagram post open and the text settings panel on the right" width="100%" />

</div>

> **Note / Credits:** This repository is an unofficial *fork* of **[Design Studio](https://github.com/bhittu21/canva-offline-alternative)**, originally created by **[@bhittu21](https://github.com/bhittu21)**.  
> This version adds a full Spanish translation, Linux (`AppImage`) build support, Iconify integration and local SVG folders, plus bug fixes. *(Apache 2.0 licence, the same as the original project; prebuilt binaries are published in Releases).*

**Design Studio is a free graphic design app that works completely offline.** It is built for people who like easy, drag-and-drop design tools such as Canva but want their work to stay on their own computer. It comes with **1,408 ready-made templates**, every one of them fully editable. There is no login and nothing is uploaded. Designs are saved as files on your PC. AI tools are optional: use a free AI that runs on your PC or your own API key.

This version (the Spanish fork) also adds:

- **Spanish and English** interface, switchable in Settings.
- A **Linux AppImage** build.
- **Iconify** online icon search, with Spanish search terms and a local cache.
- A **local SVG folder**: pick a folder on your disk and use its vector files from the Elements panel.

## Download and run on Linux

This version's binary is an **AppImage**:

1. Download `Design Studio-1.2.0.AppImage` from [Releases](https://github.com/rodalvis-sys/design-studio-linux-es/releases) once it is published.
2. Make it executable:

   ```bash
   chmod +x "Design Studio-1.2.0.AppImage"
   ```

3. Run it:

   ```bash
   ./"Design Studio-1.2.0.AppImage"
   ```

No installation and no administrator rights are needed. To uninstall it, delete the file.

> If your system has no FUSE: `./"Design Studio-1.2.0.AppImage" --appimage-extract-and-run`.
> On distributions that block Electron's sandbox (for example Ubuntu 24.04 with AppArmor), you may need to add `--no-sandbox`.

## Why people choose Design Studio

| | |
| --- | --- |
| 🔒 **100% private** | Your designs never leave your PC unless you choose an online feature and say yes. |
| ✈️ **Works offline** | Design on a plane, in a classroom or anywhere without Wi-Fi. |
| 🙅 **No login** | No account, no subscription, no ads, no watermark. |
| 🎨 **1,408 templates** | Social posts, stories, slides, posters, menus, résumés, certificates, calendars, 218 memes and more. |
| ✏️ **Everything is editable** | Change any text, colour, font, photo, shape or layout. |
| 🗂️ **Tabs** | Work on several designs at once, like tabs in a web browser. |
| 💾 **Never lose work** | Unsaved work is kept safe and comes back after you close the app, even after a crash. |
| 🌐 **In your language** | Interface in Spanish and English, switched instantly from Settings. |
| 🤖 **AI ready** | Optional AI writing, design and layout help. Use a free local AI or plug in your own key. |
| 🌙 **Dark mode** | Easy on the eyes, day or night. |

## Feature tour

### Start in seconds
Pick a size (Instagram post, story, YouTube thumbnail, A4, presentation, poster, business card) or type what you need, like "menu" or "resume", to find a template.

<img src="docs/images/screenshots/01-home.png" alt="Design Studio home screen in dark mode with quick-start sizes, blank designs and template search" width="100%" />

### 1,408 ready-made templates
Every template is original and was checked to make sure all its text and shapes can be edited. Categories include social media posts, Instagram and Facebook stories, YouTube thumbnails and banners, flyers and posters, invitations and cards, business cards, letterheads, invoices, certificates, résumés and cover letters, planners, calendars, worksheets, presentations, menus and price lists.

### 218 meme templates
Classic top and bottom text, POV captions, two choices, expanding brain, nobody / me, starter packs, tier lists, alignment charts, Venn diagrams, funny charts, four-panel comics and more. Every meme comes with an original cartoon reaction picture that matches the joke, and all the words are original. Change the caption, or delete the picture and drop in your own photo.

**Want the real meme photos?** Turn on *Real meme pictures* in the Memes gallery. The app then fetches the classic pictures (Drake, This is fine, Galaxy brain, Distracted boyfriend, Change my mind, Success kid and 200 more) from the free [memegen.link](https://memegen.link) service: the templates switch to the real photos and a *Popular memes* gallery opens with editable captions. It is off until you turn it on, only the meme's name is sent, and pictures are saved on your PC so they work offline afterwards.

<img src="docs/images/screenshots/18-memes.png" alt="Meme templates in Design Studio with cartoon reaction faces, cats and dogs" width="100%" />

<img src="docs/images/screenshots/02-templates.png" alt="Template gallery with categories such as social posts, presentations, business, documents, planners and education" width="100%" />

### Edit anything
Click any text to change it. Pick fonts and colours, add outlines, highlights or curved text. Move, resize, rotate, align, group, lock and layer anything.

<img src="docs/images/screenshots/05-text-fonts.png" alt="Text panel with headings, text combinations and fonts next to a design being edited" width="100%" />

### Work on several designs at once
Each design opens in its own tab at the top, with its own undo history. Switch with a click or **Ctrl+Tab**. Close the app at any time: your tabs and unsaved work are there next time.

<img src="docs/images/screenshots/16-slides-pages.png" alt="Several designs open in tabs with a multi-page pitch deck and its page thumbnails" width="100%" />

### Elements, icons, charts and tables
Shapes, lines and arrows, badges, photo frames, about 1,900 built-in icons, and charts and tables you can type your own numbers into.

This version also adds:

- **Iconify** online icon search (200,000+ open-source icons) with Spanish search terms, e.g. "alas" finds "wing".
- A **local SVG folder**: pick a folder with your `.svg` files and use them offline from Elements.

<p>
<img src="docs/images/screenshots/06-elements.png" alt="Elements panel with shapes, lines and arrows next to a cafe menu design" width="49%" />
<img src="docs/images/screenshots/07-charts.png" alt="Charts and tables panel with bar, line, pie and donut charts" width="49%" />
</p>

### Brand kit and your own fonts
Save your brand colours, fonts and logo and apply them with one click. Fonts installed on your system show up automatically, and you can add `.ttf`, `.otf`, `.woff` or `.woff2` font files.

<img src="docs/images/screenshots/09-brand-kit.png" alt="Brand kit panel with brand colours, heading and body fonts and logo upload" width="100%" />

### AI Studio (optional)
Describe a design and get an editable page. Let AI write or rewrite text, translate it, suggest headlines, or tidy a layout ("make the title bigger"). You always review the result before it changes your design.

<img src="docs/images/screenshots/10-ai-studio.png" alt="AI Studio panel with design, write, layout and photo assistants next to a résumé design" width="100%" />

### Download your design
Save as **PNG, JPG, WebP, SVG or PDF** in any size. Multi-page designs can be downloaded as one PDF or as separate images in a ZIP. Need another size? **Resize** makes a copy for another format in one click.

<p>
<img src="docs/images/screenshots/12-export.png" alt="Download dialog with PNG, JPG, WebP, SVG and PDF options and a preview" width="49%" />
<img src="docs/images/screenshots/13-resize.png" alt="Resize dialog that adapts a design to a new size" width="49%" />
</p>

<details>
<summary><b>More screenshots</b></summary>

<img src="docs/images/screenshots/04-design-panel.png" alt="Templates inside the editor" width="100%" />
<img src="docs/images/screenshots/17-icons.png" alt="Icon library with search and categories" width="100%" />
<img src="docs/images/screenshots/08-photos.png" alt="Photos panel with optional Unsplash and Pexels search" width="100%" />
<img src="docs/images/screenshots/11-layers.png" alt="Layers panel listing every element of the design" width="100%" />
<img src="docs/images/screenshots/14-settings.png" alt="Settings with light, dark and system theme and autosave" width="100%" />

</details>

## Use AI and online extras with your own key

Design Studio works fully without the internet. These extras are **optional** and you set them up in **Settings**:

| Extra | Works with | What you need |
| --- | --- | --- |
| AI design, writing and layout help | **Ollama** or **LM Studio** (free, runs on your PC, nothing leaves it), Google Gemini, Groq, OpenRouter, OpenAI, Anthropic Claude, or any OpenAI-compatible service | A local model, or your own API key |
| AI image generation | Providers that offer image models | Your own API key |
| Stock photo search | Unsplash, Pexels | A free API key |
| Remove image background | remove.bg | Your remove.bg key |
| Real meme pictures | memegen.link | Nothing, it is free (turn it on in the Memes gallery) |
| Online icon search | Iconify | Nothing, it is free |

<img src="docs/images/screenshots/15-settings-ai.png" alt="AI provider settings where you add a local model or your own API key" width="100%" />

**How your keys and data are protected**
- Keys are encrypted with the system's secure store and kept only on your PC. They are never written into design files, exports or logs.
- Before anything is sent to an online service, the app tells you which service and asks for your OK. You can take it back any time in Settings.
- Only what a feature needs is sent. For example, stock photo search sends your search words; AI writing sends the text you typed.

## Frequently asked questions

**Is Design Studio free?**
Yes. There is no subscription, no trial and no watermark. Online extras you connect (like a paid AI key) are billed by that provider, not by Design Studio.

**Does it work without internet?**
Yes. Everything works offline: templates, editing, fonts, icons, saving and downloading. Internet is only used for the optional extras above.

**Do I need an account or login?**
No. Install it (or run the AppImage) and start designing.

**Is this Canva?**
No. Design Studio is an independent app inspired by how easy tools like Canva work. It does not use Canva's code, templates, images or servers, and it is not connected to Canva. Canva templates cannot be opened in it.

**Where are my designs saved?**
On your PC, as `.odesign` files wherever you choose to save them. Double-click a file to open it. Recent designs also appear on the home screen.

**What if the app or my PC crashes?**
Unsaved work is saved in the background every few seconds. When you open Design Studio again, your tabs come back.

**Can I use my own fonts and photos?**
Yes. Fonts installed on your system appear automatically, and you can add font files. Drag photos in, paste them, or import them from your PC.

**Does it run on Windows or macOS?**
The original project has a Windows installer. This version is built as a **Linux AppImage**, and you can also run it from source on other systems.

**Is it safe? My system warned me.**
The warning appears because the AppImage is not code-signed yet, which costs money for new projects. The app is built from the code in this repository, and you can review it or build it yourself.

## Keyboard shortcuts

Press **?** in the app for the full list, or **Ctrl+K** to search every command.

| Action | Shortcut |
| --- | --- |
| Undo / Redo | Ctrl+Z / Ctrl+Y |
| Save / Download | Ctrl+S / Ctrl+E |
| Next / previous tab | Ctrl+Tab / Ctrl+Shift+Tab |
| Close tab | Ctrl+W |
| Duplicate / Delete | Ctrl+D / Delete |
| Group / Ungroup | Ctrl+G / Ctrl+Shift+G |
| Search commands | Ctrl+K |
| Zoom / Pan | Ctrl + mouse wheel / hold Space and drag |

## What's not there yet

- Text in PDF downloads is not selectable (SVG keeps text as text).
- No video, animation, real-time collaboration or cloud sync.
- Magic eraser, upscaling and image expansion are planned.
- The internal content of the templates (the text inside the sample designs) is still in English; the interface is in Spanish and English.
- This version's binary is a Linux AppImage; the Windows installer remains in the original project.

See the [roadmap](docs/ROADMAP.md) for what's coming. Ideas and bug reports are welcome in [Issues](https://github.com/rodalvis-sys/design-studio-linux-es/issues). If Design Studio helps you, a ⭐ star helps others find it.

<details>
<summary><b>For developers</b></summary>

### Run from source

1. Install **Node.js LTS** from <https://nodejs.org>.
2. Install **Git** from <https://git-scm.com>.
3. Open a terminal and run:

   ```
   cd ~/Documents
   git clone https://github.com/rodalvis-sys/design-studio-linux-es.git
   cd design-studio-linux-es
   npm install
   npm run dev
   ```

   The first `npm run dev` downloads Electron (about 100 MB), so it needs
   internet once. After that the app only goes online for features you turn on.

To update later: `git pull`, then `npm install`, then `npm run dev`.

To build the AppImage yourself: `npm run dist:linux`. The `.AppImage` appears in `dist/`.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app with live reload |
| `npm test` | Run unit tests |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Build the production bundle into `out/` |
| `npm run dist` | Build the Windows installer into `dist/` |
| `npm run dist:linux` | Build the Linux AppImage into `dist/` |
| `node scripts/check-i18n.mjs` | Check that no translation is missing |

Stack: Electron, React, TypeScript, Vite (electron-vite), Konva, Zustand + Immer,
fflate, zod, pdf-lib, Lucide icons, Fontsource fonts. In the original project, CI on GitHub's Windows runners type-checks, tests, builds and produces the installer.

```
src/
  main/       Electron main process: window, menus, dialogs, safe file writes,
              encrypted keys, photo/AI/remove.bg requests, recovery storage
  preload/    the only bridge between the UI and the computer (window.api)
  shared/     document model, file format, presets, AI layout contract, i18n
  renderer/   React UI
    src/shell/      top bar, command palette, context menu, confirmations
    src/editor/     Konva canvas, elements, snapping, rulers, commands
    src/panels/     the left rail panels (design, elements, text, photos, ...)
    src/inspector/  the right-hand properties panel
    src/dialogs/    export, resize, settings, shortcuts, save template
    src/library/    templates, elements, text combos, thumbnails
    src/ai/         AI Studio state, consent, layout conversion
    src/render/     shared renderer used by the canvas, exports and thumbnails
    src/io/         open, save, autosave, recovery, image import
tests/unit/   model, history, file format, resize and AI layout tests
```

### Project file format

A `.odesign` file is a zip containing `manifest.json`, `document.json` and an
`assets/` folder with every image the design uses. Files are written to a
temporary file first and then renamed, so a crash while saving cannot damage an
existing design. Older single-page files are upgraded when opened.

### Licences of bundled content

- Built-in icons: [Lucide](https://lucide.dev) (ISC licence)
- Fonts: [Fontsource](https://fontsource.org) packages of Google Fonts (SIL Open Font Licence)
- Templates, text combinations and element shapes: original to this project
- Stock photos are not bundled; they are fetched on demand under the Unsplash or Pexels licence
- Real meme pictures are not bundled; when turned on they are fetched from memegen.link and belong to their owners
- Iconify icons are not bundled; they are fetched on use from api.iconify.design and each collection has its own licence

### Publishing a new version

Raise `version` in `package.json` and run `npm run dist:linux` to build the AppImage, or push a tag like `v1.0.1`. In the original project, the **Release** workflow in the Actions tab builds the Windows installer on GitHub's servers and publishes it as the latest release.

</details>

---

<sub>Design Studio is an independent project and is not affiliated with, endorsed by or sponsored by Canva. Canva is a trademark of Canva Pty Ltd. Icons from Lucide (ISC licence); fonts from Fontsource (SIL Open Font Licence); templates and shapes are original to this project. This Spanish version is an unofficial fork of [bhittu21/canva-offline-alternative](https://github.com/bhittu21/canva-offline-alternative). Last updated: December 2026.</sub>
