<script setup lang="ts">
/* Station «Die nächste Figur bauen»: Die Lehrperson spricht (das Kind klickt selbst auf «Weiter»), das Kind legt die Figur
   mit Hölzchen und beantwortet danach Zahlfragen dazu. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { GrundlageFolge } from '../../api'
import type { Bauen } from '../../api/lernenL1'
import { hoelzchenPlaetze } from '../../api/hoelzchen'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenRaster from './HoelzchenRaster.vue'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: Bauen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const schnell = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const maxFig = computed(() => Math.max(...props.daten.zeige))
const figuren = ref(0)
const laeuft = ref(false)
const rede = ref(z('rede', 1))
const zeiten: number[] = []

const plaetze = computed(() => hoelzchenPlaetze(props.daten.form, props.daten.n + 1))
const gelegt = ref<boolean[]>(z('gelegt', plaetze.value.map(() => false)))
const gelegtFalsch = ref<boolean[] | undefined>(undefined)
const anzahlGelegt = computed(() => gelegt.value.filter(Boolean).length)
const legen = ref<'offen' | 'richtig' | 'loesung'>(z('legen', 'offen'))
const legenVersuch = ref(z('legenVersuch', 0))
const tipp = ref(z('tipp', ''))
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))

/* Zahlfragen nach dem Legen */
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)

const folge = computed<GrundlageFolge>(() => ({ form: props.daten.form, bis: figuren.value, platz: maxFig.value, anzahl: false, fokus: props.daten.zeige }))
const zeigeFragen = computed(() => legen.value !== 'offen')
const alleFragen = computed(() => qNr.value >= props.daten.fragen.length)

onMounted(() => {
  if (props.start) { figuren.value = maxFig.value; wiederaufnehmen(); return }
  if (schnell) { figuren.value = maxFig.value; return }
  laeuft.value = true
  const n = maxFig.value
  for (let i = 1; i <= n; i++) zeiten.push(window.setTimeout(() => { figuren.value = i; if (i === n) laeuft.value = false }, i * 700 - 300))
})
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))
/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
function wiederaufnehmen() {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (legen.value !== 'offen' && qNr.value >= props.daten.fragen.length && !fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', legen.value === 'richtig' && legenVersuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
}
standMelden(() => ({ rede: rede.value, gelegt: gelegt.value, legen: legen.value, legenVersuch: legenVersuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value }), (s) => emit('stand', s))

function weiter() {
  if (laeuft.value || rede.value >= 2) return
  rede.value = 2
}
function setzen(i: number, wert: boolean) {
  if (legen.value !== 'offen') return
  gelegt.value[i] = wert
  gelegtFalsch.value = undefined
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
}
const richtigGelegt = () => plaetze.value.map((p) => p.fig <= props.daten.n)
function pruefenLegen() {
  if (legen.value !== 'offen' || anzahlGelegt.value === 0) return
  const fehlt = plaetze.value.filter((p, i) => p.fig <= props.daten.n && !gelegt.value[i]).length
  const zuViel = plaetze.value.filter((p, i) => p.fig > props.daten.n && gelegt.value[i]).length
  if (fehlt === 0 && zuViel === 0) { legen.value = 'richtig'; tipp.value = ''; nextTick(() => feld.value?.focus()); return }
  gelegtFalsch.value = plaetze.value.map((p, i) => p.fig > props.daten.n && !!gelegt.value[i])
  legenVersuch.value += 1
  if (legenVersuch.value >= 2) {
    gelegt.value = richtigGelegt()
    gelegtFalsch.value = undefined
    legen.value = 'loesung'
    tipp.value = ''
    nextTick(() => feld.value?.focus())
    return
  }
  tipp.value = fehlt > 0 && zuViel > 0
    ? `Die Hölzchen bilden noch nicht Figur ${props.daten.n}. ${props.daten.legenTipp}`
    : fehlt > 0 ? `Es fehlen noch Hölzchen. ${props.daten.legenTipp}` : 'Das sind zu viele Hölzchen. Nimm die überzähligen weg.'
}

const frage = computed(() => props.daten.fragen[qNr.value])
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; naechsteFrage(650); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; naechsteFrage(1900); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(eingabe.value))?.text ?? f.tipp
}
function naechsteFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= props.daten.fragen.length) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', legen.value === 'richtig' && legenVersuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}

