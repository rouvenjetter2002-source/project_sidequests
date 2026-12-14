<script setup lang="ts">
/* Station «Genau hinschauen»: Die Lehrperson spricht, die Figuren erscheinen nacheinander,
   dann tippt das Kind alle Aussagen an, die stimmen. Zwei Versuche: 1. Fehler = Tipp, 2. Fehler = Lösung mit Begründung. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { GrundlageFolge } from '../../api'
import type { Beobachten } from '../../api/lernenL1'
import HoelzchenReihe from './HoelzchenReihe.vue'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: Beobachten; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const schnell = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** Wie viele Figuren sind schon da (0 bis 3) und welches Textfeld ist zu sehen (1 bis 3): Das Kind klickt selbst auf «Weiter» */
const figuren = ref(0)
const rede = ref(z('rede', 1))
const gewaehlt = ref<number[]>(z('gewaehlt', []))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
const ende = ref<'offen' | 'richtig' | 'loesung'>(z('ende', 'offen'))
const wackeln = ref(false)
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
/** Solange die Figuren erscheinen, ist «Weiter» gesperrt (sonst springt das Bild) */
const laeuft = ref(false)

function figurenZeigen() {
  if (schnell) { figuren.value = props.daten.bis; return }
  laeuft.value = true
  for (let i = 1; i <= props.daten.bis; i++) zeiten.push(window.setTimeout(() => { figuren.value = i; if (i === props.daten.bis) laeuft.value = false }, i * 800 - 400))
}
function weiter() {
  if (laeuft.value || rede.value >= 3) return
  rede.value += 1
}
onMounted(() => { if (props.start) figuren.value = props.daten.bis; else figurenZeigen() })
standMelden(() => ({ rede: rede.value, gewaehlt: gewaehlt.value, versuch: versuch.value, tipp: tipp.value, ende: ende.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value }), (s) => emit('stand', s))
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

const folge = computed<GrundlageFolge>(() => ({ form: props.daten.form, bis: figuren.value, platz: props.daten.bis, anzahl: false }))
const richtigeNummern = computed(() => props.daten.aussagen.map((a, i) => (a.richtig ? i : -1)).filter((i) => i >= 0))
const bereit = computed(() => rede.value >= 3 && ende.value === 'offen')
const zeigeWeiter = computed(() => rede.value < 3)

