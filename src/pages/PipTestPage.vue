<script setup lang="ts">
// TEMPORARY test page for #10, deleted after testing.
// Question: can ONE click open both the game (new tab) and the floating voice
// window (Document Picture-in-Picture)? Each button tries one way and writes
// the result in the list below.
// Docs: https://developer.chrome.com/docs/web-platform/document-picture-in-picture
//       https://developer.chrome.com/blog/automatic-picture-in-picture (variant D)
import { ref } from 'vue'

type DocPiP = { requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window> }

const GAME_URL = 'https://skribbl.io/'
const log = ref<string[]>([])
const browser = navigator.userAgent

function add(line: string) {
  log.value.unshift(`${new Date().toLocaleTimeString()}  ${line}`)
}

// The floating window API is new, so TypeScript doesn't know it yet.
function pipApi(): DocPiP | undefined {
  return (window as unknown as { documentPictureInPicture?: DocPiP }).documentPictureInPicture
}

// Simple content for the floating window. The real app puts Mute etc. here.
function fill(pip: Window, withGameButton: boolean) {
  const d = pip.document
  d.body.style.cssText =
    'margin:0;padding:12px;display:flex;flex-direction:column;gap:8px;font-family:system-ui;background:#191919;color:#fff'
  d.body.innerHTML = '<b>Tablehop voice</b><span style="opacity:.7;font-size:13px">Floating window is open.</span>'
  const style = 'padding:8px;border:0;border-radius:8px;color:#fff;font-size:14px'
  if (withGameButton) {
    const b = d.createElement('button')
    b.textContent = 'Open game'
    b.style.cssText = `${style};background:#2b59c3`
    b.onclick = () => window.open(GAME_URL, '_blank')
    d.body.appendChild(b)
  }
  const back = d.createElement('button')
  back.textContent = 'Back to tables'
  back.style.cssText = `${style};background:#5f5e5a`
  back.onclick = () => {
    window.focus()
    pip.close()
  }
  d.body.appendChild(back)
}

function openGame(label: string) {
  const tab = window.open(GAME_URL, '_blank')
  add(`${label}: game tab ${tab ? 'OPENED' : 'BLOCKED'}`)
}

async function openWindow(label: string, withGameButton = false) {
  const api = pipApi()
  if (!api) return add(`${label}: floating window NOT SUPPORTED in this browser`)
  try {
    fill(await api.requestWindow({ width: 260, height: 200 }), withGameButton)
    add(`${label}: floating window OPENED`)
  } catch (e) {
    add(`${label}: floating window FAILED (${(e as Error).name})`)
  }
}

// A: game first, then the window, in the same click.
function tryA() {
  openGame('A')
  void openWindow('A')
}

// B: window first, then the game, in the same click.
function tryB() {
  const pending = openWindow('B')
  openGame('B')
  void pending
}

// D: Chrome can open the window by itself when you switch tabs, if the page
// uses the mic and registered an "enterpictureinpicture" handler.
async function armAuto() {
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true }) // only held, nothing is sent or recorded
    add('D: microphone ON')
  } catch (e) {
    return add(`D: microphone REFUSED (${(e as Error).name})`)
  }
  try {
    navigator.mediaSession.setActionHandler('enterpictureinpicture' as MediaSessionAction, () => {
      void openWindow('D (automatic)')
    })
    add('D: automatic mode ready, now press "D step 2"')
  } catch {
    add('D: automatic mode NOT SUPPORTED in this browser')
  }
}
</script>

<template>
  <main class="page">
    <h1>Floating window test</h1>
    <p class="note">
      Before each try, close any floating window and game tab. Afterwards, send Claude a screenshot of the
      results list.
    </p>

    <button class="btn" @click="tryA">A: one click, game tab first</button>
    <button class="btn" @click="tryB">B: one click, floating window first</button>
    <button class="btn grey" @click="openWindow('C', true)">C: two clicks (open the game from inside the window)</button>
    <button class="btn green" @click="armAuto">D step 1: turn on mic + automatic mode</button>
    <button class="btn green" @click="openGame('D')">D step 2: open game (window should appear by itself)</button>

    <ul class="log">
      <li v-if="log.length === 0">No results yet.</li>
      <li v-for="(line, i) in log" :key="i">{{ line }}</li>
    </ul>
    <p class="note small">{{ browser }}</p>
  </main>
</template>

<style scoped>
.page {
  max-width: 560px;
  margin: 0 auto;
  padding: 32px 20px;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

h1 {
  margin: 0;
  font-size: 24px;
}

.note {
  margin: 0;
  font-size: 14px;
  color: var(--color-muted);
}

.small {
  font-size: 12px;
}

.btn {
  padding: 14px;
  border: 0;
  border-radius: var(--radius);
  background: var(--color-primary);
  color: white;
  font-size: 15px;
  font-weight: 600;
  text-align: left;
}

.grey {
  background: var(--color-muted);
}

.green {
  background: var(--color-green);
}

.log {
  margin: 0;
  padding: var(--space-3);
  list-style: none;
  background: var(--color-soft);
  border-radius: var(--radius);
  font-family: ui-monospace, monospace;
  font-size: 13px;
}
</style>
