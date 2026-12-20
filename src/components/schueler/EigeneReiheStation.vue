<script setup lang="ts">
/* Station «Deine eigene Reihe»: Das Kind legt Figur 1 bis 3 selbst, rechnet eine weit entfernte Figur und erklärt in eigenen Worten,
   wie es gerechnet hat. Danach sieht es eine Musterlösung zum Vergleichen. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { EigeneReihe } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: EigeneReihe; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const zellen = computed(() => props.daten.spalten * props.daten.zeilen)
const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const gelegt = ref<boolean[][]>(z('gelegt', [0, 1, 2].map(() => Array.from({ length: zellen.value }, () => false))))
const legen = ref<'offen' | 'richtig' | 'loesung'>(z('legen', 'offen'))
const legenVersuch = ref(z('legenVersuch', 0))
const tipp = ref(z('tipp', ''))
const falschFig = ref<number[]>(z('falschFig', []))
const hinweisNr = ref(z('hinweisNr', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

const anzahl = (f: number) => gelegt.value[f].filter(Boolean).length
/* Legen und Wegnehmen wie bei den Hölzchen: Mit gedrückter Maustaste (oder dem Finger) über mehrere Felder ziehen.
   Der erste Druck bestimmt, ob gelegt oder weggenommen wird. */
const zieht = ref<{ f: number; wert: boolean } | null>(null)
function setzen(f: number, i: number, wert: boolean) {
  if (legen.value !== 'offen' || rede.value < 2 || gelegt.value[f][i] === wert) return
  gelegt.value[f][i] = wert
  tipp.value = ''
  falschFig.value = []
}
function startZiehen(f: number, i: number, e: PointerEvent) {
  if (legen.value !== 'offen' || rede.value < 2) return
  e.preventDefault()
  zieht.value = { f, wert: !gelegt.value[f][i] }
  setzen(f, i, zieht.value.wert)
}
function ziehen(e: PointerEvent) {
  if (!zieht.value) return
  const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
  const f = el?.dataset.fig
  const i = el?.dataset.feld
  if (f === undefined || i === undefined || Number(f) !== zieht.value.f) return
  setzen(zieht.value.f, Number(i), zieht.value.wert)
}
function endeZiehen() { zieht.value = null }
/** Tastatur: Leertaste oder Enter schaltet ein Feld um */
function tastatur(f: number, i: number, e: MouseEvent) {
  if (e.detail !== 0) return
  setzen(f, i, !gelegt.value[f][i])
}
if (typeof window !== 'undefined') window.addEventListener('pointerup', endeZiehen)
onBeforeUnmount(() => window.removeEventListener('pointerup', endeZiehen))
function hinweis() {
  if (hinweisNr.value < props.daten.legenHinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' }
}
/** Musterlegung: Startstück in der ersten Spalte (von unten), danach jede Gruppe in einer eigenen Spalte */
function muster(f: number): boolean[] {
  const { s, k, spalten, zeilen } = props.daten
  const feld = Array.from({ length: spalten * zeilen }, () => false)
  let spalte = 0
  let rest = s
  while (rest > 0) {
    const n = Math.min(rest, zeilen)
    for (let j = 0; j < n; j++) feld[(zeilen - 1 - j) * spalten + spalte] = true
    rest -= n
    spalte += 1
  }
  for (let g = 0; g <= f; g++) {
    for (let j = 0; j < k; j++) feld[(zeilen - 1 - j) * spalten + spalte] = true
    spalte += 1
  }
  return feld
}
function pruefenLegen() {
  if (legen.value !== 'offen') return
  const falsch = [0, 1, 2].filter((f) => anzahl(f) !== props.daten.sollAnzahl[f])
  if (falsch.length === 0) { legen.value = 'richtig'; tipp.value = ''; falschFig.value = []; nextTick(() => feld.value?.focus()); return }
  legenVersuch.value += 1
  falschFig.value = falsch
  if (legenVersuch.value >= 2) {
    gelegt.value = [0, 1, 2].map((f) => muster(f))
    legen.value = 'loesung'
    tipp.value = ''
    falschFig.value = []
    nextTick(() => feld.value?.focus())
    return
  }
  const f = falsch[0] + 1
  tipp.value = f === 1
    ? 'Bei Figur 1 stimmt die Anzahl noch nicht. Sie besteht aus dem Startstück und einer Gruppe.'
    : `Bei Figur ${f} stimmt die Anzahl noch nicht. Sie hat alle Plättchen von Figur ${f - 1} und eine Gruppe mehr.`
}

/* Zahlfragen */
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', props.daten.fragen.map(() => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', props.daten.fragen.map(() => '')))
const eingabe = ref(z('eingabe', ''))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const frage = computed(() => props.daten.fragen[qNr.value])
const fragenFertig = computed(() => qNr.value >= props.daten.fragen.length)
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
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(500); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(1600); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(eingabe.value))?.text ?? f.tipp
}
function weiterFrage(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    nextTick(() => (qNr.value < props.daten.fragen.length ? feld.value : satz.value)?.focus())
  }, ms))
}

