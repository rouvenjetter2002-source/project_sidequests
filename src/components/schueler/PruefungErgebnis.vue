<script setup lang="ts">
/* Die korrigierte Prüfung: Punkte, eigene Antworten, Lösungen und Kommentare der Lehrperson. Keine Note. */
import { computed } from 'vue'
import { loesungText, punkteMax, punkteSumme, zielStand, ZIEL_ZEICHEN, type PruefungBlatt } from '../../api'
import PruefungAufgabe from './PruefungAufgabe.vue'
import TermText from './TermText.vue'

const props = defineProps<{ blatt: PruefungBlatt }>()
const summe = computed(() => punkteSumme(props.blatt.punkte))
const max = computed(() => punkteMax(props.blatt.fragen))
const staende = computed(() => props.blatt.fragen.map((f, i) => zielStand(props.blatt.punkte[i] ?? 0, f.punkte)))
const ZIEL_TEXT = { ganz: 'erreicht', halb: 'teilweise', null: 'noch nicht' }
</script>

<template>
  <div class="pe">
    <header class="pe__kopf">
      <h1>{{ blatt.titel }}</h1>
      <p class="pe__summe"><b>{{ summe }}</b> von {{ max }} Punkten</p>
    </header>
    <p v-if="blatt.kommentare.gesamt" class="pe__kommentar pe__kommentar--gesamt"><b>Deine Lehrperson:</b> {{ blatt.kommentare.gesamt }}</p>
    <section class="pe__ziele" aria-label="Deine Lernziele">
      <h2>{{ staende.filter((s) => s === 'ganz').length }} von {{ staende.length }} Lernzielen erreicht</h2>
      <ol><li v-for="(f, i) in blatt.fragen" :key="i" :class="`pe__urteil--${staende[i]}`"><span aria-hidden="true">{{ ZIEL_ZEICHEN[staende[i]] }}</span><b>{{ f.titel }}</b><small>{{ ZIEL_TEXT[staende[i]] }}</small></li></ol>
    </section>
    <article v-for="(f, i) in blatt.fragen" :key="i" class="pe__frage">
      <h2>{{ i + 1 }}. {{ f.titel }}</h2>
      <PruefungAufgabe :aufgabe="f" :model-value="blatt.antworten[i] ?? ''" nur-lesen :richtig="blatt.loesungen[i].art === 'mehrfach' ? blatt.loesungen[i].richtig : undefined">
        <p class="pe__urteil" :class="`pe__urteil--${staende[i]}`">
          <span aria-hidden="true">{{ ZIEL_ZEICHEN[staende[i]] }}</span>
          {{ blatt.punkte[i] ?? 0 }} von {{ f.punkte }} {{ f.punkte === 1 ? 'Punkt' : 'Punkten' }}
        </p>
        <template v-if="staende[i] !== 'ganz'">
          <p v-if="f.art !== 'mehrfach'" class="pe__loesung">Lösung: <b><TermText :text="loesungText(blatt.loesungen[i])" /></b></p>
          <p v-if="blatt.loesungen[i].weg && f.art !== 'text'" class="pe__loesung">So geht es: <TermText :text="blatt.loesungen[i].weg!" /></p>
        </template>
        <p v-if="blatt.kommentare[i]" class="pe__kommentar"><b>Deine Lehrperson:</b> {{ blatt.kommentare[i] }}</p>
      </PruefungAufgabe>
    </article>
  </div>
</template>

<style scoped>
.pe { display: flex; flex-direction: column; gap: 20px; }
.pe__kopf { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 20px; }
h1, h2, p { margin: 0; }
h1 { font-size: 30px; }
h2 { font-size: 22px; color: var(--aufg-gold-text); }
.pe__summe { font-size: 22px; }
.pe__summe b { font-size: 34px; }
.pe__frage { display: flex; flex-direction: column; gap: 18px; padding: 20px 24px; border: 1px solid var(--aufg-chip-rand); border-radius: var(--radius-kachel); background: var(--aufg-zweit-flaeche); }
.pe__ziele { display: grid; gap: 12px; }
.pe__ziele ol { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.pe__ziele li { display: flex; align-items: center; gap: 10px; font-size: 19px; line-height: 1.25; }
.pe__ziele li b { flex: 1; min-width: 0; font-weight: 600; }
.pe__ziele li small { font-size: 16px; color: var(--aufg-text-leise); }
.pe__urteil { font-size: 19px; font-weight: 700; }
.pe__urteil span, .pe__ziele li > span { flex: none; display: inline-grid; place-items: center; width: 28px; height: 28px; margin-right: 6px; border-radius: 50%; color: var(--aufg-frage-text); background: var(--aufg-falsch); }
.pe__urteil--ganz span { background: var(--aufg-richtig); }
.pe__urteil--halb span { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.pe__loesung { font-size: 20px; }
.pe__kommentar { padding: 10px 14px; border-radius: 12px; border: var(--st-rand) solid var(--st-hinweis-rand); background: var(--st-hinweis-flaeche); color: var(--st-hinweis-text); font-size: 19px; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
@media (max-width: 760px) { .pe__frage { padding: 14px; } h1 { font-size: 25px; } }
</style>