function umschalten(i: number) {
  if (!bereit.value) return
  gewaehlt.value = gewaehlt.value.includes(i) ? gewaehlt.value.filter((x) => x !== i) : [...gewaehlt.value, i]
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefen() {
  if (!bereit.value || gewaehlt.value.length === 0) return
  const a = [...gewaehlt.value].sort().join(',')
  const r = richtigeNummern.value.join(',')
  if (a === r) { ende.value = 'richtig'; emit('fertig', true, hinweiseBenutzt.value); return }
  versuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (versuch.value >= 2) {
    ende.value = 'loesung'
    emit('fertig', false, hinweiseBenutzt.value)
    return
  }
  const zuViele = gewaehlt.value.some((i) => !props.daten.aussagen[i].richtig)
  tipp.value = zuViele
    ? 'Mindestens eine Aussage stimmt nicht. Prüfe jede Aussage an den Figuren, auch wenn sie richtig klingt.'
    : 'Es fehlt noch eine Aussage, die stimmt. Prüfe auch die übrigen.'
}
/** Für die Lehrperson: wählt die richtigen Aussagen aus (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (ende.value !== 'offen') return
  zeiten.forEach((t) => window.clearTimeout(t))
  laeuft.value = false
  figuren.value = props.daten.bis
  rede.value = 3
  gewaehlt.value = [...richtigeNummern.value]
  tipp.value = ''
}
defineExpose({ richtigEinsetzen })
const zustand = (i: number) => {
  if (ende.value === 'offen') return gewaehlt.value.includes(i) ? 'an' : ''
  return props.daten.aussagen[i].richtig ? 'ja' : (gewaehlt.value.includes(i) ? 'nein' : 'aus')
}
</script>

<template>
  <div class="bs">
    <div class="bs__bild" role="img" :aria-label="daten.bildText"><HoelzchenReihe :folge="folge" /></div>
    <div class="bs__rede" aria-live="polite">
      <p class="bs__zeile bs__zeile--da">{{ daten.rede[0] }}</p>
      <p class="bs__zeile" :class="{ 'bs__zeile--da': rede >= 2 }">{{ daten.rede[1] }}</p>
      <p class="bs__zeile bs__zeile--auftrag" :class="{ 'bs__zeile--da': rede >= 3 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="zeigeWeiter" type="button" class="bs__weiter" :disabled="laeuft" @click="weiter">Weiter</button>

    <ul v-if="rede >= 3" class="bs__karten" aria-label="Aussagen">
      <li v-for="(a, i) in daten.aussagen" :key="i" class="bs__li" :style="{ '--v': `${i * 90}ms` }">
        <button
          type="button" class="bs__karte" :class="[`bs__karte--${zustand(i) || 'leer'}`, { 'bs__karte--wackeln': wackeln && gewaehlt.includes(i) && !a.richtig && ende === 'offen' }]"
          :aria-pressed="gewaehlt.includes(i)" :disabled="!bereit" @click="umschalten(i)"
        >
          <span class="bs__haken" aria-hidden="true">{{ zustand(i) === 'ja' ? '✓' : zustand(i) === 'nein' ? '✗' : '' }}</span>
          <span class="bs__text">{{ a.text }}</span>
          <span v-if="ende === 'loesung' && zustand(i) === 'nein'" class="bs__warum">{{ a.warum }}</span>
        </button>
      </li>
    </ul>

    <p v-if="hinweisNr > 0 && ende === 'offen'" class="bs__hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
    <p v-if="tipp && ende === 'offen'" :key="tipp + versuch" class="bs__tipp">{{ tipp }}</p>

    <div v-if="rede >= 3 && ende === 'offen'" class="bs__knoepfe">
      <button type="button" class="bs__pruefen" :disabled="!bereit || gewaehlt.length === 0" @click="pruefen">Prüfen</button>
      <button type="button" class="bs__hinweisknopf" :disabled="!bereit || hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
    </div>
    <p v-else-if="ende !== 'offen'" class="bs__schluss" :class="`bs__schluss--${ende}`">{{ ende === 'richtig' ? daten.lob : daten.loesung }}</p>
  </div>
</template>

<style scoped>
.bs { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.bs__rede { display: flex; flex-direction: column; gap: 10px; }
.bs__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.bs__zeile--da { display: block; animation: bs-rein 0.45s ease-out; }
.bs__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.bs__weiter:disabled { opacity: 0.4; cursor: default; }
.bs__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.bs__bild { min-height: 220px; display: grid; align-items: end; padding: 6px 0; }
.bs__karten { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; grid-template-columns: 1fr 1fr; }
.bs__li { animation: bs-karte 0.45s ease-out backwards; animation-delay: var(--v); }
.bs__karte { position: relative; display: flex; gap: 10px; align-items: flex-start; flex-wrap: wrap; width: 100%; height: 100%; box-sizing: border-box; text-align: left; font: inherit; font-size: 20px; font-weight: 600; line-height: 1.3; padding: 12px 14px; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); cursor: pointer; transition: transform 0.2s ease, background 0.3s, border-color 0.3s, opacity 0.4s; }
.bs__karte:disabled { cursor: default; }
.bs__karte:not(:disabled):hover { transform: translateY(-2px); }
.bs__haken { flex: none; width: 28px; height: 28px; border-radius: 8px; border: 3px solid var(--aufg-gold-rand); display: grid; place-items: center; font-size: 18px; font-weight: 800; transition: background 0.3s, border-color 0.3s; }
.bs__text { flex: 1 1 140px; }
.bs__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-faerbe-hover); transform: scale(1.02); }
.bs__karte--an .bs__haken { background: var(--aufg-gold-1); border-color: var(--aufg-gold-1); }
.bs__karte--an .bs__haken::after { content: '✓'; color: var(--aufg-knopf-text); }
.bs__karte--ja { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 20%, transparent); }
.bs__karte--ja .bs__haken { background: var(--aufg-richtig); border-color: var(--aufg-richtig); color: var(--aufg-knopf-text); }
.bs__karte--nein { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.bs__karte--nein .bs__haken { background: var(--aufg-falsch); border-color: var(--aufg-falsch); color: var(--aufg-knopf-text); }
.bs__karte--aus { opacity: 0.45; }
.bs__karte--wackeln { animation: bs-wackeln 0.45s ease-in-out; }
.bs__warum { flex-basis: 100%; font-size: 17px; font-weight: 600; color: var(--aufg-gold-text); }
.bs__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.bs__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.bs__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.bs__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.bs__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.bs__hinweis, .bs__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.bs__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: bs-rein 0.3s ease-out; }
.bs__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid; animation: bs-rein 0.4s ease-out; }
.bs__schluss--richtig { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); }
.bs__schluss--loesung { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
@keyframes bs-karte { from { opacity: 0; transform: translateY(14px); } }
@keyframes bs-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes bs-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .bs__karten { grid-template-columns: 1fr; }
  .bs__zeile, .bs__schluss { font-size: 18px; }
  .bs__karte { font-size: 18px; }
  .bs__bild { min-height: 120px; }
}
@media (prefers-reduced-motion: reduce) { .bs__zeile, .bs__li, .bs__karte { transition: none; } .bs__tipp, .bs__schluss, .bs__karte--wackeln { animation: none; } }
</style>
