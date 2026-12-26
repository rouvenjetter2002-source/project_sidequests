<script setup lang="ts">
/* Projektanmeldung: ausfüllen und einreichen. Danach zeigt die Seite den Entscheid und das Blatt zum Ausdrucken. */
import { computed } from 'vue'
import { anmeldungPapier, blattText, vereinbarungFuer } from '../../api'
import { useProjekt } from '../../composables/projektBlatt'
import PuAnmeldungFormular from './PuAnmeldungFormular.vue'
import PuDruck from './PuDruck.vue'
import PuPapier from './PuPapier.vue'

const p = useProjekt()
const blatt = computed(() => p.value.blaetter.anmeldung)
const zeigt = computed(() => blatt.value?.stand === 'eingereicht' || blatt.value?.stand === 'genehmigt')
const genehmigt = computed(() => blatt.value?.stand === 'genehmigt')
const papier = computed(() => ({
  art: 'Projektanmeldung',
  titel: blattText(blatt.value, 'titel'),
  wer: [p.value.name, p.value.klasse].filter(Boolean).join(', '),
  teile: blatt.value ? anmeldungPapier(blatt.value, genehmigt.value ? vereinbarungFuer(blattText(blatt.value, 'art')).flatMap((r) => r.saetze) : undefined) : [],
  unterschriften: genehmigt.value ? ['Ort und Datum', 'Schülerin oder Schüler', 'Eltern', 'Mentorin oder Mentor'] : undefined,
}))
const SCHRITTE = ['Drucke das Blatt aus.', 'Du und deine Eltern unterschreiben es.', 'Gib es deiner Mentorin oder deinem Mentor zum Unterschreiben.', 'Mach ein Foto davon und füge es in deine Dokumentation ein.']
</script>

<template>
  <PuAnmeldungFormular v-if="!zeigt" />
  <div v-else class="pu-blatt-neben">
    <PuPapier v-bind="papier" />
    <aside class="pu-tafel">
      <h2>{{ genehmigt ? 'Genehmigt' : 'Eingereicht' }}</h2>
      <template v-if="genehmigt">
        <p v-if="blatt?.rueckmeldung" class="satz">{{ blatt.rueckmeldung }}</p>
        <ol class="schritte"><li v-for="(s, i) in SCHRITTE" :key="s"><b>{{ i + 1 }}.</b><span>{{ s }}</span></li></ol>
        <PuDruck><PuPapier v-bind="papier" /></PuDruck>
      </template>
      <p v-else class="satz">Deine Mentorin oder dein Mentor schaut die Anmeldung an. Den Entscheid siehst du hier.</p>
    </aside>
  </div>
</template>

<style scoped>
.satz { font-size: 19px; line-height: 1.45; font-weight: 600; white-space: pre-line; }
.schritte { display: flex; flex-direction: column; gap: 16px; font-size: 19px; line-height: 1.45; font-weight: 600; }
.schritte li { display: flex; gap: 10px; }
</style>
