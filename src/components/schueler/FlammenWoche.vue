<script setup lang="ts">
/* Die Flamme mit dem Wochenziel: an 3 Tagen je 10 Aufgaben richtig lösen. Aufgebaut wie die Quests: oben Titel und Truhe, darunter die Karte. */
import { computed } from 'vue'
import { FLAMMEN_GROESSEN, ZIEL_AUFGABEN, ZIEL_TAGE, flammenStufe, geschaffteTage, wochentag, wochenText, wochenzielGeschafft, type FlammenStand } from '../../api'
import FlammenBild from './FlammenBild.vue'
import TruhenBild from './TruhenBild.vue'

const props = defineProps<{ flamme: FlammenStand }>()

const stufe = computed(() => flammenStufe(props.flamme.wochen))
const fertig = computed(() => wochenzielGeschafft(props.flamme))
const geschafft = computed(() => Math.min(ZIEL_TAGE, geschaffteTage(props.flamme)))
const heute = wochentag(new Date())
const tage = computed(() => ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((kuerzel, i) => {
  const richtig = props.flamme.tage[i] ?? 0
  return { kuerzel, richtig, voll: richtig >= ZIEL_AUFGABEN, heute: i === heute, kommt: i > heute, anteil: Math.min(1, richtig / ZIEL_AUFGABEN) }
}))
const naechste = computed(() => {
  const g = FLAMMEN_GROESSEN[stufe.value + 1]
  return g ? `Noch ${wochenText(g.ab - props.flamme.wochen)} bis zur ${g.kurz}` : 'Grösser geht es nicht!'
})
const auftrag = computed(() => {
  if (fertig.value) return 'Wochenziel geschafft!'
  if (props.flamme.pause && props.flamme.wochen > 0) return 'Ferien: Deine Flamme macht Pause und geht nicht aus.'
  const h = tage.value[heute]!
  if (h.voll) return 'Für heute geschafft! Komm an einem anderen Tag wieder.'
  if (h.richtig > 0) return `Heute noch ${ZIEL_AUFGABEN - h.richtig} ${ZIEL_AUFGABEN - h.richtig === 1 ? 'Aufgabe' : 'Aufgaben'} richtig lösen.`
  return `Löse an ${ZIEL_TAGE} Tagen je ${ZIEL_AUFGABEN} Aufgaben richtig.`
})
</script>

<template>
  <section class="woche" :class="`woche--${stufe}`" aria-labelledby="woche-titel">
    <header class="kopf">
      <h2 id="woche-titel">Wochenziel</h2>
      <b class="stand" :class="{ 'stand--fertig': fertig }">{{ geschafft }} von {{ ZIEL_TAGE }} Tagen</b>
      <TruhenBild art="silber" class="truhe" />
    </header>
    <div class="karte">
      <div class="flamme">
        <span class="flamme__bild"><FlammenBild :stufe="stufe" /></span>
        <p>
          <b>{{ flamme.wochen > 0 ? wochenText(flamme.wochen) : FLAMMEN_GROESSEN[stufe]!.name }}</b>
          <span>{{ naechste }}</span>
        </p>
      </div>
      <ol class="tage">
        <li v-for="t in tage" :key="t.kuerzel" class="tag" :class="{ 'tag--voll': t.voll, 'tag--heute': t.heute, 'tag--kommt': t.kommt }">
          <span class="tag__kreis" :style="{ '--anteil': `${t.anteil * 360}deg` }">
            <span class="tag__innen">
              <span v-if="t.voll" class="tag__flamme"><FlammenBild :stufe="Math.max(1, stufe)" ruhig /></span>
              <b v-else-if="t.richtig > 0">{{ t.richtig }}</b>
            </span>
          </span>
          <span class="tag__name">{{ t.kuerzel }}</span>
          <span class="sr">{{ t.voll ? 'geschafft' : t.kommt ? 'kommt noch' : `${t.richtig} von ${ZIEL_AUFGABEN} Aufgaben` }}</span>
        </li>
      </ol>
      <p class="auftrag" :class="{ 'auftrag--fertig': fertig }">{{ auftrag }}</p>
    </div>
  </section>
</template>

<style scoped>
.woche { display: flex; flex-direction: column; gap: 8px; height: 100%; --an: var(--flamme-1a); --leuchten: var(--flamme-1s); }
.woche--3 { --an: var(--flamme-3a); --leuchten: var(--flamme-3s); }
.woche--4 { --an: var(--flamme-4a); --leuchten: var(--flamme-4s); }
.kopf { display: flex; align-items: center; gap: 10px; }
h2 { flex: 1; margin: 0; font-size: 21px; font-weight: 700; letter-spacing: 0; }
.stand { font-size: 17px; white-space: nowrap; }
.stand--fertig { color: var(--an); }
.truhe { flex: none; width: 64px; }
.karte { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 14px; padding: 14px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
p { margin: 0; }
.flamme { display: flex; align-items: center; gap: 14px; }
.flamme__bild { flex: none; width: 78px; margin: -6px 0; }
.flamme p { display: flex; flex-direction: column; gap: 3px; font-size: 16px; font-weight: 600; line-height: 1.25; color: var(--quest-text); }
.flamme b { font-size: 26px; font-weight: 700; line-height: 1.1; color: var(--farbe-text-hell); }
.tage { display: flex; gap: 6px; margin: 0; padding: 0; list-style: none; }
.tag { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tag__kreis { display: grid; place-items: center; width: min(44px, 100%); aspect-ratio: 1; border-radius: 50%; background: conic-gradient(var(--an) var(--anteil), var(--woche-ring) 0); }
.tag__innen { display: grid; place-items: center; width: calc(100% - 6px); aspect-ratio: 1; border-radius: 50%; background: var(--woche-aus); font-size: 16px; }
.tag--voll .tag__kreis { box-shadow: 0 0 18px var(--leuchten); }
.tag__flamme { width: 24px; }
.tag--kommt .tag__kreis { opacity: 0.55; }
.tag__name { font-size: 15px; font-weight: 700; color: var(--quest-text); }
.tag--heute .tag__name { padding: 1px 8px; margin: -1px 0; border-radius: 99px; background: var(--woche-heute); color: var(--woche-aus); }
.auftrag { font-size: 16px; font-weight: 700; line-height: 1.25; }
.auftrag--fertig { color: var(--an); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
