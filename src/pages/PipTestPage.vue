<script setup lang="ts">
// Test: can ONE click open both the floating voice window (Document
// Picture-in-Picture) and the game in a new tab? Each button tries a
// different way. Results are listed on the page.
//
// D: Chrome 120+ can open the floating window by itself when you switch
// tabs, but only if the page is using the microphone and has registered an
// "enterpictureinpicture" media session handler.
// Source: https://developer.chrome.com/blog/automatic-picture-in-picture
import { ref } from 'vue'

type DocPiP = {
  requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>
}

const GAME_URL = 'https://skribbl.io/'
const log = ref<string[]>([])

function add(s: string) {
  log.value.unshift(`${new Date().toLocaleTimeString()}  ${s}`)
}

function getPiP(): DocPiP | undefined {
  return (window as unknown as { documentPictureInPicture?: DocPiP }).documentPictureInPicture
}

// Puts simple content into the floating window. The real app will put the
// voice controls here.
function fillPiP(pip: Window, withGameButton: boolean) {
  const d = pip.document
  d.body.style.cssText =
    'margin:0;font-family:system-ui;background:#18181b;color:#fff;display:flex;flex-direction:column;gap:8px;padding:12px'
  d.body.innerHTML =
    '<b>Tablehop voice</b><div style="opacity:.7;font-size:13px">Floating window opened.</div>'
  const btn = 'padding:8px;border-radius:8px;border:0;color:#fff;font-size:14px'
  if (withGameButton) {
    const b = d.createElement('button')
    b.textContent = 'Open game'
    b.style.cssText = `${btn};background:#2563eb`
    b.onclick = () => window.open(GAME_URL, '_blank')
    d.body.appendChild(b)
  }
  const back = d.createElement('button')
  back.textContent = 'Back to tables'
  back.style.cssText = `${btn};background:#3f3f46`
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

async function openPiP(label: string, withGameButton = false) {
  const api = getPiP()
  if (!api) {
    add(`${label}: floating window NOT SUPPORTED in this browser`)
    return
  }
  try {
    const pip = await api.requestWindow({ width: 260, height: 200 })
    fillPiP(pip, withGameButton)
    add(`${label}: floating window OPENED`)
  } catch (e) {
    const err = e as Error
    add(`${label}: floating window FAILED (${err.name}: ${err.message})`)
  }
}

function tryA() {
  openGame('A (game first)')
  void openPiP('A (game first)')
}

function tryB() {
  const p = openPiP('B (window first)')
  openGame('B (window first)')
  void p
}

async function armAuto() {
  // Auto mode needs the mic to be in use. We only hold it; nothing is
  // recorded or sent anywhere.
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true })
    add('D: microphone ON (needed for auto mode)')
  } catch (e) {
    add(`D: microphone REFUSED (${(e as Error).name})`)
    return
  }
  try {
    // "enterpictureinpicture" is newer than TypeScript's built-in list, hence the cast.
    navigator.mediaSession.setActionHandler('enterpictureinpicture' as MediaSessionAction, () => {
      void openPiP('D (auto on tab switch)')
    })
    add("D: auto mode ready. Now click 'D step 2'.")
  } catch {
    add('D: auto mode NOT SUPPORTED in this browser')
  }
}
</script>

<template>
  <main class="mx-auto flex max-w-xl flex-col gap-4 p-8">
    <h1 class="text-2xl font-semibold">Floating window test</h1>
    <p class="text-sm text-zinc-600">
      Close any open floating window and game tab before each try. Then tell Claude which lines say
      OPENED or BLOCKED, and your browser name.
    </p>
    <button class="rounded-lg bg-blue-600 p-3 text-white" @click="tryA">
      A: One click, game tab first
    </button>
    <button class="rounded-lg bg-blue-600 p-3 text-white" @click="tryB">
      B: One click, floating window first
    </button>
    <button class="rounded-lg bg-zinc-700 p-3 text-white" @click="openPiP('C (two clicks)', true)">
      C: Two clicks (open game from inside the floating window)
    </button>
    <button class="rounded-lg bg-emerald-700 p-3 text-white" @click="armAuto">
      D step 1: Turn on mic + auto mode (do once)
    </button>
    <button class="rounded-lg bg-emerald-600 p-3 text-white" @click="openGame('D (auto on tab switch)')">
      D step 2: Open game (floating window should appear by itself)
    </button>
    <ul class="rounded-lg bg-zinc-100 p-3 font-mono text-xs">
      <li v-if="log.length === 0">No results yet.</li>
      <li v-for="(line, i) in log" :key="i">{{ line }}</li>
    </ul>
  </main>
</template>
