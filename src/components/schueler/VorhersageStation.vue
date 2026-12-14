<script setup lang="ts">
/* Station «Vorhersagen und prüfen»: Das Kind schätzt (nicht richtig oder falsch), prüft mit dem Regler, rechnet den Unterschied aus
   und rechnet dann weiter entfernte Figuren. Zwei Versuche pro Frage: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { REGLER_MAX, type Vorhersage } from '../../api/lernenL1'
import { streifenAnzahl } from '../../api/plaettchen'
import PlaettchenFigur from './PlaettchenFigur.vue'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'

const props = defineProps<{ daten: Vorhersage; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const st = computed(() => ({ s: props.daten.s, k: props.daten.k }))
const A = (n: number) => streifenAnzahl(st.value, n)
const rede = ref(z('rede', 1))
const schaetzText = ref(z('schaetzText', ''))
const schaetz = ref<number | null>(z<number | null>('schaetz', null))
const wert = ref(z('wert', 3))
const erreicht = ref(z('erreicht', false))
const gezeigt = ref(z('gezeigt', 3))
const echt = computed(() => A(props.daten.m))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function zahlTippen(e: Event, ziel: 'schaetz' | 'antwort') {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  if (ziel === 'schaetz') schaetzText.value = el.value
  else { eingabe.value = el.value; qTipp.value = '' }
}
function schaetzen() {
  const z = Number(norm(schaetzText.value))
  if (!Number.isFinite(z) || schaetzText.value.trim() === '') return
  schaetz.value = z
}
function reglerBewegt(e: Event) {
  wert.value = Number((e.target as HTMLInputElement).value)
  gezeigt.value = wert.value
  if (wert.value === props.daten.m && !erreicht.value) { erreicht.value = true; nextTick(() => feld.value?.focus()) }
}

/* Fragen: zuerst «Wie weit daneben?», dann die Rechenfragen */
const daneben = computed(() => (schaetz.value === null ? 0 : Math.abs(schaetz.value - echt.value)))
const alleFragen = computed(() => {
  const z = schaetz.value ?? 0
  return [
    {
      text: `Du hast ${z} geschätzt. Figur ${props.daten.m} hat ${echt.value} Plättchen. Wie weit warst du daneben?`, etikett: 'Unterschied:', richtig: daneben.value,
      fehler: [{ antwort: String(z + echt.value), text: 'Das ist beides zusammengezählt. Gesucht ist der Abstand zwischen den beiden Zahlen.' }],
      tipp: 'Ziehe die kleinere Zahl von der grösseren ab.', hinweise: ['Der Unterschied ist der Abstand zwischen deiner Schätzung und der echten Zahl.'], danach: undefined as string | undefined, regler: undefined as number | undefined,
    },
    ...props.daten.fragen,
  ]
})
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', ['offen', ...props.daten.fragen.map(() => 'offen' as const)]))
const qGegeben = ref<string[]>(z('qGegeben', ['', ...props.daten.fragen.map(() => '')]))
const eingabe = ref(z('eingabe', ''))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))

