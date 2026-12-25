<script setup lang="ts">
// "Start a table" pop-up: pick a game, or paste any game link.
// Picking a game or pasting a link starts a real table (see api/tables.ts).
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gameChoices, cleanLink, shortDomain } from '../data/games'

const emit = defineEmits<{ close: []; start: [game: string, link?: string] }>()
const link = ref('')
const linkError = ref('')

// A pasted link: the table is named after its domain, e.g. "skribbl.io".
function startWithLink() {
  const url = cleanLink(link.value)
  if (!url) {
    linkError.value = 'Please paste a full game link, like https://skribbl.io'
    return
  }
  emit('start', shortDomain(url), url)
}

// Close with the Escape key.
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <!-- Clicking the dark backdrop (but not the box) closes it. -->
  <div class="backdrop" @click.self="emit('close')">
    <div class="box" role="dialog" aria-modal="true" aria-labelledby="start-title">
      <div class="head">
        <h2 id="start-title" class="title">Start a table</h2>
        <button class="close" aria-label="Close" @click="emit('close')">×</button>
      </div>
      <p class="sub">Pick the game. It stays fixed for this table; anyone can join.</p>

      <div class="choices">
        <button v-for="g in gameChoices" :key="g.name" class="choice" @click="emit('start', g.name)">
          <span class="letter" :style="{ background: g.color }">{{ g.letter }}</span>
          <span class="text">
            <span class="name">{{ g.name }}</span>
            <span class="desc">{{ g.description }}</span>
          </span>
        </button>
      </div>

      <form class="link" @submit.prevent="startWithLink">
        <input v-model="link" class="input" placeholder="Or paste any game link…" aria-label="Game link" />
        <button class="start">Start</button>
      </form>
      <p v-if="linkError" class="error">{{ linkError }}</p>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(25, 25, 25, 0.45);
  display: grid;
  place-items: center;
  padding: var(--space-4);
}

.box {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 28px;
  background: var(--color-surface);
  border-radius: 20px;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  margin: 0;
  font-size: 22px;
}

.close {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: var(--color-soft);
  font-size: 18px;
  font-weight: 600;
}

.sub {
  margin: 0;
  font-size: 14px;
  color: var(--color-muted);
}

.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.choice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: var(--space-3);
  text-align: left;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

.letter {
  width: 32px;
  height: 32px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: white;
  font-weight: 700;
}

.text {
  display: flex;
  flex-direction: column;
}

.name {
  font-size: 14px;
  font-weight: 600;
}

.desc {
  font-size: 12px;
  color: var(--color-muted);
}

.error {
  margin: 0;
  font-size: 14px;
  color: var(--color-red);
}

.link {
  display: flex;
  gap: var(--space-2);
}

.input {
  flex: 1;
  height: 44px;
  padding: 0 var(--space-3);
  border: 1px solid #dad8d2;
  border-radius: var(--radius);
}

.start {
  height: 44px;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius);
  background: var(--color-primary);
  color: white;
  font-weight: 600;
}
</style>
