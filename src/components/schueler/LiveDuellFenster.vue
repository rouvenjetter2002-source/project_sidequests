<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { kameradenAusruestung, kameradenName, liveDuellAbbrechen, liveDuellAntworten, liveDuellFehlerText } from '../../api'
import { EINLADUNG_SEKUNDEN, liveDuell, liveDuellUebernehmen, liveFrist, liveHinweis, liveMeinId } from '../../composables/liveDuell'
import { wettbewerb } from '../../composables/sperre'
import DuellArena from './DuellArena.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'

/* Fenster über der ganzen Seite: Einladung bekommen, auf Antwort warten, Duell angenommen. */
const router = useRouter()
const route = useRoute()
const jetzt = ref(Date.now())
let uhr = 0
onMounted(() => { uhr = window.setInterval(() => (jetzt.value = Date.now()), 250) })
onBeforeUnmount(() => window.clearInterval(uhr))

const ichBinHerausforderer = computed(() => liveDuell.value?.herausfordererId === liveMeinId())
const andererName = computed(() => {
  const d = liveDuell.value
  if (!d) return ''
  return kameradenName(ichBinHerausforderer.value ? d.gegnerId : d.herausfordererId) || 'Ein Mitschüler'
})
const andereAusruestung = computed(() => (liveDuell.value ? kameradenAusruestung(ichBinHerausforderer.value ? liveDuell.value.gegnerId : liveDuell.value.herausfordererId) : undefined))
const sekunden = computed(() => Math.max(0, Math.ceil((liveFrist.value - jetzt.value) / 1000)))
const anteil = computed(() => Math.min(100, Math.max(0, (sekunden.value / EINLADUNG_SEKUNDEN) * 100)))
const sichtbar = computed(() => (!!liveDuell.value && liveDuell.value.status === 'offen' && wettbewerb.value.duelle) || (!liveDuell.value && !!liveHinweis.value))

/* Das Duell läuft: beide Kinder gehen zur Aufgaben-Seite */
watch(
  () => liveDuell.value,
  (d) => {
    if (!d || d.status !== 'laeuft') return
    if (route.query.live === d.id) return
    void router.replace({ path: `/schueler/aufgabe/${d.fach}/${d.thema}`, query: { live: d.id } })
  },
  { immediate: true },
)

const wartet = ref(false)
const fehler = ref('')
async function antworten(annehmen: boolean) {
  const d = liveDuell.value
  if (!d || wartet.value) return
  wartet.value = true
  fehler.value = ''
  try {
    const neu = await liveDuellAntworten(d.id, annehmen)
    if (neu) liveDuellUebernehmen(neu)
  } catch (e) {
    fehler.value = liveDuellFehlerText((e as Error).message)
    /* Die Einladung gibt es vielleicht nicht mehr: beim nächsten Abgleich verschwindet sie */
  } finally {
    wartet.value = false
  }
}
async function abbrechen() {
  const d = liveDuell.value
  if (!d || wartet.value) return
  wartet.value = true
  fehler.value = ''
  try {
    const neu = await liveDuellAbbrechen(d.id)
    if (neu) liveDuellUebernehmen(neu)
  } catch (e) {
    fehler.value = liveDuellFehlerText((e as Error).message)
  } finally {
    wartet.value = false
  }
}
function schliesseHinweis() {
  liveHinweis.value = ''
}
</script>