/* Rechenweg zum Mitmachen: erst die Schritte, dann die Plättchen insgesamt; die Sprünge erscheinen nacheinander */
const w = computed(() => props.daten.weg)
const wegFragen = computed(() => [
  {
    text: `Du kennst Figur ${w.value.von}: ${w.value.vonAnzahl} Plättchen. Wie viele Schritte sind es von Figur ${w.value.von} bis Figur ${w.value.ziel}?`, etikett: 'Schritte:', richtig: w.value.schritte,
    fehler: [
      { antwort: String(w.value.ziel), text: `Das ist die Nummer der Zielfigur. Gesucht sind die Schritte von Figur ${w.value.von} aus.` },
      { antwort: String(w.value.schritte + 1), text: 'Zähle die Sprünge zwischen den Figuren, nicht die Figuren selbst.' },
    ],
    tipp: 'Ziehe die kleinere Figurnummer von der grösseren ab.', hinweis: 'Jeder Schritt führt zur nächsten Figur.',
  },
  {
    text: `Bei jedem Schritt kommen ${w.value.k} Plättchen dazu. Wie viele Plättchen kommen in ${w.value.schritte} Schritten insgesamt dazu?`, etikett: 'Dazu:', richtig: w.value.summe,
    fehler: [
      { antwort: String(w.value.k + w.value.schritte), text: 'Jeder Schritt bringt gleich viele Plättchen. Rechne mal, nicht plus.' },
      { antwort: String(w.value.ergebnis), text: `Das sind schon alle Plättchen von Figur ${w.value.ziel}. Gesucht sind nur die dazukommenden.` },
    ],
    tipp: `${w.value.schritte} Schritte mit je ${w.value.k} Plättchen: Rechne ${w.value.schritte} ⋅ ${w.value.k}.`, hinweis: 'Alle Schritte bringen gleich viele Plättchen.',
  },
])
const wNr = ref(z('wNr', 0))
const wAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('wAusgang', ['offen', 'offen']))
const wGegeben = ref<string[]>(z('wGegeben', ['', '']))
const wEin = ref(z('wEin', ''))
const wVersuch = ref(z('wVersuch', 0))
const wTipp = ref(z('wTipp', ''))
const wHinweis = ref(z('wHinweis', false))
const spruenge = ref(z('spruenge', 0))
const wFeld = ref<HTMLInputElement | null>(null)
const wackelnW = ref(false)
const wegFertig = computed(() => wNr.value >= 2)
function wegEintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  wEin.value = el.value
  wTipp.value = ''
}
function wegHinweis() { if (!wHinweis.value) { wHinweis.value = true; hinweiseBenutzt.value += 1 } }
function sprungeZeigen() {
  const schritt = () => {
    if (spruenge.value >= w.value.schritte) return
    spruenge.value += 1
    zeiten.push(window.setTimeout(schritt, 420))
  }
  schritt()
}
function wegWeiter(ms: number) {
  zeiten.push(window.setTimeout(() => {
    if (wNr.value === 0) sprungeZeigen()
    wNr.value += 1
    wEin.value = ''
    wVersuch.value = 0
    wTipp.value = ''
    wHinweis.value = false
    if (wNr.value >= 2) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', qAusgang.value.every((a) => a === 'richtig') && wAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value) }
    } else nextTick(() => wFeld.value?.focus())
  }, ms))
}
function wegPruefen() {
  const f = wegFragen.value[wNr.value]
  if (!f || wEin.value.trim() === '') return
  wGegeben.value[wNr.value] = wEin.value.trim()
  if (norm(wEin.value) === String(f.richtig)) { wAusgang.value[wNr.value] = 'richtig'; wegWeiter(700); return }
  wVersuch.value += 1
  wackelnW.value = false
  requestAnimationFrame(() => { wackelnW.value = true; window.setTimeout(() => { wackelnW.value = false }, 500) })
  if (wVersuch.value >= 2) { wAusgang.value[wNr.value] = 'loesung'; wegWeiter(2000); return }
  wTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(wEin.value))?.text ?? f.tipp
}
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)
const frage = computed(() => alleFragen.value[qNr.value])
const fertig = computed(() => qNr.value >= alleFragen.value.length)
function hinweisFrage() {
  if (qHinweis.value < (frage.value?.hinweise.length ?? 0)) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefenFrage() {
  const f = frage.value
  if (!f || eingabe.value.trim() === '') return
  qGegeben.value[qNr.value] = eingabe.value.trim()
  if (norm(eingabe.value) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiterFrage(f.regler, 1000); return }
  qVersuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiterFrage(f.regler, 2400); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(eingabe.value))?.text ?? f.tipp
}
/** Nach einer Rechenfrage springt der Regler schrittweise auf die gefragte Figur: Die Plättchen kommen nacheinander dazu */
function weiterFrage(reglerZiel: number | undefined, ms: number) {
  if (reglerZiel !== undefined) {
    const ziel = Math.min(reglerZiel, REGLER_MAX)
    const schritt = () => {
      if (wert.value === ziel) return
      wert.value += wert.value < ziel ? 1 : -1
      gezeigt.value = wert.value
      zeiten.push(window.setTimeout(schritt, 220))
    }
    schritt()
  }
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value < alleFragen.value.length) nextTick(() => feld.value?.focus())
    else nextTick(() => wFeld.value?.focus())
  }, Math.max(ms, reglerZiel !== undefined ? Math.abs(Math.min(reglerZiel, REGLER_MAX) - wert.value) * 220 + 700 : 0)))
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < alleFragen.value.length && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  const sprung = alleFragen.value.slice(0, qNr.value).map((f) => f.regler).filter((x): x is number => x !== undefined).pop()
  if (sprung !== undefined) { wert.value = Math.min(sprung, REGLER_MAX); gezeigt.value = wert.value }
  if (wNr.value < 2 && wAusgang.value[wNr.value] !== 'offen') { wNr.value += 1; wEin.value = ''; wVersuch.value = 0; wTipp.value = ''; wHinweis.value = false }
  if (wNr.value >= 1) spruenge.value = w.value.schritte
  if (wNr.value >= 2) {
    fertigGemeldet.value = true
    nextTick(() => emit('fertig', qAusgang.value.every((a) => a === 'richtig') && wAusgang.value.every((a) => a === 'richtig'), hinweiseBenutzt.value))
  }
}
standMelden(() => ({ rede: rede.value, schaetzText: schaetzText.value, schaetz: schaetz.value, wert: wert.value, erreicht: erreicht.value, gezeigt: gezeigt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value, hinweiseBenutzt: hinweiseBenutzt.value, wNr: wNr.value, wAusgang: wAusgang.value, wGegeben: wGegeben.value, wEin: wEin.value, wVersuch: wVersuch.value, wTipp: wTipp.value, wHinweis: wHinweis.value, spruenge: spruenge.value }), (s) => emit('stand', s))

