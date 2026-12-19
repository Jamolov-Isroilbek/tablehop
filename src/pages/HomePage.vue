<script setup lang="ts">
import VoiceTable from '../components/VoiceTable.vue'
</script>

<template>
  <main class="home">
    <h1 class="title">Tablehop</h1>
    <p class="subtitle">Voice tables for web games. Work in progress.</p>
    <VoiceTable />
  </main>
</template>

<style scoped>
/* "scoped": these rules only apply inside this component. */
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-8);
}

.title {
  margin: 0;
  font-size: 30px;
  font-weight: 600;
}

.subtitle {
  margin: 0;
  color: var(--color-muted);
}
</style>
