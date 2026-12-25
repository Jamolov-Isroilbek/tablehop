// The small floating voice window that stays on top while you play
// (Document Picture-in-Picture). Works in desktop Chrome/Edge 116+ and
// Firefox 151+; not in Safari or on phones (then `supported` is false).
// It must be opened by a click, and one click can open only ONE window:
// so "Join game" opens this window, and its "Open game" button opens the game.
// Docs: https://developer.chrome.com/docs/web-platform/document-picture-in-picture
import { createApp, ref, type App, type Component } from 'vue'

type DocPiP = { requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window> }

function api(): DocPiP | undefined {
  return (window as unknown as { documentPictureInPicture?: DocPiP }).documentPictureInPicture
}

// The floating window is an empty page: copy our CSS into it so it looks the same.
function copyStyles(target: Document) {
  for (const sheet of document.styleSheets) {
    try {
      const style = target.createElement('style')
      style.textContent = [...sheet.cssRules].map((rule) => rule.cssText).join('\n')
      target.head.appendChild(style)
    } catch {
      // A stylesheet from another website can't be read; we don't use any.
    }
  }
}

export function useFloatingWindow() {
  const supported = api() !== undefined
  const isOpen = ref(false)
  let pip: Window | null = null
  let app: App | null = null

  // Open the window and show `component` inside it, with `props`.
  async function open(component: Component, props: Record<string, unknown>) {
    const docPip = api()
    if (!docPip) return
    if (pip) return pip.focus() // already open
    pip = await docPip.requestWindow({ width: 300, height: 360 })
    copyStyles(pip.document)
    app = createApp(component, props)
    app.mount(pip.document.body)
    isOpen.value = true
    // The user closed it with the window's own ×.
    pip.addEventListener('pagehide', cleanUp, { once: true })
  }

  function cleanUp() {
    app?.unmount()
    app = null
    pip = null
    isOpen.value = false
  }

  function close() {
    pip?.close() // triggers "pagehide" → cleanUp
  }

  return { supported, isOpen, open, close }
}
