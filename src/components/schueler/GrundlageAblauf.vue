<script setup lang="ts">
/* Eine Grundlage: Schritt für Schritt (zeigen, fragen). Nach einer falschen Antwort kommt dasselbe nochmal mit einem anderen Beispiel.
   Der Stand (Schritt und Antworten) wird gemeldet und vom Elternteil gespeichert. */
import { computed } from 'vue'
import type { GrundlageSchritt, GrundlageStand } from '../../api'
import FigurenReihe from './FigurenReihe.vue'

const props = defineProps<{ schritte: GrundlageSchritt[]; stand: GrundlageStand; titel: string }>()
const emit = defineEmits<{ stand: [GrundlageStand]; uebersicht: [] }>()

/** Richtig zählt nur, wenn die Antwort stimmt und das Kind keinen Hinweis gebraucht hat */
function zaehltRichtig(s: Extract<GrundlageSchritt, { art: 'frage' }>): boolean {
  const a = props.stand.a[s.id]
  return a !== undefined && s.optionen[a].richtig && (props.stand.h?.[s.id] ?? 0) === 0
}
interface Eintrag { s: GrundlageSchritt; nr: number; nochmal: boolean }
/** Die Schritte in der richtigen Reihenfolge, mit dem «anderen Beispiel» nach jeder falschen Antwort */
const flach = computed<Eintrag[]>(() => {
  const aus: Eintrag[] = []
  props.schritte.forEach((s, i) => {
    aus.push({ s, nr: i + 1, nochmal: false })
    if (s.art === 'frage' && props.stand.a[s.id] !== undefined && !zaehltRichtig(s)) {
      /* Weitere Beispiele, bis das Kind zweimal hintereinander richtig hat */
      let reihe = 0
      for (const n of s.nochmal ?? []) {
        aus.push({ s: n, nr: i + 1, nochmal: true })
        if (n.art !== 'frage') continue
        const a = props.stand.a[n.id]
        if (a === undefined) break
        reihe = zaehltRichtig(n) ? reihe + 1 : 0
        if (reihe >= 2) break
      }
    }
  })
  return aus
})
const i = computed(() => Math.min(props.stand.i, flach.value.length - 1))
const aktuell = computed(() => flach.value[i.value])
const schritt = computed(() => aktuell.value.s)
const letzter = computed(() => i.value === flach.value.length - 1)

const gewaehlt = computed(() => (schritt.value.art === 'frage' ? props.stand.a[schritt.value.id] : undefined))
const geprueft = computed(() => gewaehlt.value !== undefined)
const gewaehltOption = computed(() => (schritt.value.art === 'frage' && gewaehlt.value !== undefined ? schritt.value.optionen[gewaehlt.value] : null))
const kannWeiter = computed(() => schritt.value.art === 'zeigen' || geprueft.value)

/** Wie viele Hinweise das Kind bei dieser Frage geöffnet hat. Geöffnete Hinweise bleiben stehen (auch nach der Antwort und nach dem Neuladen). */
const hinweis = computed(() => (schritt.value.art === 'frage' ? props.stand.h?.[schritt.value.id] ?? 0 : 0))
function hinweisOeffnen() {
  if (schritt.value.art === 'frage' && hinweis.value < 2) emit('stand', { ...props.stand, h: { ...props.stand.h, [schritt.value.id]: hinweis.value + 1 } })
}
const folge = computed(() => {
  const s = schritt.value
  if (s.art !== 'frage') return s.folge
  const leuchtet = geprueft.value || hinweis.value >= 2
  return leuchtet ? { ...s.folge, leuchten: s.hinweisLeuchten } : s.folge
})

const BUCHSTABEN = ['A', 'B', 'C']
function waehlen(n: number) {
  if (schritt.value.art !== 'frage' || geprueft.value) return
  emit('stand', { ...props.stand, a: { ...props.stand.a, [schritt.value.id]: n } })
}
function weiter() {
  if (!kannWeiter.value) return
  if (letzter.value) emit('uebersicht')
  else emit('stand', { ...props.stand, i: i.value + 1 })
}
function zurueck() {
  if (i.value > 0) emit('stand', { ...props.stand, i: i.value - 1 })
  else emit('uebersicht')
}
const schrittText = computed(() => (aktuell.value.nochmal ? (aktuell.value.s.id.endsWith('-z') ? 'Nochmal erklärt' : 'Noch ein Beispiel') : `Schritt ${aktuell.value.nr} von ${props.schritte.length}`))
</script>

