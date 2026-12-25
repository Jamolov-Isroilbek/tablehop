<script setup lang="ts">
// The left column: "your table". Not seated → invite to pick or start a
// table. Seated → game, Join game, real voice people, Mute, Leave, Delete.
import { colorFor, initials } from '../data/people'
import type { Table } from '../tables/useTables'
import type { Person } from '../voice/useVoiceRoom'

defineProps<{
  myName: string
  table: Table | null // the table I'm seated at, or null
  isHost: boolean // I started this table
  people: Person[] // real people in the voice room
  voiceStatus: 'idle' | 'connecting' | 'connected' | 'error'
  voiceError: string
  muted: boolean
  canPlayAudio: boolean
  gameUrl: string | null // the game's website, if we know it
  floatingSupported: boolean // this browser can show the floating voice window
  canEmbed: boolean // the game can be shown inside our page
}>()
const emit = defineEmits<{
  create: []
  toggleMute: []
  leave: []
  deleteTable: []
  enableAudio: []
  joinGame: []
}>()
</script>

<template>
  <aside class="panel">
    <div class="brand">
      <span class="logo">tablehop</span>
      <span class="me">{{ myName }}</span>
    </div>

    <!-- Not seated -->
    <div v-if="!table" class="empty">
      <p class="empty-title">You're not at a table yet</p>
      <p class="empty-text">Pick a table from the list, or start your own with any game.</p>
      <button class="btn dark" @click="emit('create')">Start a table</button>
    </div>

    <!-- Seated -->
    <template v-else>
      <p class="label">
        Your table ·
        {{ voiceStatus === 'connected' ? 'voice on' : voiceStatus === 'connecting' ? 'connecting…' : 'voice off' }}
      </p>
      <div>
        <h2 class="game">{{ table.game }}</h2>
        <p class="meta">Started by {{ isHost ? 'you' : table.host }}</p>
      </div>

      <button class="btn primary big" :disabled="!gameUrl" @click="emit('joinGame')">Join game</button>
      <p v-if="!gameUrl" class="hint">No link for this game yet (#14).</p>
      <p v-else-if="floatingSupported" class="hint">
        Opens a small voice window. Click "Open game" in it to start playing.
      </p>
      <p v-else-if="canEmbed" class="hint">Opens {{ table.game }} right here, with voice on top.</p>
      <p v-else class="hint">
        Opens {{ table.game }} in a new tab. On phones, voice may pause while you're in that tab.
      </p>

      <p v-if="voiceError" class="error">{{ voiceError }}</p>
      <button v-if="!canPlayAudio" class="btn primary" @click="emit('enableAudio')">Tap to enable sound</button>

      <ul class="people">
        <li v-for="p in people" :key="p.id" class="person" :class="{ talking: p.isTalking }">
          <span class="avatar" :style="{ background: colorFor(p.name) }">{{ initials(p.name) }}</span>
          <span class="name">{{ p.isMe ? 'You' : p.name }}</span>
          <span class="tag">{{ p.isMuted ? 'muted' : p.isTalking ? 'talking' : '' }}</span>
        </li>
      </ul>

      <div class="actions">
        <div class="row">
          <button class="btn" :class="{ 'muted-on': muted }" @click="emit('toggleMute')">
            {{ muted ? 'Unmute' : 'Mute' }}
          </button>
          <button class="btn danger" @click="emit('leave')">Leave</button>
        </div>
        <button v-if="isHost" class="btn outline-danger" @click="emit('deleteTable')">Delete my table</button>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 22px;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
}

.brand {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.me {
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--color-soft);
  font-size: 12px;
  font-weight: 600;
}

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
  text-align: center;
  color: var(--color-muted);
}

.empty-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--color-text);
}

.empty-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.label {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-green);
}

.game {
  margin: 0;
  font-size: 26px;
  letter-spacing: -0.02em;
}

.meta,
.hint {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--color-muted);
}

.hint {
  margin-top: -8px;
  font-size: 12px;
}

.error {
  margin: 0;
  color: var(--color-red);
  font-size: 13px;
}

.people {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: 10px;
}

.person.talking {
  background: #eef6f1;
}

.avatar {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: white;
  font-size: 12px;
  font-weight: 600;
  transition: box-shadow 0.15s;
}

/* the "talking ring" */
.person.talking .avatar {
  box-shadow:
    0 0 0 2px white,
    0 0 0 4px var(--color-green);
}

.name {
  flex: 1;
  font-size: 14px;
}

.tag {
  font-size: 11px;
  color: var(--color-muted);
}

.actions {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.row {
  display: flex;
  gap: var(--space-2);
}

.btn {
  flex: 1;
  height: 46px;
  border: 0;
  border-radius: var(--radius);
  background: var(--color-soft);
  font-size: 14px;
  font-weight: 600;
}

.btn.dark {
  flex: none;
  height: 48px;
  background: var(--color-text);
  color: white;
  font-size: 15px;
}

.btn.primary {
  flex: none;
  background: var(--color-primary);
  color: white;
}

.btn.big {
  height: 56px;
  border-radius: 14px;
  font-size: 17px;
}

.btn.muted-on {
  background: #fce9e7;
}

.btn.danger {
  background: var(--color-red);
  color: white;
}

.btn.outline-danger {
  flex: none;
  height: 40px;
  border: 1px solid #dad8d2;
  background: var(--color-surface);
  color: var(--color-red);
  font-size: 13px;
}
</style>
