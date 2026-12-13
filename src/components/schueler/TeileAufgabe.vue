<script setup lang="ts">
/* Aufgabe mit mehreren Teilen (Lektionen): Die Teile kommen nacheinander und bauen aufeinander auf.
   Pro Teil zwei Versuche: der erste Fehler gibt einen Tipp (zum Fehler passend, ohne die Lösung), der zweite zeigt die Lösung.
   Am Ende meldet die Komponente, ob alle Teile ohne Lösung-Anzeige richtig waren. */
import { computed, nextTick, ref, watch } from 'vue'
import type { AufgabeTeile } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ teile: AufgabeTeile; gesperrt?: boolean }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean] }>()

type Ausgang = 'offen' | 'richtig' | 'loesung'
const nr = ref(0)
const ausgang = ref<Ausgang[]>(props.teile.teile.map(() => 'offen'))
const gegeben = ref<string[]>(props.teile.teile.map(() => ''))
const eingabe = ref('')
const wahl = ref(-1)
const fehler = ref(0)
const tipp = ref('')
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const feldWahl = ref<string[]>([])

const teil = computed(() => props.teile.teile[nr.value])
const alle = computed(() => nr.value >= props.teile.teile.length)
const bereit = computed(() => (teil.value?.art === 'wahl' ? wahl.value >= 0 : eingabe.value.trim() !== ''))

watch(() => props.teile, () => {
  nr.value = 0
  ausgang.value = props.teile.teile.map(() => 'offen')
  gegeben.value = props.teile.teile.map(() => '')
  eingabe.value = ''
  wahl.value = -1
  fehler.value = 0
  tipp.value = ''
}, { deep: false })

const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function stimmt(): boolean {
  const t = teil.value
  if (!t) return false
  if (t.art === 'wahl') return wahl.value === Number(t.richtig)
  if (t.art === 'term') return termStimmt(eingabe.value, t.richtig)
  return norm(eingabe.value) === norm(t.richtig)
}
function anzeigeRichtig(i: number): string {
  const t = props.teile.teile[i]
  return t.art === 'wahl' ? (t.antworten ?? [])[Number(t.richtig)] ?? '' : t.richtig
}
function geschrieben(): string {
  const t = teil.value
  return t.art === 'wahl' ? (t.antworten ?? [])[wahl.value] ?? '' : eingabe.value.trim()
}
function fehlerText(): string {
  const t = teil.value
  const g = t.art === 'wahl' ? String(wahl.value) : eingabe.value
  const f = t.fehler?.find((x) => (t.art === 'term' ? termStimmt(g, x.antwort) : norm(g) === norm(x.antwort)))
  return f?.text ?? t.tipp ?? 'Das stimmt noch nicht. Überlege noch einmal.'
}
function weiterZumNaechsten() {
  nr.value += 1
  eingabe.value = ''
  wahl.value = -1
  fehler.value = 0
  tipp.value = ''
  if (nr.value >= props.teile.teile.length) emit('fertig', ausgang.value.every((a) => a === 'richtig'))
  else nextTick(() => feld.value?.focus())
}
function pruefen() {
  if (props.gesperrt || alle.value || !bereit.value) return
  gegeben.value[nr.value] = geschrieben()
  if (stimmt()) {
    ausgang.value[nr.value] = 'richtig'
    tipp.value = ''
    setTimeout(weiterZumNaechsten, 650)
    return
  }
  fehler.value += 1
  wackeln.value = false
  nextTick(() => { wackeln.value = true; setTimeout(() => { wackeln.value = false }, 500) })
  if (fehler.value >= 2) {
    ausgang.value[nr.value] = 'loesung'
    tipp.value = ''
    setTimeout(weiterZumNaechsten, 1900)
    return
  }
  tipp.value = fehlerText()
}
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  const t = teil.value
  const w = t.art === 'term' ? bereinigeTermFeld(el.value) : t.art === 'zahl' ? el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 8) : el.value
  el.value = w
  eingabe.value = w
}
void feldWahl
</script>

