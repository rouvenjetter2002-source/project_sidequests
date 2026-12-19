<script setup lang="ts">
/* Vertiefen (Lernen): Üben im Aussehen von Sidequests, aber ohne Coins und Sterne.
   Eine Aufgabe besteht aus mehreren Teilen; jeder Teil ist eine Karte mit Frage, Antwort und der Leiste «Richtig!» / «Nicht ganz».
   Zwei Versuche: der erste Fehler gibt einen Tipp, der zweite zeigt die Lösung. Hinweise sind gratis.
   Am Ende meldet die Karte, ob alle Teile beim Versuch richtig waren (ok). */
import { computed, nextTick, ref } from 'vue'
import type { AufgabeTeil } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ teile: AufgabeTeil[] }>()
const emit = defineEmits<{ fertig: [ok: boolean]; erklaerung: [] }>()

type Ausgang = 'offen' | 'richtig' | 'loesung'
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
const nr = ref(0)
const ausgang = ref<Ausgang[]>(props.teile.map(() => 'offen'))
const gegeben = ref<string[]>(props.teile.map(() => ''))
const eingabe = ref('')
const gewaehlt = ref(-1)
const falscheWahl = ref<number[]>([])
const fehler = ref(0)
const tipp = ref('')
const hinweisNr = ref(0)
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

const teil = computed(() => props.teile[nr.value])
const status = computed(() => ausgang.value[nr.value])
const hinweisTexte = computed(() => (teil.value?.hinweise ?? []).slice(0, hinweisNr.value))
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
const anzeigeRichtig = (t: AufgabeTeil) => (t.art === 'wahl' ? (t.antworten ?? [])[Number(t.richtig)] ?? '' : t.richtig)
const bereit = computed(() => eingabe.value.trim() !== '')

