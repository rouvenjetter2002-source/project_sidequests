<script setup lang="ts">
/* Station «Deine eigene Reihe»: Das Kind legt Figur 1 bis 3 selbst, rechnet eine weit entfernte Figur und erklärt in eigenen Worten,
   wie es gerechnet hat. Danach sieht es eine Musterlösung zum Vergleichen. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { EigeneReihe } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: EigeneReihe; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const zellen = computed(() => props.daten.spalten * props.daten.zeilen)
const rede = ref(z('rede', 1))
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
  if (hinweisNr.value < props.daten.legenHinweise.length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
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
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(900); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(2400); return }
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
  <div class="er">
    <div class="er__rede" aria-live="polite">
      <p class="er__zeile er__zeile--da">{{ daten.rede }}</p>
      <p class="er__zeile er__zeile--auftrag" :class="{ 'er__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="er__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="er__kasten" :aria-label="daten.bildText">
        <div class="er__felder">
          <div v-for="f in [0, 1, 2]" :key="f" class="er__feld" :class="{ 'er__feld--falsch': falschFig.includes(f) }">
            <div class="er__name">Figur {{ f + 1 }}</div>
            <div class="er__raster" :style="{ gridTemplateColumns: `repeat(${daten.spalten}, 1fr)` }" @pointermove="ziehen" @pointercancel="endeZiehen">
              <button v-for="(an, i) in gelegt[f]" :key="i" type="button" class="er__zelle" :class="{ 'er__zelle--an': an }" :data-fig="f" :data-feld="i" :disabled="legen !== 'offen'" :aria-label="`Feld ${i + 1} von Figur ${f + 1}, ${an ? 'belegt' : 'leer'}`" :aria-pressed="an" @pointerdown="startZiehen(f, i, $event)" @click="tastatur(f, i, $event)" />
            </div>
          </div>
        </div>
        <p v-if="hinweisNr > 0 && legen === 'offen'" class="er__hinweis">{{ daten.legenHinweise.slice(0, hinweisNr).join(' ') }}</p>
        <p v-if="tipp && legen === 'offen'" :key="tipp + legenVersuch" class="er__tipp">{{ tipp }}</p>
        <div v-if="legen === 'offen'" class="er__knoepfe">
          <button type="button" class="er__pruefen" :disabled="anzahl(0) + anzahl(1) + anzahl(2) === 0" @click="pruefenLegen">Prüfen</button>
          <button type="button" class="er__hinweisknopf" :disabled="hinweisNr >= daten.legenHinweise.length" @click="hinweis">Hinweis</button>
        </div>
        <p v-else class="er__schluss" :class="{ 'er__schluss--loesung': legen === 'loesung' }">{{ legen === 'richtig' ? 'Genau. Jede Figur hat eine Gruppe mehr als die Figur davor.' : 'So könnte deine Reihe aussehen: Das Startstück bleibt, bei jeder Figur kommt eine Gruppe dazu.' }}</p>
      </section>

      <template v-if="legen !== 'offen'">
        <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="er__frage" :class="{ 'er__frage--ok': qAusgang[i] === 'richtig', 'er__frage--loesung': qAusgang[i] === 'loesung', 'er__frage--aktiv': i === qNr }">
          <p class="er__text">{{ f.text }}</p>
          <p v-if="qAusgang[i] === 'richtig'" class="er__antwort">{{ qGegeben[i] }} ✓</p>
          <p v-else-if="qAusgang[i] === 'loesung'" class="er__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
          <form v-else-if="i === qNr" class="er__eingabe" @submit.prevent="pruefenFrage">
            <label class="er__etikett" :for="`er-${i}`">{{ f.etikett }}</label>
            <input :id="`er-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="er__zahl" :class="{ 'er__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
            <button type="submit" class="er__pruefen" :disabled="eingabe.trim() === ''">Prüfen</button>
            <button type="button" class="er__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </form>
          <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="er__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
          <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="er__tipp">{{ qTipp }}</p>
        </section>

        <section v-if="fragenFertig" class="er__frage er__frage--aktiv">
          <p class="er__text">{{ daten.offen.text }}</p>
          <textarea ref="satz" v-model="satzText" class="er__satz" rows="4" maxlength="300" :disabled="abgeschickt" placeholder="Schreibe hier einen Satz." />
          <div v-if="!abgeschickt" class="er__knoepfe">
            <button type="button" class="er__pruefen" :disabled="!satzOk" @click="abschicken">Fertig</button>
          </div>
          <template v-else>
            <p class="er__muster"><b>So könnte ein Satz lauten:</b> {{ daten.offen.muster }}</p>
            <p class="er__text">{{ daten.offen.vergleich }}</p>
            <div v-if="!vergleich" class="er__knoepfe">
              <button type="button" class="er__pruefen" @click="vergleichen('aehnlich')">Ähnlich</button>
              <button type="button" class="er__hinweisknopf" @click="vergleichen('anders')">Anders</button>
            </div>
            <p v-else class="er__antwort">{{ vergleich === 'aehnlich' ? 'Gut. Dein Satz sagt dasselbe.' : 'Das ist in Ordnung, wenn dein Weg zum gleichen Ergebnis führt.' }}</p>
          </template>
        </section>
        <p v-if="vergleich" class="er__schluss">{{ daten.lob }}</p>
      </template>
    </template>
  </div>
</template>

<style scoped>
.er { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.er__rede { display: flex; flex-direction: column; gap: 10px; }
.er__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.er__zeile--da { display: block; animation: er-rein 0.45s ease-out; }
.er__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.er__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.er__kasten { display: flex; flex-direction: column; gap: 14px; padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: er-rein 0.45s ease-out; }
.er__felder { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
.er__feld { flex: 1 1 220px; max-width: 270px; padding: 8px; border-radius: 12px; border: 2px solid transparent; }
.er__feld--falsch { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.er__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 6px; }
.er__raster { display: grid; gap: 3px; touch-action: none; user-select: none; }
.er__zelle { aspect-ratio: 1; min-height: 28px; padding: 0; border-radius: 50%; border: 2px dashed var(--aufg-gold-rand); background: transparent; cursor: pointer; transition: background 0.25s, transform 0.25s, border-style 0.25s; }
.er__zelle:hover:not(:disabled) { border-color: var(--aufg-gold-1); }
.er__zelle--an { background: var(--aufg-antwort-a-1); border: 2px solid var(--aufg-gold-rand); transform: scale(1.05); }
.er__zelle:disabled { cursor: default; }
.er__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.er__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.er__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.er__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.er__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.er__hinweis, .er__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.er__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: er-rein 0.3s ease-out; }
.er__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: er-rein 0.4s ease-out; }
.er__schluss--loesung { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.er__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: er-rein 0.4s ease-out; }
.er__frage--aktiv { border-color: var(--aufg-gold-1); }
.er__frage--ok { border-color: var(--aufg-richtig); }
.er__frage--loesung { border-color: var(--aufg-falsch-rand); }
.er__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.er__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.er__muster { margin: 0; padding: 10px 14px; border-radius: 12px; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 14%, transparent); font-size: 20px; font-weight: 600; line-height: 1.4; animation: er-rein 0.4s ease-out; }
.er__satz { width: 100%; box-sizing: border-box; padding: 10px 12px; font: inherit; font-size: 20px; font-weight: 600; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; resize: vertical; }
.er__satz:focus { outline: none; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.er__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.er__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.er__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.er__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.er__zahl--falsch { border-color: var(--aufg-falsch); animation: er-wackeln 0.45s ease-in-out; }
@keyframes er-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes er-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .er__zeile, .er__schluss, .er__text { font-size: 18px; }
  .er__zahl { width: 100px; font-size: 24px; }
  .er__feld { flex-basis: 100%; max-width: 330px; }
  .er__zelle { min-height: 32px; }
}
@media (prefers-reduced-motion: reduce) { .er__zeile, .er__kasten, .er__tipp, .er__schluss, .er__frage, .er__muster, .er__zahl--falsch { animation: none; } }
</style>