<template>
  <div class="teile">
    <ol class="teile__liste">
      <li
        v-for="(t, i) in teile.teile" :key="i" class="teil"
        :class="{ 'teil--aktiv': i === nr && !alle, 'teil--zu': i > nr, 'teil--ok': ausgang[i] === 'richtig', 'teil--loesung': ausgang[i] === 'loesung' }"
      >
        <div class="teil__kopf">
          <span class="teil__nr" aria-hidden="true">
            <template v-if="ausgang[i] === 'richtig'">✓</template>
            <template v-else-if="ausgang[i] === 'loesung'">!</template>
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span class="teil__frage">{{ t.frage }}</span>
        </div>
        <div v-if="ausgang[i] !== 'offen'" class="teil__antwort">
          <template v-if="ausgang[i] === 'richtig'">{{ gegeben[i] }}</template>
          <template v-else>Richtig ist: <b>{{ anzeigeRichtig(i) }}</b></template>
        </div>
        <form v-else-if="i === nr" class="teil__eingabe" @submit.prevent="pruefen">
          <div v-if="t.art === 'wahl'" class="teil__wahl" role="radiogroup">
            <button
              v-for="(a, k) in t.antworten" :key="k" type="button" class="teil__option" :class="{ 'teil__option--an': wahl === k, 'teil__option--falsch': wackeln && wahl === k }"
              role="radio" :aria-checked="wahl === k" :disabled="gesperrt" @click="wahl = k; tipp = ''"
            >{{ a }}</button>
          </div>
          <template v-else>
            <label v-if="t.etikett" class="teil__etikett" :for="`teil-${i}`">{{ t.etikett }}</label>
            <input
              :id="`teil-${i}`" :ref="(el) => { if (i === nr) feld = el as HTMLInputElement | null }" class="teil__feld" :class="{ 'teil__feld--falsch': wackeln, 'teil__feld--term': t.art === 'term' }" type="text"
              :inputmode="t.art === 'zahl' ? 'decimal' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14"
              :value="eingabe" :disabled="gesperrt" @input="eintippen"
            />
          </template>
          <button type="submit" class="teil__pruefen" :disabled="!bereit || gesperrt">Prüfen</button>
        </form>
        <p v-if="i === nr && tipp" :key="tipp + fehler" class="teil__tipp">{{ tipp }}</p>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.teile { width: min(720px, 100%); margin: 0 auto; }
.teile__liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.teil { border: 2px solid var(--farbe-rand, var(--aufg-gold-rand)); border-radius: var(--radius-kachel, 16px); padding: 12px 16px; background: var(--farbe-flaeche, var(--aufg-zweit-flaeche)); transition: opacity 0.4s, border-color 0.4s; }
.teil--zu { opacity: 0.45; }
.teil--aktiv { border-color: var(--aufg-gold-1); box-shadow: 0 0 0 3px var(--aufg-faerbe-hover); animation: teil-rein 0.4s ease-out; }
.teil--ok { border-color: var(--aufg-richtig); }
.teil--loesung { border-color: var(--aufg-falsch-rand); }
.teil__kopf { display: flex; gap: 12px; align-items: flex-start; }
.teil__nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; }
.teil--ok .teil__nr { background: var(--aufg-richtig); }
.teil--loesung .teil__nr { background: var(--aufg-falsch); }
.teil__frage { font-size: 22px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.teil__antwort { margin: 8px 0 0 42px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.teil__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 10px 0 0 42px; }
.teil__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.teil__feld { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.teil__feld--term { width: 170px; }
.teil__feld:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.teil__feld--falsch { border-color: var(--aufg-falsch); animation: teil-wackeln 0.45s ease-in-out; }
.teil__wahl { display: flex; flex-wrap: wrap; gap: 8px; }
.teil__option { min-height: 50px; padding: 0 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.teil__option--an { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.teil__option--falsch { border-color: var(--aufg-falsch); animation: teil-wackeln 0.45s ease-in-out; }
.teil__pruefen { height: 54px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.teil__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.teil__tipp { margin: 10px 0 0 42px; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); font-size: 19px; font-weight: 600; animation: teil-rein 0.3s ease-out; }
@keyframes teil-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes teil-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .teil { padding: 10px 12px; }
  .teil__frage { font-size: 19px; }
  .teil__eingabe, .teil__tipp, .teil__antwort { margin-left: 0; }
  .teil__feld { width: 100px; height: 50px; font-size: 24px; }
  .teil__feld--term { width: 140px; }
  .teil__option { font-size: 17px; min-height: 46px; }
}
@media (prefers-reduced-motion: reduce) { .teil--aktiv, .teil__tipp { animation: none; } }
</style>
