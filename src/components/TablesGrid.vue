<script setup lang="ts">
// The main area: heading, "+ Start a table", and a grid of all tables.
import TableCard from './TableCard.vue'
import type { Table } from '../data/fakeTables'

defineProps<{ tables: Table[]; currentTableId: string | null }>()
const emit = defineEmits<{ sit: [tableId: string]; create: [] }>()
</script>

<template>
  <section class="area">
    <header class="head">
      <div>
        <h1 class="title">All tables</h1>
        <p class="sub">{{ tables.length }} tables · each game is set by whoever started the table</p>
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

.create {
  height: 44px;
  padding: 0 18px;
  border: 1px solid #dad8d2;
  border-radius: var(--radius);
  background: var(--color-surface);
  font-size: 14px;
  font-weight: 600;
}

/* As many columns as fit, each at least 240px wide. */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}
</style>