function pruefe(t: AufgabeTeil, g: string): boolean {
  if (t.art === 'wahl') return Number(g) === Number(t.richtig)
  if (t.art === 'term') return termStimmt(g, t.richtig)
  return norm(g) === norm(t.richtig)
}
function fehlerText(t: AufgabeTeil, g: string): string {
  const f = t.fehler?.find((x) => (t.art === 'term' ? termStimmt(g, x.antwort) : norm(g) === norm(x.antwort)))
  return f?.text ?? t.tipp ?? 'Das stimmt noch nicht. Überlege noch einmal.'
}
function antworte(g: string, text: string) {
  const t = teil.value
  if (!t || status.value !== 'offen') return
  gegeben.value[nr.value] = text
  if (pruefe(t, g)) { ausgang.value[nr.value] = 'richtig'; tipp.value = ''; return }
  fehler.value += 1
  wackeln.value = false
  nextTick(() => { wackeln.value = true; setTimeout(() => { wackeln.value = false }, 500) })
  if (fehler.value >= 2) { ausgang.value[nr.value] = 'loesung'; tipp.value = ''; return }
  tipp.value = fehlerText(t, g)
}
function waehle(k: number) {
  if (status.value !== 'offen' || falscheWahl.value.includes(k)) return
  gewaehlt.value = k
  antworte(String(k), (teil.value.antworten ?? [])[k] ?? '')
  if (status.value === 'offen') falscheWahl.value = [...falscheWahl.value, k]
}
function pruefen() {
  if (!bereit.value) return
  antworte(eingabe.value, eingabe.value.trim())
}
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  const w = teil.value.art === 'term' ? bereinigeTermFeld(el.value) : el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 8)
  el.value = w
  eingabe.value = w
}
function hinweis() {
  if (hinweisNr.value < (teil.value?.hinweise?.length ?? 0)) hinweisNr.value += 1
}
function weiter() {
  if (status.value === 'offen') return
  if (nr.value >= props.teile.length - 1) { emit('fertig', ausgang.value.every((a) => a === 'richtig')); return }
  nr.value += 1
  eingabe.value = ''
  gewaehlt.value = -1
  falscheWahl.value = []
  fehler.value = 0
  tipp.value = ''
  hinweisNr.value = 0
  nextTick(() => feld.value?.focus())
}
/** Für die Lehrperson: setzt die richtige Antwort ein und prüft sie */
function richtigEinsetzen() {
  const t = teil.value
  if (!t || status.value !== 'offen') return
  if (t.art === 'wahl') waehle(Number(t.richtig))
  else { eingabe.value = t.richtig; pruefen() }
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="ub">
    <section class="ub__karte" :class="{ 'ub__karte--richtig': status === 'richtig', 'ub__karte--falsch': status === 'loesung' }" aria-live="polite">
      <ol v-if="nr > 0" class="ub__davor">
        <li v-for="i in nr" :key="i" :class="{ 'ub__davor--loesung': ausgang[i - 1] === 'loesung' }">
          <span class="ub__haken" aria-hidden="true">{{ ausgang[i - 1] === 'richtig' ? '✓' : '!' }}</span>
          <span class="ub__davortext">{{ teile[i - 1].frage }} <b>{{ ausgang[i - 1] === 'richtig' ? gegeben[i - 1] : anzeigeRichtig(teile[i - 1]) }}</b></span>
        </li>
      </ol>

      <h2 class="ub__frage">{{ teil.frage }}</h2>
      <div v-if="teil.streifen && status === 'offen'" class="ub__streifen"><PlaettchenFigur :p="{ s: teil.streifen.s, k: teil.streifen.k }" :n="teil.streifen.n" :neu="teil.streifen.neu" /></div>

      <div v-if="teil.art === 'wahl'" class="ub__antworten">
        <button
          v-for="(a, k) in teil.antworten" :key="`${nr}-${k}`" type="button" class="ub__antwort" :class="[
            `ub__antwort--${'abcdef'[k]}`,
            { 'ub__antwort--richtig': status !== 'offen' && k === Number(teil.richtig),
              'ub__antwort--falsch': falscheWahl.includes(k) || (status === 'loesung' && k === gewaehlt),
              'ub__antwort--blass': (status !== 'offen' && k !== Number(teil.richtig) && k !== gewaehlt) || (status === 'offen' && falscheWahl.includes(k)) }]"
          :disabled="status !== 'offen' || falscheWahl.includes(k)" @click="waehle(k)"
        >
          <span class="ub__buchstabe">{{ BUCHSTABEN[k] }}</span>
          <span class="ub__text">{{ a }}</span>
        </button>
      </div>
      <form v-else class="ub__eingabe" @submit.prevent="pruefen">
        <label v-if="teil.etikett" class="ub__etikett" :for="`ub-${nr}`">{{ teil.etikett }}</label>
        <input
          :id="`ub-${nr}`" :key="nr" ref="feld" class="ub__feld" :class="{ 'ub__feld--term': teil.art === 'term', 'ub__feld--falsch': wackeln, 'ub__feld--richtig': status === 'richtig' }"
          :inputmode="teil.art === 'zahl' ? 'decimal' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14"
          :value="status === 'loesung' ? anzeigeRichtig(teil) : eingabe" :disabled="status !== 'offen'" @input="eintippen"
        />
        <button v-if="status === 'offen'" type="submit" class="ub__pruefen" :disabled="!bereit">Prüfen</button>
      </form>

      <p v-if="tipp && status === 'offen'" :key="tipp + fehler" class="ub__tipp" role="status">{{ tipp }}</p>
      <ul v-if="hinweisTexte.length && status === 'offen'" class="ub__hinweise">
        <li v-for="(h, i) in hinweisTexte" :key="i" class="ub__hinweisbox">
          <span class="ub__glut" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg></span>
          <span class="ub__hinweisinhalt"><small>Hinweis {{ i + 1 }}</small><span>{{ h }}</span></span>
        </li>
      </ul>
      <div v-if="status === 'offen'" class="ub__hilfe">
        <button type="button" class="ub__erkl" @click="emit('erklaerung')">Erklärung ansehen</button>
        <button type="button" class="ub__goldknopf" :disabled="hinweisNr >= (teil.hinweise?.length ?? 0)" @click="hinweis">
          <span class="ub__symbol" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg></span>
          <span class="ub__goldtext"><b>{{ hinweisNr === 0 ? 'Hinweis' : 'Noch ein Hinweis' }}</b><small>Kostet nichts</small></span>
        </button>
      </div>

      <div v-if="status !== 'offen'" class="ub__leiste" :class="status === 'richtig' ? 'ub__leiste--richtig' : 'ub__leiste--falsch'" role="status">
        <span class="ub__kreis" aria-hidden="true">
          <svg v-if="status === 'richtig'" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
          <svg v-else width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </span>
        <span class="ub__titel">{{ status === 'richtig' ? 'Richtig!' : 'Nicht ganz' }}</span>
        <span class="ub__leistentext">
          <template v-if="status === 'richtig'">Das stimmt: {{ gegeben[nr] }}</template>
          <template v-else>Richtig ist: {{ anzeigeRichtig(teil) }}</template>
        </span>
        <span class="ub__rechts">
          <button v-if="status === 'loesung'" type="button" class="ub__erklaerung" @click="emit('erklaerung')">Erklärung ansehen</button>
          <button type="button" class="ub__weiter" @click="weiter">Weiter
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ub { width: 100%; }
.ub__karte { display: flex; flex-direction: column; gap: 16px; box-sizing: border-box; padding: 22px 28px 24px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.ub__karte--richtig { box-shadow: var(--aufg-buehne-schatten), 0 0 0 2px var(--aufg-richtig-rand); }
.ub__karte--falsch { box-shadow: var(--aufg-buehne-schatten), 0 0 0 2px var(--aufg-falsch-rand); }
.ub__davor { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.ub__davor li { display: flex; gap: 10px; align-items: baseline; font-size: 19px; font-weight: 600; color: var(--aufg-leiste-text); opacity: 0.8; }
.ub__haken { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 14px; font-weight: 800; background: var(--aufg-richtig); color: var(--aufg-knopf-text); }
.ub__davor--loesung .ub__haken { background: var(--aufg-falsch); }
.ub__davortext b { color: var(--aufg-gold-text); }
.ub__frage { margin: 0; font-size: clamp(24px, 3.2vw, 34px); font-weight: 700; line-height: 1.25; color: var(--aufg-frage-text); overflow-wrap: anywhere; }
.ub__streifen { max-width: 460px; }
.ub__antworten { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 24px; margin-top: 6px; }
.ub__antwort {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; gap: 18px; width: 100%; min-height: var(--hoehe-aufg-antwort); box-sizing: border-box; padding: 10px 22px;
  border: 0; border-radius: 12px; background: linear-gradient(180deg, var(--a1), var(--a2)); box-shadow: 0 4px 0 var(--kante);
  color: var(--aufg-frage-text); font: inherit; font-size: var(--text-aufg-antwort); font-weight: 700; text-align: left; cursor: pointer;
  transition: transform 0.12s ease, filter 0.12s ease, opacity 0.2s ease;
}
.ub__antwort--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.ub__antwort--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.ub__antwort--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.ub__antwort--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); }
.ub__antwort--f { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); --bu: var(--aufg-antwort-f-buchstabe); }
.ub__antwort:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.05); }
.ub__antwort:not(:disabled):active { transform: translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.ub__antwort:disabled { cursor: default; }
.ub__antwort--blass { opacity: 0.3; }
.ub__antwort--richtig { box-shadow: none; outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; opacity: 1; }
.ub__antwort--falsch { box-shadow: none; outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.ub__buchstabe { flex: none; width: 46px; height: 46px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.ub__text { min-width: 0; line-height: 1.15; overflow-wrap: anywhere; }
.ub__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 4px; }
.ub__etikett { font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); }
.ub__feld { width: 150px; height: 64px; box-sizing: border-box; text-align: center; font: inherit; font-size: 32px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; }
.ub__feld--term { width: 220px; }
.ub__feld:focus { outline: none; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.ub__feld--falsch { border-color: var(--aufg-falsch); animation: ub-wackeln 0.45s ease-in-out; }
.ub__feld--richtig { border-color: var(--aufg-richtig); }
.ub__pruefen { height: 64px; min-width: 160px; padding: 0 26px; border: 0; border-radius: 12px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); }
.ub__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.ub__tipp { margin: 0; padding: 10px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); font-size: 21px; font-weight: 600; animation: ub-rein 0.3s ease-out; }
.ub__hinweise { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ub__hinweisbox { display: flex; align-items: center; gap: 14px; min-height: 72px; box-sizing: border-box; padding: 8px 20px 8px 12px; border-radius: 14px; background: var(--aufg-hinweis-karte); border: 1px solid var(--aufg-hinweis-rand); box-shadow: var(--aufg-hinweis-schatten); animation: ub-rein 0.4s ease-out; }
.ub__glut { flex: none; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 3px 0 var(--aufg-gold-kante), 0 0 18px var(--aufg-hinweis-leuchten); color: var(--aufg-aufstieg-zahl); }
.ub__hinweisinhalt { display: flex; flex-direction: column; gap: 3px; font-size: 23px; font-weight: 600; line-height: 1.25; color: var(--aufg-frage-text); }
.ub__hinweisinhalt small { font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-hinweis-etikett); }
.ub__hilfe { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 14px; margin-top: 4px; }
.ub__goldknopf { display: inline-flex; align-items: center; gap: 14px; height: 76px; box-sizing: border-box; padding: 0 20px 0 12px; border-radius: 14px; border: 0; background: linear-gradient(180deg, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0) 50%), linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante), 0 12px 20px -8px var(--aufg-schatten-dunkel), inset 0 1px 0 var(--aufg-weiss-leicht); color: var(--aufg-aufstieg-zahl); font: inherit; text-align: left; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease; }
.ub__goldknopf:not(:disabled):hover { transform: translateY(-2px); filter: brightness(1.05); }
.ub__goldknopf:not(:disabled):active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-gold-kante); }
.ub__goldknopf:disabled { opacity: 0.45; cursor: default; }
.ub__symbol { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--aufg-hinweis-knopf-symbol); color: var(--aufg-gold-1); }
.ub__goldtext { display: flex; flex-direction: column; gap: 2px; }
.ub__goldtext b { font-size: 22px; font-weight: 700; line-height: 1.1; }
.ub__goldtext small { font-size: 14px; font-weight: 600; opacity: 0.75; }
.ub__erkl { height: 60px; padding: 0 22px; border-radius: 14px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ub__leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; box-sizing: border-box; padding: 12px 14px 12px 20px; border-radius: 12px; animation: ub-rein 0.35s ease-out; }
.ub__leiste--richtig { background: var(--aufg-richtig-hinter); border: 2px solid var(--aufg-richtig-rand); }
.ub__leiste--falsch { background: var(--aufg-falsch-hinter); border: 2px solid var(--aufg-falsch-rand); }
.ub__kreis { flex: none; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--aufg-frage-text); }
.ub__leiste--richtig .ub__kreis { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); box-shadow: 0 4px 0 var(--aufg-richtig-kante); }
.ub__leiste--falsch .ub__kreis { background: linear-gradient(180deg, var(--aufg-falsch-1), var(--aufg-falsch-2)); box-shadow: 0 4px 0 var(--aufg-falsch-kante); }
.ub__titel { flex: none; font-size: 36px; font-weight: 700; line-height: 1; white-space: nowrap; }
.ub__leiste--richtig .ub__titel { color: var(--aufg-richtig); }
.ub__leiste--falsch .ub__titel { color: var(--aufg-falsch); }
.ub__leistentext { flex: 1 1 200px; min-width: 0; font-size: 24px; font-weight: 600; color: var(--aufg-leiste-text); overflow-wrap: anywhere; }
.ub__rechts { flex: none; display: flex; flex-wrap: wrap; gap: 12px; margin-left: auto; }
.ub__erklaerung { height: 58px; padding: 0 20px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.ub__weiter { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-width: 190px; height: 58px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); }
@keyframes ub-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes ub-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .ub__karte { padding: 14px 14px 16px; }
  .ub__antworten { grid-template-columns: 1fr; gap: 14px; }
  .ub__antwort { padding: 10px 14px; gap: 12px; }
  .ub__buchstabe { width: 40px; height: 40px; font-size: 21px; }
  .ub__titel { font-size: 30px; }
  .ub__leistentext { flex-basis: 100%; font-size: 21px; }
  .ub__rechts { width: 100%; margin-left: 0; }
  .ub__weiter, .ub__erklaerung { flex: 1 1 100%; }
  .ub__goldknopf, .ub__erkl { flex: 1 1 100%; justify-content: center; }
  .ub__feld { width: 120px; height: 56px; font-size: 28px; }
  .ub__feld--term { width: 170px; }
}
@media (prefers-reduced-motion: reduce) { .ub__leiste, .ub__tipp, .ub__feld--falsch { animation: none; } }
</style>
