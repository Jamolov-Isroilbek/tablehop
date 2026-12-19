<script setup lang="ts">
// The main screen: "your table" on the left, all tables on the right.
// Tables are fake for now (#6); voice is real: sitting at a table joins a
// LiveKit room named after that table, so two people at the same table hear
// each other.
import { ref, computed, onBeforeUnmount } from 'vue'
import YourTablePanel from '../components/YourTablePanel.vue'
import TablesGrid from '../components/TablesGrid.vue'
import StartTableDialog from '../components/StartTableDialog.vue'
import { fakeTables, type Table } from '../data/fakeTables'
import { useVoiceRoom } from '../voice/useVoiceRoom'

const voice = useVoiceRoom()
const myName = `Guest ${Math.floor(Math.random() * 1000)}` // real names: #5

const tables = ref<Table[]>([...fakeTables])
const currentTableId = ref<string | null>(null)
const myTableId = ref<string | null>(null) // the table I started, if any
const creating = ref(false)

const currentTable = computed(() => tables.value.find((t) => t.id === currentTableId.value) ?? null)

async function sitDown(tableId: string) {
  await voice.leave() // leave the old table first (Switch)
  currentTableId.value = tableId
  await voice.join(`table-${tableId}`, myName)
}

async function leaveTable() {
  await voice.leave()
  currentTableId.value = null
}

async function startTable(game: string) {
  creating.value = false
  const id = `mine-${Date.now()}`
  tables.value.unshift({ id, game, vibe: 'New table', host: myName, people: [], maxSeats: 6 })
  myTableId.value = id
  await sitDown(id)
}

async function deleteMyTable() {
  await leaveTable()
  tables.value = tables.value.filter((t) => t.id !== myTableId.value)
  myTableId.value = null
}

onBeforeUnmount(voice.leave)
</script>

<template>
  <div class="layout">
    <YourTablePanel
      class="side"
      :my-name="myName"
      :table="currentTable"
      :is-host="currentTableId !== null && currentTableId === myTableId"
      :people="voice.people.value"
      :voice-status="voice.status.value"
      :voice-error="voice.error.value"
      :muted="voice.muted.value"
      :can-play-audio="voice.canPlayAudio.value"
      @create="creating = true"
      @toggle-mute="voice.toggleMute"
      @leave="leaveTable"
      @delete-table="deleteMyTable"
      @enable-audio="voice.enableAudio"
    />
    <TablesGrid
      class="main"
      :tables="tables"
      :current-table-id="currentTableId"
      @sit="sitDown"
      @create="creating = true"
    />
    <StartTableDialog v-if="creating" @close="creating = false" @start="startTable" />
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
