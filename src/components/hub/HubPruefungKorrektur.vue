<script setup lang="ts">
/* Korrektur eines Schülers: Die Seite schlägt Punkte vor, die Lehrperson kann jede Zahl ändern und zu jeder Antwort etwas schreiben. Speichert von selbst. */
import { computed, onBeforeUnmount, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import PruefungTeilFeld from '../schueler/PruefungTeilFeld.vue'
import TermText from '../schueler/TermText.vue'
import { anzeigename, hubPruefungKorrigieren, loesungText, punkteMax, teilKennung, type HubPruefungBlatt, type ProTeil } from '../../api'
import { vorschlag } from '../../api/pruefungFragen'

const props = defineProps<{ pruefungId: string; blatt: HubPruefungBlatt; /** Schon zurückgegeben: Änderungen sieht der Schüler sofort */ zurueck: boolean }>()
const emit = defineEmits<{ gespeichert: [punkte: ProTeil<number>, kommentare: ProTeil<string>]; schliessen: []; schritt: [richtung: 1 | -1] }>()

const punkte = ref<ProTeil<number>>({ ...props.blatt.punkte })
const kommentare = ref<ProTeil<string>>({ ...props.blatt.kommentare })
const kommentarOffen = ref<string[]>(Object.keys(props.blatt.kommentare))
const auto = (i: number, j: number) => vorschlag(props.blatt.loesungen[i][j], props.blatt.fragen[i].teile[j].punkte, props.blatt.antworten[teilKennung(i, j)] ?? '')
const gilt = (i: number, j: number) => punkte.value[teilKennung(i, j)] ?? auto(i, j).punkte
const summe = computed(() => props.blatt.fragen.reduce((s, f, i) => s + f.teile.reduce((x, _, j) => x + gilt(i, j), 0), 0))
const max = computed(() => punkteMax(props.blatt.fragen))
const stufen = (max: number) => Array.from({ length: max * 2 + 1 }, (_, i) => i / 2)
const zahl = (n: number) => (n % 1 ? `${n < 1 ? '' : Math.floor(n)}½` : String(n))
const gleichesBild = (i: number, j: number) => j > 0 && JSON.stringify(props.blatt.fragen[i].teile[j].quadrate) === JSON.stringify(props.blatt.fragen[i].teile[j - 1].quadrate)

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
function setze(kennung: string, n: number) { punkte.value = { ...punkte.value, [kennung]: n }; bald() }
function schreibe(kennung: string, text: string) { kommentare.value = { ...kommentare.value, [kennung]: text }; bald() }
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

    <article v-for="(f, i) in blatt.fragen" :key="i" class="frage" data-thema="schueler">
      <h3>{{ i + 1 }}. {{ f.titel }}</h3>
      <div v-for="(t, j) in f.teile" :key="j" class="teil">
        <PruefungTeilFeld :teil="t" :buchstabe="'abc'[j]" :model-value="blatt.antworten[teilKennung(i, j)] ?? ''" :ohne-bild="gleichesBild(i, j)" nur-lesen>
          <p class="loesung"><span class="leise-s">Lösung:</span> <TermText :text="loesungText(blatt.loesungen[i][j])" /></p>
        </PruefungTeilFeld>
        <div class="bewertung">
          <div class="punkte" role="group" :aria-label="`Punkte für Frage ${i + 1}${'abc'[j]}`">
            <button v-for="n in stufen(t.punkte)" :key="n" type="button" class="punkt" :class="{ 'punkt--an': gilt(i, j) === n, 'punkt--null': gilt(i, j) === n && n === 0, 'punkt--teil': gilt(i, j) === n && n > 0 && n < t.punkte }" :aria-pressed="gilt(i, j) === n" @click="setze(teilKennung(i, j), n)">{{ zahl(n) }}</button>
            <span class="leise-s">{{ t.punkte === 1 ? 'Punkt' : 'Punkte' }}</span>
          </div>
          <span class="leise-s">{{ auto(i, j).grund }}</span>
          <button v-if="!kommentarOffen.includes(teilKennung(i, j))" type="button" class="kommentar" @click="kommentarOffen.push(teilKennung(i, j))">Kommentar schreiben</button>
        </div>
        <AppInput v-if="kommentarOffen.includes(teilKennung(i, j))" :label="`Kommentar zu ${i + 1}${'abc'[j]}`" :model-value="kommentare[teilKennung(i, j)] ?? ''" :zeilen="2" @update:model-value="schreibe(teilKennung(i, j), $event)" />
      </div>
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
h3 { font-size: 20px; color: var(--aufg-gold-text); }
.teil { display: grid; gap: var(--abstand-3); }
.teil + .teil { padding-top: var(--abstand-4); border-top: 1px solid var(--aufg-chip-rand); }
.teil :deep(.pt__frage), .teil :deep(.pt__antwort), .loesung { font-size: 18px; }
.teil :deep(.pt) { gap: 8px; }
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
