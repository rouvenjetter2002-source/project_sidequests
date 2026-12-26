<script setup lang="ts">
/* Korrektur eines Schülers: Die Seite schlägt Punkte vor, die Lehrperson kann jede Zahl ändern und zu jeder Antwort etwas schreiben. Speichert von selbst. */
import { computed, onBeforeUnmount, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import PruefungAufgabe from '../schueler/PruefungAufgabe.vue'
import TermText from '../schueler/TermText.vue'
import { anzeigename, hubPruefungKorrigieren, loesungText, punkteMax, zielStand, ZIEL_ZEICHEN, type HubPruefungBlatt, type ProFrage } from '../../api'
import { vorschlag } from '../../api/pruefungFragen'

const props = defineProps<{ pruefungId: string; blatt: HubPruefungBlatt; /** Schon zurückgegeben: Änderungen sieht der Schüler sofort */ zurueck: boolean }>()
const emit = defineEmits<{ gespeichert: [punkte: ProFrage<number>, kommentare: ProFrage<string>]; schliessen: []; schritt: [richtung: 1 | -1] }>()

const punkte = ref<ProFrage<number>>({ ...props.blatt.punkte })
const kommentare = ref<ProFrage<string>>({ ...props.blatt.kommentare })
const kommentarOffen = ref<string[]>(Object.keys(props.blatt.kommentare))
const auto = (i: number) => vorschlag(props.blatt.loesungen[i], props.blatt.fragen[i].punkte, props.blatt.antworten[i] ?? '')
const gilt = (i: number) => punkte.value[i] ?? auto(i).punkte
const summe = computed(() => props.blatt.fragen.reduce((s, _, i) => s + (gilt(i) ?? 0), 0))
const offeneNr = computed(() => props.blatt.fragen.map((_, i) => i).filter((i) => gilt(i) === null))
const max = computed(() => punkteMax(props.blatt.fragen))
const stufen = (max: number) => Array.from({ length: max * 2 + 1 }, (_, i) => i / 2)
const zahl = (n: number) => (n % 1 ? `${n < 1 ? '' : Math.floor(n)}½` : String(n))

const stand = ref<'ja' | 'laeuft' | 'nein'>('ja')
let uhr = 0
let offen = false
function bald(ms = 700) {
  offen = true
  stand.value = 'laeuft'
  window.clearTimeout(uhr)
  uhr = window.setTimeout(() => void speichern(), ms)
}
async function speichern() {
  if (!offen) return
  window.clearTimeout(uhr)
  offen = false
  const k = Object.fromEntries(Object.entries(kommentare.value).map(([x, t]) => [x, t.trim()]).filter(([, t]) => t))
  const p = { ...punkte.value }
  emit('gespeichert', p, k)
  try {
    await hubPruefungKorrigieren(props.pruefungId, props.blatt.schuelerId, p, k)
    if (!offen) stand.value = 'ja'
  } catch {
    offen = true
    stand.value = 'nein'
    uhr = window.setTimeout(() => void speichern(), 5_000)
  }
}
function setze(kennung: number, n: number) { punkte.value = { ...punkte.value, [kennung]: n }; bald() }
function schreibe(kennung: string | number, text: string) { kommentare.value = { ...kommentare.value, [kennung]: text }; bald() }
onBeforeUnmount(() => { window.clearTimeout(uhr); void speichern() })
</script>

<template>
  <section class="korr" :aria-label="`Korrektur ${anzeigename(blatt)}`">
    <div class="kopf">
      <AppButton text="Zurück" icon="winkel-links" variante="sekundaer" @click="emit('schliessen')" />
      <h2>{{ anzeigename(blatt) }}</h2>
      <span class="summe"><b>{{ summe }}</b> von {{ max }} Punkten</span>
      <span class="leise" role="status">{{ { ja: 'Gespeichert', laeuft: 'Speichert …', nein: 'Nicht gespeichert, prüfe das Internet' }[stand] }}</span>
      <span class="kopf__wechsel">
        <AppButton text="Vorheriger Schüler" nur-icon icon="winkel-links" variante="sekundaer" @click="emit('schritt', -1)" />
        <AppButton text="Nächster Schüler" nur-icon icon="winkel-rechts" variante="sekundaer" @click="emit('schritt', 1)" />
      </span>
    </div>
    <p v-if="zurueck" class="leise">Die Prüfung ist zurückgegeben. Änderungen sieht der Schüler sofort.</p>

    <ul class="ziele" aria-label="Lernziele">
      <li v-for="(f, i) in blatt.fragen" :key="i" :class="`ziel--${gilt(i) === null ? 'offen' : zielStand(gilt(i)!, f.punkte)}`"><span data-thema="schueler" aria-hidden="true">{{ gilt(i) === null ? '?' : ZIEL_ZEICHEN[zielStand(gilt(i)!, f.punkte)] }}</span>{{ i + 1 }}. {{ f.titel }}</li>
    </ul>
    <p v-if="offeneNr.length" class="offen">Bitte selbst bewerten: {{ offeneNr.length === 1 ? 'Aufgabe' : 'Aufgaben' }} {{ offeneNr.map((i) => i + 1).join(', ') }}. Alles andere ist schon korrigiert.</p>

    <article v-for="(f, i) in blatt.fragen" :key="i" class="frage" :class="{ 'frage--offen': gilt(i) === null }" data-thema="schueler">
      <h3>{{ i + 1 }}. {{ f.titel }} <small v-if="f.rechenweg">Mit Rechenweg auf Papier</small></h3>
      <PruefungAufgabe :aufgabe="f" :model-value="blatt.antworten[i] ?? ''" nur-lesen :richtig="f.art === 'mehrfach' ? blatt.loesungen[i].richtig : undefined">
        <p v-if="f.art !== 'mehrfach'" class="loesung"><span class="leise-s">Lösung:</span> <TermText :text="loesungText(blatt.loesungen[i])" /></p>
      </PruefungAufgabe>
      <div class="bewertung">
        <div class="punkte" role="group" :aria-label="`Punkte für Aufgabe ${i + 1}`">
          <button v-for="n in stufen(f.punkte)" :key="n" type="button" class="punkt" :class="{ 'punkt--an': gilt(i) === n, 'punkt--null': gilt(i) === n && n === 0, 'punkt--teil': gilt(i) === n && n > 0 && n < f.punkte }" :aria-pressed="gilt(i) === n" @click="setze(i, n)">{{ zahl(n) }}</button>
          <span class="leise-s">Punkte</span>
        </div>
        <span class="leise-s">{{ auto(i).grund }}</span>
        <button v-if="!kommentarOffen.includes(String(i))" type="button" class="kommentar" @click="kommentarOffen.push(String(i))">Kommentar schreiben</button>
      </div>
      <AppInput v-if="kommentarOffen.includes(String(i))" :label="`Kommentar zu Aufgabe ${i + 1}`" :model-value="kommentare[i] ?? ''" :zeilen="2" @update:model-value="schreibe(i, $event)" />
    </article>

    <AppInput label="Kommentar zur ganzen Prüfung" :model-value="kommentare.gesamt ?? ''" :zeilen="3" @update:model-value="schreibe('gesamt', $event)" />
    <div class="kopf">
      <AppButton text="Zurück" variante="sekundaer" @click="emit('schliessen')" />
      <AppButton text="Nächster Schüler" @click="emit('schritt', 1)" />
    </div>
  </section>
</template>

<style scoped>
.korr { display: grid; gap: var(--abstand-4); min-width: 0; }
h2, h3, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.kopf { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2) var(--abstand-4); }
.kopf__wechsel { display: flex; gap: var(--abstand-2); margin-inline-start: auto; }
.summe b { font-size: var(--text-gross); }
.leise { color: var(--farbe-text-leise); }
.frage { display: grid; gap: var(--abstand-4); min-width: 0; padding: var(--abstand-5); border-radius: var(--radius-flaeche); background: var(--aufg-karte); color: var(--aufg-frage-text); }
.frage h3 small { margin-left: 8px; font-size: 15px; font-weight: 600; color: var(--aufg-text-leise); }
.ziele { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: var(--abstand-2) var(--abstand-4); margin: 0; padding: 0; list-style: none; }
.ziele li { display: flex; align-items: center; gap: var(--abstand-2); }
.ziele span { flex: none; display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-falsch); }
.ziele .ziel--ganz span { background: var(--aufg-richtig); }
.ziele .ziel--halb span { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.ziele .ziel--offen span { background: var(--farbe-text-leise); color: var(--aufg-knopf-text); }
.offen { font-weight: 700; }
.frage--offen { outline: 3px solid var(--aufg-gold-1); outline-offset: -3px; }
h3 { font-size: 20px; color: var(--aufg-gold-text); }
.frage :deep(.pt__frage), .frage :deep(.pt__antwort), .loesung { font-size: 18px; }
.frage :deep(.pt) { gap: 8px; }
.leise-s { color: var(--aufg-text-leise); }
.bewertung { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2) var(--abstand-4); }
.punkte { display: flex; align-items: center; gap: 6px; }
.punkt { min-width: 44px; height: 44px; padding: 0 8px; border: 2px solid var(--aufg-chip-rand); border-radius: 10px; background: var(--aufg-zweit-flaeche); color: inherit; font: inherit; font-weight: 700; cursor: pointer; }
.punkt--an { border-color: var(--aufg-richtig); background: var(--aufg-richtig); }
.punkt--teil { border-color: var(--aufg-gold-1); background: var(--aufg-gold-1); color: var(--aufg-knopf-text); }
.punkt--null { border-color: var(--aufg-falsch); background: var(--aufg-falsch); }
.kommentar { min-height: 44px; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; }
@media (max-width: 760px) { .frage { padding: var(--abstand-4); } }
</style>