/** Für die Lehrperson: schätzt, zieht den Regler beziehungsweise trägt die richtige Zahl ein */
function richtigEinsetzen() {
  if (schaetz.value === null) { schaetzText.value = String(Math.max(1, echt.value - 4)); return }
  if (!erreicht.value) { wert.value = props.daten.m; gezeigt.value = wert.value; erreicht.value = true; nextTick(() => feld.value?.focus()); return }
  if (fertig.value && !wegFertig.value) { wEin.value = String(wegFragen.value[wNr.value].richtig); wTipp.value = ''; return }
  if (frage.value) { eingabe.value = String(frage.value.richtig); qTipp.value = '' }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="vs">
    <div class="vs__rede" aria-live="polite">
      <p class="vs__zeile vs__zeile--da">{{ daten.rede }}</p>
      <p class="vs__zeile vs__zeile--auftrag" :class="{ 'vs__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="vs__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="vs__kasten vs__vorn" :aria-label="daten.bildText">
        <div v-for="m in [1, 2, 3]" :key="m" class="vs__fig">
          <div class="vs__name">Figur {{ m }}</div>
          <PlaettchenFigur :p="st" :n="m" :platz-n="3" klein />
        </div>
      </section>

      <form v-if="schaetz === null" class="vs__eingabe" @submit.prevent="schaetzen">
        <label class="vs__etikett" for="vs-schaetz">Meine Schätzung für Figur {{ daten.m }}:</label>
        <input id="vs-schaetz" class="vs__zahl" type="text" inputmode="numeric" autocomplete="off" :value="schaetzText" @input="zahlTippen($event, 'schaetz')" />
        <button type="submit" class="vs__pruefen" :disabled="schaetzText.trim() === ''">Schätzung abgeben</button>
      </form>
      <p v-else class="vs__antwort">Meine Schätzung: <b>{{ schaetz }}</b></p>

      <section v-if="schaetz !== null" class="vs__kasten vs__regler">
        <p class="vs__auftrag">{{ erreicht ? (gezeigt === daten.m ? `Figur ${daten.m} hat ${echt} Plättchen.` : `Du hast Figur ${daten.m} geprüft: ${echt} Plättchen.`) : `Ziehe den Regler auf Figur ${daten.m}. Die Figur wächst mit.` }}</p>
        <div class="vs__bild">
          <div class="vs__name">Figur {{ gezeigt }}</div>
          <PlaettchenFigur :p="st" :n="gezeigt" :platz-n="REGLER_MAX" ein />
        </div>
        <label class="vs__reglerzeile">
          <span class="vs__klein">Figur 1</span>
          <input class="vs__range" type="range" min="1" :max="REGLER_MAX" step="1" :value="wert" :aria-label="`Figurnummer, jetzt Figur ${wert}`" @input="reglerBewegt" />
          <span class="vs__klein">Figur {{ REGLER_MAX }}</span>
        </label>
      </section>

      <template v-if="erreicht">
        <section v-for="(f, i) in alleFragen" v-show="i <= qNr" :key="i" class="vs__frage" :class="{ 'vs__frage--ok': qAusgang[i] === 'richtig', 'vs__frage--loesung': qAusgang[i] === 'loesung', 'vs__frage--aktiv': i === qNr }">
          <p class="vs__text">{{ f.text }}</p>
          <p v-if="qAusgang[i] === 'richtig'" class="vs__antwort">{{ qGegeben[i] }} ✓</p>
          <p v-else-if="qAusgang[i] === 'loesung'" class="vs__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
          <form v-else-if="i === qNr" class="vs__eingabe" @submit.prevent="pruefenFrage">
            <label class="vs__etikett" :for="`vs-${i}`">{{ f.etikett }}</label>
            <input :id="`vs-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="vs__zahl" :class="{ 'vs__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="zahlTippen($event, 'antwort')" />
            <button type="submit" class="vs__pruefen" :disabled="eingabe.trim() === ''">Prüfen</button>
            <button type="button" class="vs__hinweisknopf" :disabled="qHinweis >= f.hinweise.length" @click="hinweisFrage">Hinweis</button>
          </form>
          <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="vs__hinweis">{{ f.hinweise.slice(0, qHinweis).join(' ') }}</p>
          <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="vs__tipp">{{ qTipp }}</p>
          <p v-if="qAusgang[i] !== 'offen' && f.danach" class="vs__schluss">{{ f.danach }}</p>
        </section>
        <section v-if="fertig" class="vs__weg" aria-label="Rechenweg">
          <p class="vs__text vs__text--fett">So kommst du zu Figur {{ w.ziel }}, ohne zu zeichnen:</p>
          <div class="vs__kette" aria-hidden="true">
            <div class="vs__chip vs__chip--da"><b>Figur {{ w.von }}</b><span>{{ w.vonAnzahl }}</span></div>
            <div v-for="i in w.schritte" :key="i" class="vs__paar">
              <div class="vs__pfeil" :class="{ 'vs__pfeil--da': spruenge >= i }">+{{ w.k }}</div>
              <div class="vs__chip" :class="{ 'vs__chip--da': spruenge >= i, 'vs__chip--ziel': i === w.schritte }"><b>Figur {{ w.von + i }}</b><span>{{ spruenge >= i ? w.vonAnzahl + i * w.k : '?' }}</span></div>
            </div>
          </div>
          <div v-for="(f, i) in wegFragen" v-show="i <= wNr" :key="i" class="vs__wfrage" :class="{ 'vs__frage--ok': wAusgang[i] === 'richtig', 'vs__frage--loesung': wAusgang[i] === 'loesung' }">
            <p class="vs__text">{{ f.text }}</p>
            <p v-if="wAusgang[i] === 'richtig'" class="vs__antwort">{{ wGegeben[i] }} ✓</p>
            <p v-else-if="wAusgang[i] === 'loesung'" class="vs__antwort">Richtig ist: <b>{{ f.richtig }}</b></p>
            <form v-else-if="i === wNr" class="vs__eingabe" @submit.prevent="wegPruefen">
              <label class="vs__etikett" :for="`vw-${i}`">{{ f.etikett }}</label>
              <input :id="`vw-${i}`" :ref="(el) => { if (i === wNr) wFeld = el as HTMLInputElement | null }" class="vs__zahl" :class="{ 'vs__zahl--falsch': wackelnW }" type="text" inputmode="numeric" autocomplete="off" :value="wEin" @input="wegEintippen" />
              <button type="submit" class="vs__pruefen" :disabled="wEin.trim() === ''">Prüfen</button>
              <button type="button" class="vs__hinweisknopf" :disabled="wHinweis" @click="wegHinweis">Hinweis</button>
            </form>
            <p v-if="i === wNr && wHinweis && wAusgang[i] === 'offen'" class="vs__hinweis">{{ f.hinweis }}</p>
            <p v-if="i === wNr && wTipp" :key="wTipp + wVersuch" class="vs__tipp">{{ wTipp }}</p>
          </div>
          <p v-if="wegFertig" class="vs__schluss">Figur {{ w.ziel }}: {{ w.vonAnzahl }} + {{ w.schritte }} ⋅ {{ w.k }} = {{ w.vonAnzahl }} + {{ w.summe }} = {{ w.ergebnis }}. {{ daten.lob }}</p>
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.vs { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.vs__rede { display: flex; flex-direction: column; gap: 10px; }
.vs__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.vs__zeile--da { display: block; animation: vs-rein 0.45s ease-out; }
.vs__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.vs__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.vs__kasten { padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: vs-rein 0.45s ease-out; }
.vs__vorn { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.vs__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.vs__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
.vs__regler { display: flex; flex-direction: column; gap: 10px; }
.vs__auftrag { margin: 0; font-size: 20px; font-weight: 700; text-align: center; min-height: 28px; }
.vs__bild { width: 100%; max-width: 640px; margin: 0 auto; }
.vs__reglerzeile { display: flex; align-items: center; gap: 12px; width: 100%; max-width: 640px; margin: 0 auto; }
.vs__range { flex: 1; min-width: 0; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; }
.vs__klein { font-size: 16px; font-weight: 600; opacity: 0.85; white-space: nowrap; }
.vs__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.vs__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.vs__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.vs__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.vs__zahl--falsch { border-color: var(--aufg-falsch); animation: vs-wackeln 0.45s ease-in-out; }
.vs__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.vs__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.vs__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.vs__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.vs__hinweis, .vs__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.vs__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: vs-rein 0.3s ease-out; }
.vs__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: vs-rein 0.4s ease-out; }
.vs__weg { display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-1); animation: vs-rein 0.4s ease-out; }
.vs__text--fett { font-weight: 800; color: var(--aufg-gold-text); }
.vs__kette { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 4px; }
.vs__paar { display: flex; align-items: center; flex-wrap: nowrap; gap: 4px; }
.vs__chip { display: flex; flex-direction: column; align-items: center; min-width: 84px; padding: 6px 8px; border-radius: 12px; border: 2px dashed var(--aufg-gold-rand); opacity: 0.35; transition: opacity 0.4s, transform 0.4s, border-color 0.4s; }
.vs__chip b { font-size: 15px; } .vs__chip span { font-size: 24px; font-weight: 800; }
.vs__chip--da { opacity: 1; border-style: solid; border-color: var(--aufg-gold-1); animation: vs-hupf 0.45s ease-out; }
.vs__chip--ziel.vs__chip--da { border-color: var(--aufg-richtig); }
.vs__pfeil { min-width: 44px; text-align: center; font-size: 18px; font-weight: 800; color: var(--aufg-gold-text); opacity: 0.2; transition: opacity 0.4s; }
.vs__pfeil::after { content: ' →'; }
.vs__pfeil--da { opacity: 1; }
.vs__wfrage { display: flex; flex-direction: column; gap: 10px; padding: 10px 14px; border-radius: 12px; border: 2px solid var(--aufg-gold-1); }
@keyframes vs-hupf { from { transform: translateY(-10px) scale(0.85); opacity: 0; } }
.vs__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: vs-rein 0.4s ease-out; }
.vs__frage--aktiv { border-color: var(--aufg-gold-1); }
.vs__frage--ok { border-color: var(--aufg-richtig); }
.vs__frage--loesung { border-color: var(--aufg-falsch-rand); }
.vs__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.vs__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
@keyframes vs-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes vs-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .vs__zeile, .vs__schluss, .vs__text { font-size: 18px; }
  .vs__zahl { width: 100px; font-size: 24px; }
  .vs__klein { font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) { .vs__zeile, .vs__kasten, .vs__tipp, .vs__schluss, .vs__frage, .vs__zahl--falsch { animation: none; } }
</style>