<template>
  <section class="ga">
    <div class="ga__art">Grundlagen</div>
    <h2 class="ga__titel">{{ titel }}</h2>
    <div class="ga__punkte" aria-hidden="true">
      <span v-for="(_, k) in schritte" :key="k" class="ga__punkt" :class="{ 'ga__punkt--da': k + 1 < aktuell.nr, 'ga__punkt--jetzt': k + 1 === aktuell.nr }" />
    </div>
    <div class="ga__schritt">{{ schrittText }}</div>

    <div class="ga__mitte">
      <p v-if="schritt.art === 'zeigen'" class="ga__oben">{{ schritt.oben }}</p>
      <h3 v-else class="ga__oben ga__oben--frage">{{ schritt.frage }}</h3>

      <FigurenReihe :folge="folge" />

      <p v-if="schritt.art === 'zeigen'" class="ga__unten">{{ schritt.unten }}</p>

      <template v-else>
        <div class="ga__wahl" role="radiogroup" :aria-label="schritt.frage">
          <button
            v-for="(o, k) in schritt.optionen"
            :key="k"
            type="button"
            role="radio"
            :aria-checked="gewaehlt === k"
            class="ga__option"
            :class="[
              `ga__option--${BUCHSTABEN[k].toLowerCase()}`,
              geprueft ? { 'ga__option--richtig': o.richtig, 'ga__option--falsch': gewaehlt === k && !o.richtig, 'ga__option--blass': !o.richtig && gewaehlt !== k } : {},
            ]"
            :disabled="geprueft"
            @click="waehlen(k)"
          >
            <span class="ga__buchstabe">{{ BUCHSTABEN[k] }}</span>
            <span>{{ o.text }}</span>
          </button>
        </div>
        <button v-if="!geprueft && hinweis < 2" type="button" class="ga__hinweisknopf" @click="hinweisOeffnen">{{ hinweis === 0 ? 'Hinweis' : 'Noch ein Hinweis' }}</button>
        <p v-for="h in hinweis" :key="h" class="ga__hinweis">{{ schritt.hinweise[h - 1] }}</p>
        <p v-if="gewaehltOption" class="ga__rueck" :class="zaehltRichtig(schritt) ? 'ga__rueck--richtig' : 'ga__rueck--falsch'" role="status">
          <template v-if="zaehltRichtig(schritt)">{{ schritt.richtigText }}</template>
          <template v-else-if="gewaehltOption.richtig">Richtig, aber du hast einen Hinweis gebraucht. Darum üben wir es noch einmal.</template>
          <template v-else>Nicht ganz. {{ gewaehltOption.warum }} {{ aktuell.nochmal ? schritt.hinweise[1] : 'Schauen wir es noch einmal an.' }}</template>
        </p>
      </template>
    </div>
  </section>

  <footer class="ga__unten-leiste">
    <button type="button" class="ga__zweit" @click="zurueck">Zurück</button>
    <button type="button" class="ga__weiter" :disabled="!kannWeiter" @click="weiter">{{ letzter ? 'Zur Übersicht' : 'Weiter' }}</button>
  </footer>
</template>

<style scoped>
.ga { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 640px; padding: 28px 32px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.ga__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-fach); }
.ga__titel { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-text-leise); }
.ga__punkte { display: flex; gap: 8px; }
.ga__punkt { flex: 1; height: 8px; border-radius: 4px; background: var(--aufg-chip-flaeche); }
.ga__punkt--da { background: var(--farbe-akzent-dunkel); }
.ga__punkt--jetzt { background: var(--aufg-chip-akzent); }
.ga__schritt { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
/* Alles genau in der Mitte, Fenster immer gleich hoch */
.ga__mitte { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; text-align: center; }
.ga__oben { margin: 0; max-width: 780px; font-size: 32px; font-weight: 700; line-height: 1.2; text-wrap: balance; color: var(--aufg-frage-text); }
.ga__oben--frage { font-size: 30px; }
.ga__unten { margin: 0; max-width: 780px; font-size: 24px; font-weight: 500; line-height: 1.3; text-wrap: balance; color: var(--aufg-text-leise); }
.ga__wahl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; width: 100%; max-width: 640px; }
.ga__option {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; justify-content: center; gap: 14px; height: 72px; box-sizing: border-box; padding: 0 16px; border: 0; border-radius: 12px;
  background: linear-gradient(180deg, var(--a1), var(--a2)); box-shadow: 0 4px 0 var(--kante); color: var(--aufg-frage-text);
  font-family: inherit; font-size: 30px; font-weight: 700; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease, opacity 0.15s ease;
}
.ga__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.ga__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.ga__option:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.05); }
.ga__option:disabled { cursor: default; }
.ga__buchstabe { flex: none; width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.ga__option--richtig { outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.ga__option--falsch { outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.ga__option--blass { opacity: 0.6; }
.ga__hinweisknopf { display: inline-flex; align-items: center; justify-content: center; height: 48px; padding: 0 22px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.ga__hinweisknopf:hover { filter: brightness(1.15); }
.ga__hinweis, .ga__rueck { margin: 0; max-width: 700px; padding: 12px 18px; border-radius: 12px; font-size: 21px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.ga__hinweis { background: var(--aufg-hinweis-karte); border: 2px solid var(--aufg-hinweis-rand); color: var(--aufg-hinweis-etikett); }
.ga__rueck--richtig { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-richtig-2); color: var(--aufg-frage-text); }
.ga__rueck--falsch { background: var(--aufg-chip-flaeche); border: 2px solid var(--aufg-falsch-2); color: var(--aufg-frage-text); }
.ga__unten-leiste { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.ga__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 260px; height: 66px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-family: inherit; font-size: 22px; font-weight: 700; cursor: pointer; }
.ga__weiter:disabled { opacity: 0.4; cursor: default; }
.ga__weiter:hover:not(:disabled) { filter: brightness(1.04); }
.ga__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 66px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ga__zweit:hover { filter: brightness(1.15); }
@media (max-width: 760px) {
  .ga { padding: 20px 16px; min-height: 0; }
  .ga__oben { font-size: 24px; }
  .ga__oben--frage { font-size: 22px; }
  .ga__unten { font-size: 19px; }
  .ga__wahl { grid-template-columns: 1fr; }
  .ga__weiter, .ga__zweit { width: 100%; min-width: 0; }
}
</style>