<template>
  <div v-if="sichtbar" class="ld" role="dialog" aria-modal="true" aria-labelledby="ld-titel">
    <div class="ld__karte">
      <DuellArena v-if="liveDuell && liveDuell.status === 'offen'" klein :gegner-name="andererName" :gegner-ausruestung="andereAusruestung" />
      <div class="ld__inhalt">
      <!-- Ich wurde eingeladen -->
      <template v-if="liveDuell && liveDuell.status === 'offen' && !ichBinHerausforderer">
        <h2 id="ld-titel" class="ld__titel">{{ andererName }} fordert dich heraus!</h2>
        <p class="ld__text">Ihr spielt gleichzeitig 10 Aufgaben. Richtig und schnell gibt die meisten Punkte.</p>
        <p class="ld__einsatz"><MuenzeSymbol :size="28" /> {{ tausender(liveDuell.einsatz) }} Coins Einsatz</p>
        <div class="ld__zeit" aria-hidden="true"><span :style="{ width: anteil + '%' }" /></div>
        <p class="ld__text ld__text--leise">Noch {{ sekunden }} {{ sekunden === 1 ? 'Sekunde' : 'Sekunden' }} zum Antworten</p>
        <p v-if="fehler" class="ld__fehler" role="alert">{{ fehler }}</p>
        <div class="ld__knoepfe">
          <button type="button" class="ld__knopf ld__knopf--ja" :disabled="wartet" @click="antworten(true)">Annehmen</button>
          <button type="button" class="ld__knopf" :disabled="wartet" @click="antworten(false)">Ablehnen</button>
        </div>
      </template>

      <!-- Ich warte auf die Antwort -->
      <template v-else-if="liveDuell && liveDuell.status === 'offen'">
        <h2 id="ld-titel" class="ld__titel">Warten auf {{ andererName }} …</h2>
        <p class="ld__einsatz"><MuenzeSymbol :size="28" /> {{ tausender(liveDuell.einsatz) }} Coins Einsatz</p>
        <div class="ld__zeit" aria-hidden="true"><span :style="{ width: anteil + '%' }" /></div>
        <p class="ld__text ld__text--leise">Noch {{ sekunden }} {{ sekunden === 1 ? 'Sekunde' : 'Sekunden' }}</p>
        <p v-if="fehler" class="ld__fehler" role="alert">{{ fehler }}</p>
        <div class="ld__knoepfe">
          <button type="button" class="ld__knopf" :disabled="wartet" @click="abbrechen">Zurückziehen</button>
        </div>
      </template>

      <!-- Meldung: abgelehnt oder keine Antwort -->
      <template v-else>
        <h2 id="ld-titel" class="ld__titel">{{ liveHinweis }}</h2>
        <p class="ld__text">Es wurde nichts abgerechnet. Du behältst deine Coins.</p>
        <div class="ld__knoepfe">
          <button type="button" class="ld__knopf ld__knopf--ja" @click="schliesseHinweis">OK</button>
        </div>
      </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ld { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: var(--abstand-4); background: var(--farbe-abdunkeln); }
.ld__karte { width: min(560px, 100%); max-height: 100%; overflow-y: auto; border-radius: 12px; background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); text-align: center; color: var(--farbe-text-hell); }
.ld__inhalt { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); padding: var(--abstand-5) var(--abstand-5) var(--abstand-6); }
.ld__titel { margin: 0; font-size: var(--text-titel); overflow-wrap: anywhere; }
.ld__text { margin: 0; font-size: var(--text-normal); }
.ld__text--leise { color: var(--quest-text); font-size: var(--text-klein); }
.ld__einsatz { display: inline-flex; align-items: center; gap: var(--abstand-2); margin: 0; font-size: var(--text-gross); font-weight: 800; color: var(--truhe-knopf-hell); }
.ld__zeit { width: 100%; height: 12px; border-radius: var(--radius-rund); background: var(--quest-rille); overflow: hidden; }
.ld__zeit span { display: block; height: 100%; background: var(--quest-balken); transition: width 0.25s linear; }
.ld__fehler { margin: 0; color: var(--farbe-fehler); font-size: var(--text-klein); }
.ld__knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); margin-top: var(--abstand-2); }
.ld__knopf { padding: var(--abstand-3) var(--abstand-5); border: 0; border-radius: var(--stein-radius); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--farbe-text-hell); font: inherit; font-size: var(--text-normal); font-weight: 700; cursor: pointer; }
.ld__knopf:not(.ld__knopf--ja) { background: var(--quest-rille); }
.ld__knopf--ja { background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); }
.ld__knopf:disabled { opacity: 0.5; cursor: not-allowed; }
.ld__knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
</style>