/** Für die Lehrperson: legt die richtige Figur beziehungsweise trägt die richtige Zahl ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (legen.value === 'offen') {
    zeiten.forEach((t) => window.clearTimeout(t))
    laeuft.value = false
    figuren.value = maxFig.value
    rede.value = 2
    gelegt.value = richtigGelegt()
    gelegtFalsch.value = undefined
    tipp.value = ''
  } else if (frage.value) {
    eingabe.value = String(frage.value.richtig)
    qTipp.value = ''
  }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="bn">
    <div class="bn__bild" role="img" :aria-label="daten.bildText"><HoelzchenReihe :folge="folge" /></div>
    <div class="bn__rede" aria-live="polite">
      <p class="bn__zeile bn__zeile--da">{{ daten.rede }}</p>
      <p class="bn__zeile bn__zeile--auftrag" :class="{ 'bn__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="bn__weiter" :disabled="laeuft" @click="weiter">Weiter</button>

    <section v-if="rede >= 2" class="bn__feld" aria-label="Dein Feld">
      <h3 class="bn__kopf">Lege hier Figur {{ daten.n }}</h3>
      <div class="bn__raster">
        <HoelzchenRaster :form="daten.form" :m="daten.n + 1" :gelegt="gelegt" :gesperrt="legen !== 'offen'" :falsch="gelegtFalsch" @setzen="setzen" />
      </div>
      <p v-if="legen === 'offen'" class="bn__hilfe">Tippe auf einen Platz oder streiche darüber, um Hölzchen zu legen. Streiche über Hölzchen, um sie wegzunehmen.</p>
      <p v-if="hinweisNr > 0 && legen === 'offen'" class="bn__hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && legen === 'offen'" :key="tipp + legenVersuch" class="bn__tipp">{{ tipp }}</p>
      <div v-if="legen === 'offen'" class="bn__knoepfe">
        <button type="button" class="bn__pruefen" :disabled="anzahlGelegt === 0" @click="pruefenLegen">Prüfen</button>
        <button type="button" class="bn__hinweisknopf" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-else class="bn__schluss" :class="`bn__schluss--${legen}`">{{ legen === 'richtig' ? daten.legenLob : daten.legenLoesung }}</p>
    </section>

    <template v-if="zeigeFragen">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="bn__frage" :class="{ 'bn__frage--ok': qAusgang[i] === 'richtig', 'bn__frage--loesung': qAusgang[i] === 'loesung', 'bn__frage--aktiv': i === qNr }">
        <p class="bn__text">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="bn__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="bn__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="bn__eingabe" @submit.prevent="pruefenFrage">
          <label class="bn__etikett" :for="`bn-${i}`">{{ f.etikett }}</label>
          <input :id="`bn-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="bn__zahl" :class="{ 'bn__zahl--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" :value="eingabe" @input="eintippen" />
          <button type="submit" class="bn__pruefen" :disabled="eingabe.trim() === ''">Prüfen</button>
          <button type="button" class="bn__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="bn__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="bn__tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="bn__schluss bn__schluss--richtig">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.bn { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.bn__bild { min-height: 200px; display: grid; align-items: end; padding: 6px 0; }
.bn__rede { display: flex; flex-direction: column; gap: 10px; }
.bn__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.bn__zeile--da { display: block; animation: bn-rein 0.45s ease-out; }
.bn__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.bn__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.bn__weiter:disabled { opacity: 0.4; cursor: default; }
.bn__feld { display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: bn-rein 0.45s ease-out; }
.bn__kopf { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.bn__raster { width: 100%; max-width: 640px; margin: 0 auto; }
.bn__hilfe { margin: 0; font-size: 17px; font-weight: 500; opacity: 0.85; }
.bn__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.bn__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.bn__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.bn__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.bn__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.bn__hinweis, .bn__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.bn__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: bn-rein 0.3s ease-out; }
.bn__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid; animation: bn-rein 0.4s ease-out; }
.bn__schluss--richtig { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); }
.bn__schluss--loesung { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.bn__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: bn-rein 0.4s ease-out; }
.bn__frage--aktiv { border-color: var(--aufg-gold-1); }
.bn__frage--ok { border-color: var(--aufg-richtig); }
.bn__frage--loesung { border-color: var(--aufg-falsch-rand); }
.bn__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.bn__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.bn__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.bn__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.bn__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.bn__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.bn__zahl--falsch { border-color: var(--aufg-falsch); animation: bn-wackeln 0.45s ease-in-out; }
@keyframes bn-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes bn-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .bn__zeile, .bn__schluss, .bn__text { font-size: 18px; }
  .bn__bild { min-height: 150px; }
  .bn__zahl { width: 100px; font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .bn__zeile, .bn__feld, .bn__tipp, .bn__schluss, .bn__frage, .bn__zahl--falsch { animation: none; } }
</style>