/* Offene Frage: eigener Satz, danach die Musterlösung zum Vergleichen (wird nicht bewertet) */
const satzText = ref(z('satzText', ''))
const satz = ref<HTMLTextAreaElement | null>(null)
const abgeschickt = ref(z('abgeschickt', false))
const vergleich = ref<'' | 'aehnlich' | 'anders'>(z('vergleich', ''))
const fertigGemeldet = ref(false)
const satzOk = computed(() => satzText.value.trim().length >= 8)
function abschicken() {
  if (!satzOk.value || abgeschickt.value) return
  abgeschickt.value = true
}
function vergleichen(w: 'aehnlich' | 'anders') {
  if (vergleich.value) return
  vergleich.value = w
  melden()
}
function melden() {
  if (fertigGemeldet.value) return
  fertigGemeldet.value = true
  emit('fertig', legen.value === 'richtig' && legenVersuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value)
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < props.daten.fragen.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (vergleich.value) { fertigGemeldet.value = true; nextTick(() => emit('fertig', legen.value === 'richtig' && legenVersuch.value === 0 && qAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value)) }
}
standMelden(() => ({ rede: rede.value, gelegt: gelegt.value, legen: legen.value, legenVersuch: legenVersuch.value, tipp: tipp.value, falschFig: falschFig.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value, satzText: satzText.value, abgeschickt: abgeschickt.value, vergleich: vergleich.value }), (s) => emit('stand', s))

