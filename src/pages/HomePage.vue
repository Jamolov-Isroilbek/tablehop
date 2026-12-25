<script setup lang="ts">
// The main screen: "your table" on the left, all tables on the right.
// Tables are real (useTables asks our server every few seconds) and so is
// voice: sitting at a table joins that table's LiveKit room.
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import YourTablePanel from '../components/YourTablePanel.vue'
import TablesGrid from '../components/TablesGrid.vue'
import StartTableDialog from '../components/StartTableDialog.vue'
import FloatingVoice from '../components/FloatingVoice.vue'
import GameInPage from '../components/GameInPage.vue'
import { gameUrl, canEmbed } from '../data/games'
import { useTables } from '../tables/useTables'
import { useVoiceRoom } from '../voice/useVoiceRoom'
import { useFloatingWindow } from '../voice/useFloatingWindow'

const voice = useVoiceRoom()
const tablesApi = useTables()
const floating = useFloatingWindow()
const myName = `Guest ${Math.floor(Math.random() * 1000)}` // real names: #5

const currentTableId = ref<string | null>(null)
// The table I started, with the key that lets me delete it. Only kept in
// this page, so a reload forgets it (see bug #20).
const myTable = ref<{ id: string; hostKey: string } | null>(null)
const creating = ref(false)
const playingHere = ref(false) // the game is shown inside this page (phones)
const actionError = ref('') // start/delete failed

// The list we show. At my own table, use the live voice list (instant)
// instead of the server list (up to 5 s old).
const shownTables = computed(() =>
  tablesApi.tables.value.map((t) =>
    t.id === currentTableId.value && voice.status.value === 'connected'
      ? { ...t, people: voice.people.value.map((p) => p.name) }
      : t,
  ),
)
const currentTable = computed(() => shownTables.value.find((t) => t.id === currentTableId.value) ?? null)
const currentGameUrl = computed(() => (currentTable.value ? gameUrl(currentTable.value) : null))
const currentCanEmbed = computed(() => (currentTable.value ? canEmbed(currentTable.value) : false))

// If my table is gone (deleted by its creator, or closed) and voice has
// disconnected, I'm no longer seated.
watch([tablesApi.tables, voice.status], () => {
  const id = currentTableId.value
  if (id && voice.status.value === 'idle' && !tablesApi.tables.value.some((t) => t.id === id)) {
    currentTableId.value = null
    floating.close()
    playingHere.value = false
  }
})

// Join game. With a floating window (desktop Chrome/Firefox): open it, and
// its "Open game" button opens the game (2 clicks). Without (phones, Safari):
// show the game inside this page, so the mic keeps working; if the game
// doesn't allow that, open it in a new tab (voice may pause on phones).
async function joinGame() {
  const url = currentGameUrl.value
  if (!url || !currentTable.value) return
  if (!floating.supported) {
    if (currentCanEmbed.value) playingHere.value = true
    else window.open(url, '_blank')
    return
  }
  try {
    await floating.open(FloatingVoice, {
      game: currentTable.value.game,
      voice,
      onOpenGame: () => window.open(url, '_blank'),
      onBack: () => {
        window.focus() // some browsers ignore this; then switch tabs by hand
        floating.close()
      },
    })
  } catch {
    window.open(url, '_blank') // the browser refused the window: open the game at least
  }
}

async function sitDown(tableId: string) {
  floating.close() // a new table means a new game
  playingHere.value = false
  await voice.leave() // leave the old table first (Switch)
  currentTableId.value = tableId
  await voice.join(tableId, myName)
}

async function leaveTable() {
  floating.close()
  playingHere.value = false
  await voice.leave()
  currentTableId.value = null
}

async function startTable(game: string, link?: string) {
  creating.value = false
  actionError.value = ''
  try {
    myTable.value = await tablesApi.create(game, myName, link)
    await sitDown(myTable.value.id)
  } catch (e) {
    actionError.value = (e as Error).message
  }
}

async function deleteMyTable() {
  if (!myTable.value) return
  actionError.value = ''
  try {
    await tablesApi.remove(myTable.value.id, myTable.value.hostKey) // also disconnects everyone
    await leaveTable()
    myTable.value = null
  } catch (e) {
    actionError.value = (e as Error).message
  }
}

onBeforeUnmount(() => {
  floating.close()
  void voice.leave()
})
</script>

<template>
  <div class="layout">
    <YourTablePanel
      class="side"
      :my-name="myName"
      :table="currentTable"
      :is-host="currentTableId !== null && currentTableId === myTable?.id"
      :people="voice.people.value"
      :voice-status="voice.status.value"
      :voice-error="voice.error.value"
      :muted="voice.muted.value"
      :can-play-audio="voice.canPlayAudio.value"
      :game-url="currentGameUrl"
      :floating-supported="floating.supported"
      :can-embed="currentCanEmbed"
      @create="creating = true"
      @toggle-mute="voice.toggleMute"
      @leave="leaveTable"
      @delete-table="deleteMyTable"
      @enable-audio="voice.enableAudio"
      @join-game="joinGame"
    />
    <TablesGrid
      class="main"
      :tables="shownTables"
      :current-table-id="currentTableId"
      :loading="tablesApi.loading.value"
      :error="actionError || tablesApi.error.value"
      @sit="sitDown"
      @create="creating = true"
    />
    <StartTableDialog v-if="creating" @close="creating = false" @start="startTable" />
    <GameInPage
      v-if="playingHere && currentTable && currentGameUrl"
      :game="currentTable.game"
      :url="currentGameUrl"
      :people="voice.people.value"
      :muted="voice.muted.value"
      @toggle-mute="voice.toggleMute"
      @back="playingHere = false"
    />
  </div>
</template>

<style scoped>
/* Two columns on wide screens: 300px side column + the rest. */
.layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 300px 1fr;
}

/* Narrow screens (phones): side column on top, tables below. */
@media (max-width: 760px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .side {
    border-right: 0;
    border-bottom: 1px solid var(--color-border);
  }
}
</style>
