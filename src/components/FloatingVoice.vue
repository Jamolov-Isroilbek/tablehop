<script setup lang="ts">
// What the floating voice window shows: the game, who is talking, Mute,
// "Open game" and "Back to tables". It lives in its own little window
// (see useFloatingWindow.ts) but uses the same voice state as the main page.
import { personColors } from '../data/games'
import type { useVoiceRoom } from '../voice/useVoiceRoom'

defineProps<{
  game: string
  voice: ReturnType<typeof useVoiceRoom> // the same voice connection as the main page
  onOpenGame: () => void
  onBack: () => void
}>()
</script>

<template>
  <div class="float">
    <p class="game">{{ game }}</p>

    <ul class="people">
      <li v-for="(p, i) in voice.people.value" :key="p.id" class="person" :class="{ talking: p.isTalking }">
        <span class="avatar" :style="{ background: personColors[i % personColors.length] }">{{
          p.name.charAt(0)
        }}</span>
        <span class="name">{{ p.isMe ? 'You' : p.name }}</span>
        <span class="tag">{{ p.isMuted ? 'muted' : '' }}</span>
      </li>
    </ul>

    <button class="btn primary" @click="onOpenGame">Open game</button>
    <div class="row">
      <button class="btn" :class="{ 'muted-on': voice.muted.value }" @click="voice.toggleMute">
        {{ voice.muted.value ? 'Unmute' : 'Mute' }}
      </button>
      <button class="btn" @click="onBack">Back to tables</button>
    </div>
  </div>
</template>

<style scoped>
.float {
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  background: var(--color-bg);
  font-family: var(--font);
}

.game {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.people {
  flex: 1;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.person {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.avatar {
  width: 28px;
  height: 28px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: white;
  font-size: 12px;
  font-weight: 600;
}

/* green ring while someone talks */
.talking .avatar {
  box-shadow: 0 0 0 3px var(--color-green);
}

.name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tag {
  font-size: 12px;
  color: var(--color-muted);
}

.row {
  display: flex;
  gap: 8px;
}

.btn {
  flex: 1;
  height: 40px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface);
  font-size: 14px;
  font-weight: 600;
}

.btn.primary {
  flex: none;
  height: 44px;
  border: 0;
  background: var(--color-primary);
  color: white;
}

.btn.muted-on {
  background: var(--color-red);
  border-color: var(--color-red);
  color: white;
}
</style>