/** Für die Lehrperson: legt die Figuren richtig, trägt die richtige Zahl ein, schreibt einen Satz beziehungsweise vergleicht */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  if (legen.value === 'offen') { gelegt.value = [0, 1, 2].map((f) => muster(f)); tipp.value = ''; falschFig.value = []; return }
  if (!fragenFertig.value && frage.value) { eingabe.value = String(frage.value.richtig); qTipp.value = ''; return }
  if (!abgeschickt.value) { satzText.value = props.daten.offen.muster; return }
  vergleichen('aehnlich')
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st er">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
    <div class="er__felder">
      <div v-for="f in [0, 1, 2]" :key="f" class="er__feld" :class="{ 'er__feld--falsch': falschFig.includes(f) }">
        <div class="er__name">Figur {{ f + 1 }}</div>
        <div class="er__raster" :style="{ gridTemplateColumns: `repeat(${daten.spalten}, 1fr)` }" @pointermove="ziehen" @pointercancel="endeZiehen">
          <button v-for="(an, i) in gelegt[f]" :key="i" type="button" class="er__zelle" :class="{ 'er__zelle--an': an }" :data-fig="f" :data-feld="i" :disabled="rede < 2 || legen !== 'offen'" :aria-label="`Feld ${i + 1} von Figur ${f + 1}, ${an ? 'belegt' : 'leer'}`" :aria-pressed="an" @pointerdown="startZiehen(f, i, $event)" @click="tastatur(f, i, $event)" />
        </div>
      </div>
    </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-if="rede >= 2">
      <section class="st-aufgabe st-aufgabe--aktiv">
      <p class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
        <div v-if="legen === 'offen'" class="st-knoepfe">
          <button type="button" class="st-knopf" :disabled="anzahl(0) + anzahl(1) + anzahl(2) === 0" @click="pruefenLegen">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= daten.legenHinweise.length" @click="hinweis">Hinweis</button>
        </div>
        <p v-else class="st-meldung" :class="{ 'st-meldung--lob': !(legen === 'loesung'), 'st-meldung--tipp': legen === 'loesung' }">{{ legen === 'richtig' ? 'Genau. Jede Figur hat eine Gruppe mehr als die Figur davor.' : 'So könnte deine Reihe aussehen: Das Startstück bleibt, bei jeder Figur kommt eine Gruppe dazu.' }}</p>
        <p v-if="hinweisNr > 0 && legen === 'offen'" class="st-meldung st-meldung--hinweis">{{ daten.legenHinweise.slice(0, hinweisNr).join(' ') }}</p>
        <p v-if="tipp && legen === 'offen'" :key="tipp + legenVersuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>

      <template v-if="legen !== 'offen'">
        <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
          <p class="st-satz">{{ f.text }}</p>
          <p v-if="qAusgang[i] === 'richtig'" class="er__antwort">{{ qGegeben[i] }} ✓</p>
          <p v-else-if="qAusgang[i] === 'loesung'" class="er__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
          <form v-else-if="i === qNr" class="er__eingabe" @submit.prevent="pruefenFrage">
            <label class="er__etikett" :for="`er-${i}`">{{ f.etikett }}</label>
            <input :id="`er-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
            <button type="submit" class="st-knopf" :disabled="eingabe.trim() === ''">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </form>
          <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
          <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
        </section>

        <section v-if="fragenFertig" class="st-aufgabe st-aufgabe--aktiv">
          <p class="st-satz">{{ daten.offen.text }}</p>
          <textarea ref="satz" v-model="satzText" class="st-textfeld" rows="3" maxlength="300" :disabled="abgeschickt" placeholder="Schreibe hier einen Satz." />
          <div v-if="!abgeschickt" class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!satzOk" @click="abschicken">Fertig</button>
          </div>
          <template v-else>
            <p class="er__muster"><b>So könnte ein Satz lauten:</b> {{ daten.offen.muster }}</p>
            <p class="st-satz">{{ daten.offen.vergleich }}</p>
            <div v-if="!vergleich" class="st-knoepfe">
              <button type="button" class="st-knopf" @click="vergleichen('aehnlich')">Ähnlich</button>
              <button type="button" class="st-knopf st-knopf--zweit" @click="vergleichen('anders')">Anders</button>
            </div>
            <p v-else class="er__antwort">{{ vergleich === 'aehnlich' ? 'Gut. Dein Satz sagt dasselbe.' : 'Das ist in Ordnung, wenn dein Weg zum gleichen Ergebnis führt.' }}</p>
          </template>
        </section>
        <p v-if="vergleich" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
      </template>
    </template>
    <StationFortschritt :schritte="[legen, ...qAusgang]" :nr="legen === 'offen' ? 0 : 1 + qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.er__feld { padding: 8px; border: var(--st-rand) solid transparent; border-radius: 12px; }
.er__feld--falsch { border-color: var(--aufg-falsch); }
.er__felder { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
.er__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 6px; }
.er__raster { display: grid; gap: 3px; touch-action: none; user-select: none; }
.er__zelle { aspect-ratio: 1; min-height: 28px; padding: 0; border-radius: 50%; border: 2px dashed var(--aufg-gold-rand); background: transparent; cursor: pointer; transition: background 0.25s, transform 0.25s, border-style 0.25s; }
.er__zelle:hover:not(:disabled) { border-color: var(--aufg-gold-1); }
.er__zelle--an { background: var(--aufg-antwort-a-1); border: 2px solid var(--aufg-gold-rand); transform: scale(1.05); }
.er__zelle:disabled { cursor: default; }
.er__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.er__muster { margin: 0; padding: 10px 14px; border-radius: 12px; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 14%, transparent); font-size: 20px; font-weight: 600; line-height: 1.4; animation: er-rein 0.4s ease-out; }
.er__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.er__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
@media (max-width: 760px) {
  .er__zelle { min-height: 32px; }
}
</style>
