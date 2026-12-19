<script setup lang="ts">
// A simple voice table: join, see who's there (ring = talking), mute, leave.
// For M1 everyone joins the same fixed table, "test-table".
import { ref, onBeforeUnmount } from 'vue'
import { useVoiceRoom } from '../voice/useVoiceRoom'

const { people, status, error, muted, canPlayAudio, join, enableAudio, toggleMute, leave } =
  useVoiceRoom()
const myName = ref(`Guest ${Math.floor(Math.random() * 1000)}`)

onBeforeUnmount(leave)
</script>

<template>
  <section class="table">
    <h2 class="heading">Test table</h2>

    <form v-if="status !== 'connected'" class="join" @submit.prevent="join('test-table', myName)">
      <input v-model="myName" class="name" maxlength="40" aria-label="Your name" />
      <button class="btn primary" :disabled="status === 'connecting'">
        {{ status === 'connecting' ? 'Joining…' : 'Join voice' }}
      </button>
    </form>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="status === 'connected'">
      <button v-if="!canPlayAudio" class="btn primary" @click="enableAudio">
        Tap to enable sound
      </button>
      <ul class="people">
        <li v-for="p in people" :key="p.id" class="person">
          <span class="avatar" :class="{ talking: p.isTalking }">{{ p.name.charAt(0) }}</span>
          <span>{{ p.name }}{{ p.isMe ? ' (you)' : '' }}</span>
          <span v-if="p.isMuted" class="muted-tag">muted</span>
        </li>
      </ul>
      <div class="actions">
        <button class="btn" @click="toggleMute">{{ muted ? 'Unmute' : 'Mute' }}</button>
        <button class="btn" @click="leave">Leave</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.table {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  border: 1px solid #e4e4e7;
  border-radius: var(--radius);
}

.heading {
  margin: 0;
  font-size: 18px;
}

.join,
.actions {
  display: flex;
  gap: var(--space-2);
}

.name {
  flex: 1;
  padding: var(--space-2) var(--space-3);
  border: 1px solid #d4d4d8;
  border-radius: var(--radius);
  font: inherit;
}

.btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid #d4d4d8;
  border-radius: var(--radius);
  background: white;
  font: inherit;
  cursor: pointer;
}

.btn.primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.btn:disabled {
  opacity: 0.6;
}

.error {
  margin: 0;
  color: #dc2626;
}

.people {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.person {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #e4e4e7;
  font-weight: 600;
  /* the "talking ring": a green outline while someone speaks */
  outline: 3px solid transparent;
  outline-offset: 2px;
  transition: outline-color 0.15s;
}

.avatar.talking {
  outline-color: #16a34a;
}

.muted-tag {
  font-size: 12px;
  color: var(--color-muted);
}
</style>
