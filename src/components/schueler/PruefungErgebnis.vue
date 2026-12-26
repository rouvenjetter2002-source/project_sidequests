<script setup lang="ts">
/* Die korrigierte Prüfung: Punkte, eigene Antworten, Lösungen und Kommentare der Lehrperson. Keine Note. */
import { computed } from 'vue'
import { loesungText, punkteMax, punkteSumme, punkteText, teilKennung, type PruefungBlatt } from '../../api'
import PruefungTeilFeld from './PruefungTeilFeld.vue'
import TermText from './TermText.vue'

const props = defineProps<{ blatt: PruefungBlatt }>()
const summe = computed(() => punkteSumme(props.blatt.punkte))
const max = computed(() => punkteMax(props.blatt.fragen))
const stand = (punkte: number, von: number) => (punkte >= von ? 'ganz' : punkte > 0 ? 'halb' : 'null')
const gleichesBild = (i: number, j: number) => j > 0 && JSON.stringify(props.blatt.fragen[i].teile[j].quadrate) === JSON.stringify(props.blatt.fragen[i].teile[j - 1].quadrate)
</script>

<template>
  <div class="pe">
    <header class="pe__kopf">
      <h1>{{ blatt.titel }}</h1>
      <p class="pe__summe"><b>{{ summe }}</b> von {{ punkteText(max) }}</p>
    </header>
    <p v-if="blatt.kommentare.gesamt" class="pe__kommentar pe__kommentar--gesamt"><b>Deine Lehrperson:</b> {{ blatt.kommentare.gesamt }}</p>
    <article v-for="(f, i) in blatt.fragen" :key="i" class="pe__frage">
      <h2>{{ i + 1 }}. {{ f.titel }}</h2>
      <PruefungTeilFeld v-for="(t, j) in f.teile" :key="j" :teil="t" :buchstabe="'abc'[j]" :model-value="blatt.antworten[teilKennung(i, j)] ?? ''" :ohne-bild="gleichesBild(i, j)" nur-lesen>
        <p class="pe__urteil" :class="`pe__urteil--${stand(blatt.punkte[teilKennung(i, j)] ?? 0, t.punkte)}`">
          <span aria-hidden="true">{{ { ganz: '✓', halb: '½', null: '✗' }[stand(blatt.punkte[teilKennung(i, j)] ?? 0, t.punkte)] }}</span>
          {{ blatt.punkte[teilKennung(i, j)] ?? 0 }} von {{ punkteText(t.punkte) }}
        </p>
        <p v-if="stand(blatt.punkte[teilKennung(i, j)] ?? 0, t.punkte) !== 'ganz'" class="pe__loesung">Lösung: <b><TermText :text="loesungText(blatt.loesungen[i][j])" /></b></p>
        <p v-if="blatt.kommentare[teilKennung(i, j)]" class="pe__kommentar"><b>Deine Lehrperson:</b> {{ blatt.kommentare[teilKennung(i, j)] }}</p>
      </PruefungTeilFeld>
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
.pe__urteil { font-size: 19px; font-weight: 700; }
.pe__urteil span { display: inline-grid; place-items: center; width: 28px; height: 28px; margin-right: 6px; border-radius: 50%; color: var(--aufg-frage-text); background: var(--aufg-falsch); }
.pe__urteil--ganz span { background: var(--aufg-richtig); }
.pe__urteil--halb span { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.pe__loesung { font-size: 20px; }
.pe__kommentar { padding: 10px 14px; border-radius: 12px; border: var(--st-rand) solid var(--st-hinweis-rand); background: var(--st-hinweis-flaeche); color: var(--st-hinweis-text); font-size: 19px; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
@media (max-width: 760px) { .pe__frage { padding: 14px; } h1 { font-size: 25px; } }
</style>
