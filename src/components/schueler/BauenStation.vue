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
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Bauen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const schnell = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const maxFig = computed(() => Math.max(...props.daten.zeige))
const figuren = ref(0)
const laeuft = ref(false)
const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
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
  weiterSatz()
}
function setzen(i: number, wert: boolean) {
  if (legen.value !== 'offen') return
  gelegt.value[i] = wert
  gelegtFalsch.value = undefined
  tipp.value = ''
}
function hinweis() {
  if (hinweisNr.value < props.daten.hinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' }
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
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; naechsteFrage(500); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; naechsteFrage(1600); return }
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
  <div class="st bn">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>
    <div class="st-bild bn__bild" role="img" :aria-label="daten.bildText"><HoelzchenReihe :folge="folge" /></div>
    <button v-if="rede < 2" type="button" class="st-knopf" :disabled="laeuft" @click="weiter">Weiter</button>

    <section v-if="rede >= 2" class="st-aufgabe st-aufgabe--aktiv bn__feld" aria-label="Dein Feld">
      <h3 class="bn__kopf st-auftrag st-auftrag--karte">{{ daten.auftrag }}</h3>
      <div class="bn__raster">
        <HoelzchenRaster :form="daten.form" :m="daten.n + 1" :gelegt="gelegt" :gesperrt="legen !== 'offen'" :falsch="gelegtFalsch" @setzen="setzen" />
      </div>
      <p v-if="legen === 'offen'" class="bn__hilfe">Tippe auf einen Platz oder streiche darüber, um Hölzchen zu legen. Streiche über Hölzchen, um sie wegzunehmen.</p>
      <div v-if="legen === 'offen'" class="st-knoepfe">
        <button type="button" class="st-knopf" :disabled="anzahlGelegt === 0" @click="pruefenLegen">Prüfen</button>
        <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= daten.hinweise.length" @click="hinweis">Hinweis</button>
      </div>
      <p v-if="hinweisNr > 0 && legen === 'offen'" class="st-meldung st-meldung--hinweis">{{ daten.hinweise.slice(0, hinweisNr).join(' ') }}</p>
      <p v-if="tipp && legen === 'offen'" :key="tipp + legenVersuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      <p v-if="legen !== 'offen'" class="st-meldung" :class="legen === 'richtig' ? 'st-meldung--lob' : 'st-meldung--tipp'">{{ legen === 'richtig' ? daten.legenLob : daten.legenLoesung }}</p>
    </section>

    <template v-if="zeigeFragen">
      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
        <p class="st-satz">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig'" class="bn__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="bn__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="bn__eingabe" @submit.prevent="pruefenFrage">
          <label class="bn__etikett" :for="`bn-${i}`">{{ f.etikett }}</label>
          <input :id="`bn-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="decimal" autocomplete="off" :value="eingabe" @input="eintippen" />
          <button type="submit" class="st-knopf" :disabled="eingabe.trim() === ''">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
      </section>
      <p v-if="alleFragen" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="[legen, ...qAusgang]" :nr="legen === 'offen' ? 0 : 1 + qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.bn__bild { min-height: var(--st-bild-hoehe); display: grid; align-items: end; }
.bn__kopf { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.bn__raster { width: 100%; max-width: 640px; margin: 0 auto; }
/* Zwei Spalten: hohe Figuren (Treppe) bleiben so klein, dass «Prüfen» ohne Scrollen sichtbar ist */
@media (min-width: 761px) and (min-aspect-ratio: 1/1) { .bn__raster :deep(svg) { max-height: 400px; } }
.bn__hilfe { margin: 0; font-size: 17px; font-weight: 500; opacity: 0.85; }
.bn__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.bn__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.bn__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
@media (max-width: 760px) {
  .bn__bild { min-height: var(--st-bild-hoehe); display: grid; align-items: end; }
}
</style>
