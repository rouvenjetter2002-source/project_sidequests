<script setup lang="ts">
/* Live-Quiz: Läuft eines für die Klasse, kommt das Kind hier hinein. Nur für angemeldete Kinder, Beispiel-Kinder haben keine Klasse.
   Fällt die Verbindung kurz aus, wird weitergefragt. */
import { ECHTES_KIND_ID, quizAktiv, type QuizAktiv } from '../../api'
import { useAbfrage } from '../../composables/abfrage'
import { testSchuelerId } from '../../composables/testSchueler'

const { stand: quiz } = useAbfrage<QuizAktiv | null>(async () => (testSchuelerId.value === ECHTES_KIND_ID ? quizAktiv() : null), 3000)
</script>

<template>
  <RouterLink v-if="quiz" :to="`/schueler/quiz/${quiz.id}`" class="quiz-banner">
    <span class="quiz-banner__titel">Live-Quiz läuft: {{ quiz.thema }}</span>
    <span class="quiz-banner__knopf">Mitmachen</span>
  </RouterLink>
</template>

<style scoped>
.quiz-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  border-radius: var(--stein-radius);
  background: var(--aufg-knopf-flaeche);
  box-shadow: var(--aufg-knopf-schatten);
  color: var(--aufg-knopf-text);
  font-size: 22px;
  font-weight: 700;
  text-decoration: none;
}

.quiz-banner__knopf {
  flex: none;
  padding: 8px 18px;
  border-radius: 10px;
  background: var(--aufg-knopf-text);
  color: var(--aufg-frage-text);
}
</style>
