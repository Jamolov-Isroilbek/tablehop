<script setup lang="ts">
// The game shown INSIDE Tablehop (full screen), with a thin voice bar on top.
// Used where there's no floating window (phones, Safari): if the game opened
// in another tab, the phone would pause our microphone. Staying on this page
// keeps voice working. Only for games that allow it (see games.ts).
import { colorFor, initials } from '../data/people'
import type { Person } from '../voice/useVoiceRoom'

defineProps<{
  game: string
  url: string
  people: Person[]
  muted: boolean
}>()
const emit = defineEmits<{ toggleMute: []; back: [] }>()
</script>

<template>
  <div class="overlay">
    <header class="bar">
      <button class="back" @click="emit('back')">← Tables</button>
      <div class="people" :aria-label="`${people.length} people`">
        <span
          v-for="p in people"
          :key="p.id"
          class="avatar"
          :class="{ talking: p.isTalking, muted: p.isMuted }"
          :title="p.name"
          :style="{ background: colorFor(p.name) }"
          >{{ initials(p.name) }}</span
        >
      </div>
      <button class="mute" :class="{ on: muted }" @click="emit('toggleMute')">{{ muted ? 'Unmute' : 'Mute' }}</button>
    </header>
    <!-- The game's own website. No microphone or camera is given to it. -->
    <iframe class="game" :src="url" :title="game" allow="fullscreen; autoplay; clipboard-write" />
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  background: var(--color-bg);
}

.bar {
  height: 52px;
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-2);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.people {
  flex: 1;
  display: flex;
  gap: 4px;
  overflow-x: auto;
}

.avatar {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: white;
  font-size: 11px;
  font-weight: 600;
}

/* green ring while someone talks, faded when muted */
.avatar.talking {
  box-shadow: 0 0 0 3px var(--color-green);
}

.avatar.muted {
  opacity: 0.5;
}

.back,
.mute {
  height: 38px;
  flex: none;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface);
  font-size: 14px;
  font-weight: 600;
}

.mute.on {
  background: var(--color-red);
  border-color: var(--color-red);
  color: white;
}

.game {
  flex: 1;
  width: 100%;
  border: 0;
}
</style>
