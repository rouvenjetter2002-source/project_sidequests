<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import HubQuizStart from './HubQuizStart.vue'
const route = useRoute()
const LiveQuiz = defineAsyncComponent(() => import('./HubLiveQuizPage.vue'))
</script>

<template>
  <LiveQuiz v-if="route.query.quiz || route.query.thema || route.query.kurs || route.query.auswahl" />
  <HubQuizStart v-else />
</template>
