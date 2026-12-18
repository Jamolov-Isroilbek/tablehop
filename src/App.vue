<script setup lang="ts">
// No router yet: we only have two pages, so we pick one by the URL path.
// vercel.json sends every path to index.html, so /pip-test works too.
import HomePage from './pages/HomePage.vue'
import PipTestPage from './pages/PipTestPage.vue'

const isPipTest = window.location.pathname === '/pip-test'
</script>

<template>
  <PipTestPage v-if="isPipTest" />
  <HomePage v-else />
</template>
