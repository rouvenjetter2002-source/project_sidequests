<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import HubQuizStart from './HubQuizStart.vue'
const route = useRoute()
const Editor = defineAsyncComponent(() => import('./HubQuizEditor.vue'))
const LiveQuiz = defineAsyncComponent(() => import('./HubLiveQuizPage.vue'))
</script>

<template>
  <Editor v-if="route.query.editor" :key="String(route.query.editor)" :thema-id="String(route.query.editor)" />
  <LiveQuiz v-else-if="route.query.quiz || route.query.thema || route.query.kurs || route.query.auswahl" />
  <HubQuizStart v-else />
</template>
