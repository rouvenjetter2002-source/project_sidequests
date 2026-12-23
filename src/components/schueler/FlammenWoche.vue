<script setup lang="ts">
/* Die Flamme mit dem Wochenziel: an 3 Tagen je 10 Aufgaben richtig lösen. */
import { computed } from 'vue'
import { FLAMMEN_GROESSEN, ZIEL_AUFGABEN, ZIEL_TAGE, flammenStufe, geschaffteTage, wochentag, wochenText, wochenzielGeschafft, type FlammenStand } from '../../api'
import { useHandy } from '../../composables/handy'
import FlammenBild from './FlammenBild.vue'
import TruhenBild from './TruhenBild.vue'

const props = defineProps<{ flamme: FlammenStand; /** Flamme und Wochenziel in einer Karte, auch am Computer */ schmal?: boolean }>()

/* Handy: Flamme und Wochenziel stehen in einer Karte */
const handyBreite = useHandy()
const handy = computed(() => props.schmal || handyBreite.value)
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
    <div v-if="!handy" class="karte flamme">
      <span class="flamme__bild"><FlammenBild :stufe="stufe" /></span>
      <div class="flamme__text">
        <h2 id="woche-titel">{{ FLAMMEN_GROESSEN[stufe]!.name }}</h2>
        <b v-if="flamme.wochen > 0" class="flamme__zahl">{{ wochenText(flamme.wochen) }}</b>
        <span class="leise">{{ naechste }}</span>
      </div>
      <TruhenBild v-if="stufe < FLAMMEN_GROESSEN.length - 1" art="gold" class="truhe" />
    </div>
    <div class="karte ziel">
      <TruhenBild art="silber" class="truhe" />
      <div v-if="handy" class="klein">
        <span class="klein__bild"><FlammenBild :stufe="stufe" /></span>
        <div>
          <h2 id="woche-titel">{{ flamme.wochen > 0 ? wochenText(flamme.wochen) : FLAMMEN_GROESSEN[stufe]!.name }}</h2>
          <span class="ziel__stand" :class="{ 'ziel__stand--fertig': fertig }">{{ geschafft }} von {{ ZIEL_TAGE }} Tagen</span>
        </div>
      </div>
      <div v-else class="ziel__kopf">
        <span class="ziel__titel">Wochenziel</span>
        <span class="ziel__stand" :class="{ 'ziel__stand--fertig': fertig }">{{ geschafft }} von {{ ZIEL_TAGE }} Tagen</span>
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
.woche { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 18px; --an: var(--flamme-1a); --leuchten: var(--flamme-1s); }
.karte { padding: 18px 22px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
.truhe { flex: none; width: 124px; margin-left: auto; }
.woche--3 { --an: var(--flamme-3a); --leuchten: var(--flamme-3s); }
.woche--4 { --an: var(--flamme-4a); --leuchten: var(--flamme-4s); }
.flamme { display: flex; align-items: center; gap: 20px; min-width: 0; }
.flamme__bild { flex: none; width: 104px; margin: -6px 0; }
.flamme__text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
h2 { margin: 0; font-size: var(--text-titel); font-weight: 800; letter-spacing: 0; }
.flamme__zahl { font-size: 20px; color: var(--an); }
.leise { color: var(--quest-text); font-size: var(--text-normal); }
.ziel { display: grid; grid-template-columns: auto 124px; column-gap: 24px; row-gap: 10px; align-items: center; }
.ziel > * { grid-column: 1; min-width: 0; }
.ziel > .truhe { grid-column: 2; grid-row: 1 / span 3; margin: 0; }
.ziel__kopf { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.klein { display: flex; align-items: center; gap: 12px; }
.klein .ziel__stand { font-size: 15px; white-space: nowrap; }
.klein__bild { flex: none; width: 54px; margin: -6px 0; }
.ziel__titel { font-size: var(--text-titel); font-weight: 800; }
.ziel__stand { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; color: var(--farbe-text-leise); }
.ziel__stand--fertig { color: var(--an); }
.tage { display: flex; gap: 12px; margin: 0; padding: 0; list-style: none; }
.tag { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tag__kreis { display: grid; place-items: center; width: 54px; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(var(--an) var(--anteil), var(--woche-ring) 0); }
.tag__innen { display: grid; place-items: center; width: calc(100% - 8px); aspect-ratio: 1; border-radius: 50%; background: var(--woche-aus); font-size: 18px; }
.tag--voll .tag__kreis { box-shadow: 0 0 18px var(--leuchten); }
.tag__flamme { width: 30px; }
.tag--kommt { opacity: 0.55; }
.tag__name { font-size: var(--text-klein); font-weight: 700; color: var(--farbe-text-leise); }
.tag--heute .tag__name { padding: 1px 8px; margin: -1px 0; border-radius: 99px; background: var(--woche-heute); color: var(--woche-aus); }
.auftrag { margin: 0; font-size: var(--text-normal); color: var(--quest-text); }
.auftrag--fertig { font-weight: 700; color: var(--an); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (max-width: 1150px) and (min-width: 821px) { .woche { grid-template-columns: minmax(0, 1fr); } .ziel { grid-template-columns: minmax(0, 1fr) 124px; } }
@container (max-width: 820px) {
  .woche { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .karte { padding: 14px; }
  .ziel { grid-template-columns: minmax(0, 1fr) 68px; column-gap: 12px; }
  .ziel > .truhe { grid-row: 1; }
  .ziel > .tage, .ziel > .auftrag { grid-column: 1 / -1; }
  .ziel__kopf { flex-direction: column; align-items: flex-start; gap: 0; }
  .ziel__titel { font-size: 20px; }
  .flamme { gap: 12px; }
  .flamme__bild { width: 76px; }
  .truhe { width: 84px; }
  .ziel > .truhe { width: 68px; }
  h2 { font-size: 20px; }
  .flamme__zahl { font-size: 17px; }
  .leise, .auftrag { font-size: 15px; }
  .tage { gap: 6px; }
  .tag { flex: 1 1 0; min-width: 0; }
  .tag__kreis { width: min(44px, 100%); }
  .tag__innen { width: calc(100% - 6px); font-size: 15px; }
  .tag__flamme { width: 24px; }
}
</style>
