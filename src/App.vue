<script setup lang="ts">
import HomePage from './pages/HomePage.vue'
import PipTestPage from './pages/PipTestPage.vue' // TEMPORARY test page (#10)

// TEMPORARY: /pip-test shows the floating window test page, everything else the app.
const isPipTest = window.location.pathname === '/pip-test'
</script>

<template>
  <PipTestPage v-if="isPipTest" />
  <HomePage v-else />
</template>
