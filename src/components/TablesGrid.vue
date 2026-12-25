<script setup lang="ts">
// The main area: heading, "+ Start a table", and a grid of all tables.
import TableCard from './TableCard.vue'
import type { Table } from '../tables/useTables'

defineProps<{ tables: Table[]; currentTableId: string | null; loading: boolean; error: string }>()
const emit = defineEmits<{ sit: [tableId: string]; create: [] }>()
</script>

<template>
  <section class="area">
    <header class="head">
      <div>
        <h1 class="title">All tables</h1>
        <p v-if="loading" class="sub">Loading tables…</p>
        <p v-else class="sub">
          {{ tables.length === 1 ? '1 table' : `${tables.length} tables` }} · each game is set by whoever started the
          table
        </p>
        <p v-if="error" class="error">{{ error }}</p>
      </div>
      <button class="create" @click="emit('create')">+ Start a table</button>
    </header>

    <div class="grid">
      <TableCard
        v-for="t in tables"
        :key="t.id"
        :table="t"
        :is-here="t.id === currentTableId"
        :is-seated-elsewhere="currentTableId !== null && t.id !== currentTableId"
        @sit="emit('sit', t.id)"
      />
      <!-- Always one more tile: invites people to start their own table. -->
      <div class="new-tile">
        <button class="new-btn" @click="emit('create')">Start a new table</button>
        <span class="new-text">Pick any game, others can join</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.area {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 26px 28px;
  min-width: 0;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.title {
  margin: 0 0 var(--space-1);
  font-size: 26px;
  letter-spacing: -0.02em;
}

.sub {
  margin: 0;
  font-size: 14px;
  color: var(--color-muted);
}

.error {
  margin: var(--space-1) 0 0;
  font-size: 14px;
  color: var(--color-red);
}

.create {
  height: 44px;
  padding: 0 18px;
  border: 1px solid #dad8d2;
  border-radius: var(--radius);
  background: var(--color-surface);
  font-size: 14px;
  font-weight: 600;
}

/* As many columns as fit, each at least 280px wide. */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.new-tile {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 2px dashed #cfccc5;
  border-radius: 16px;
}

.new-btn {
  height: 48px;
  padding: 0 22px;
  border: 0;
  border-radius: var(--radius);
  background: var(--color-text);
  color: white;
  font-size: 15px;
  font-weight: 600;
}

.new-text {
  font-size: 14px;
  color: var(--color-muted);
}
</style>
