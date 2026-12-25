<script setup lang="ts">
// One table in the grid: game, who started it, seats, and a Sit down / Switch button.
import { computed } from 'vue'
import { personColors } from '../data/games'
import type { Table } from '../tables/useTables'

const props = defineProps<{
  table: Table
  isHere: boolean // I'm seated at this table
  isSeatedElsewhere: boolean // I'm seated at another table
}>()
const emit = defineEmits<{ sit: [] }>()

// Seated people (HomePage puts "You" in the list when I'm here), then empty seats.
const seated = computed(() => props.table.people)
const freeSeats = computed(() => Math.max(props.table.maxSeats - seated.value.length, 0))
const isFull = computed(() => !props.isHere && freeSeats.value === 0)

const status = computed(() => {
  if (props.isHere) return 'You are here'
  if (isFull.value) return 'Full'
  return freeSeats.value === 1 ? '1 seat free' : `${freeSeats.value} seats free`
})
// "Mira" → "MI", "Quiet Otter" → "QO"
function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts.length > 1 ? parts[0]![0]! + parts[1]![0]! : name.slice(0, 2)).toUpperCase()
}

const buttonLabel = computed(() => {
  if (props.isHere) return 'Seated'
  if (isFull.value) return 'Full'
  return props.isSeatedElsewhere ? 'Switch' : 'Sit down'
})
</script>

<template>
  <article class="card" :class="{ here: isHere }">
    <div class="top">
      <span class="game">{{ table.game }}</span>
      <span class="host">by {{ table.host }}</span>
    </div>

    <div class="seats" :aria-label="`${seated.length} of ${table.maxSeats} seats taken`">
      <span
        v-for="(name, i) in seated"
        :key="`${i}-${name}`"
        class="seat"
        :title="name"
        :style="{ background: personColors[i % personColors.length] }"
        >{{ initials(name) }}</span
      >
      <span v-for="n in freeSeats" :key="`free-${n}`" class="seat free" />
    </div>

    <div class="bottom">
      <span class="status" :class="{ 'status-here': isHere }">{{ status }}</span>
      <button class="sit" :disabled="isHere || isFull" @click="emit('sit')">{{ buttonLabel }}</button>
    </div>
  </article>
</template>

<style scoped>
.card {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
}

.card.here {
  background: var(--color-primary-soft);
  border: 2px solid var(--color-primary);
}

.top,
.bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-2);
}

.bottom {
  margin-top: auto; /* push to the bottom of the card */
}

.game {
  font-size: 20px;
  font-weight: 600;
}

.host,
.status {
  font-size: 14px;
  color: var(--color-muted);
}

.status-here {
  color: var(--color-green);
  font-weight: 600;
}

.seats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* round avatars with initials, like the earlier lobby prototype */
.seat {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: white;
  font-size: 13px;
  font-weight: 600;
}

.seat.free {
  border: 2px dashed #cfccc5;
}

.sit {
  height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  background: var(--color-primary);
  color: white;
  font-size: 15px;
  font-weight: 600;
}

.sit:disabled {
  background: var(--color-soft);
  color: var(--color-muted);
  opacity: 1;
}
</style>
