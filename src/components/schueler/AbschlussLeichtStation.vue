<script setup lang="ts">
/* Station «Das hast du gelernt» (leicht): wiederholt genau das, was auf dem Lernplakat «Zusammenfassung» steht:
   Es kommt immer gleich viel dazu – die nächste Figur – die Tabelle. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { AbschlussLeicht } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

const props = defineProps<{ daten: AbschlussLeicht; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))

/* Fragen 0 bis 2, danach die Tabelle als Frage 3 */
const anzahlFragen = computed(() => props.daten.fragen.length + 1)
const tabNr = computed(() => props.daten.fragen.length)
const qNr = ref(z('qNr', 0))
const qAusgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('qAusgang', Array.from({ length: props.daten.fragen.length + 1 }, () => 'offen' as const)))
const qGegeben = ref<string[]>(z('qGegeben', Array.from({ length: props.daten.fragen.length + 1 }, () => '')))
const eingabe = ref(z('eingabe', ''))
const auswahl = ref<number | null>(z<number | null>('auswahl', null))
const qVersuch = ref(z('qVersuch', 0))
const qTipp = ref(z('qTipp', ''))
const qHinweis = ref(z('qHinweis', 0))
const tabWerte = ref<string[]>(z('tabWerte', props.daten.leer.map(() => '')))
const tabGeprueft = ref(z('tabGeprueft', false))
const tabRichtig = ref<boolean[]>(z('tabRichtig', props.daten.leer.map(() => false)))
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const fertigGemeldet = ref(false)
const frage = computed(() => props.daten.fragen[qNr.value])
const alleFertig = computed(() => qNr.value >= anzahlFragen.value)
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
const beantwortet = (i: number) => qAusgang.value[i] !== 'offen'

function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  eingabe.value = el.value
  qTipp.value = ''
}
function waehleAntwort(i: number) { if (!beantwortet(qNr.value)) { auswahl.value = i; qTipp.value = '' } }
function hinweisFrage() {
  const liste = qNr.value === tabNr.value ? [props.daten.tabelleHinweis] : (frage.value?.hinweise ?? [])
  if (qHinweis.value < liste.length) { qHinweis.value += 1; hinweiseBenutzt.value += 1 }
}
const hinweisText = computed(() => (qNr.value === tabNr.value ? [props.daten.tabelleHinweis] : (frage.value?.hinweise ?? [])).slice(0, qHinweis.value).join(' '))
const hinweiseMax = computed(() => (qNr.value === tabNr.value ? 1 : (frage.value?.hinweise.length ?? 0)))
const kannPruefen = computed(() => {
  if (qNr.value === tabNr.value) return tabWerte.value.every((w) => w.trim() !== '')
  return frage.value?.art === 'wahl' ? auswahl.value !== null : eingabe.value.trim() !== ''
})
function falsch() {
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; window.setTimeout(() => { wackeln.value = false }, 500) })
}
function pruefen() {
  if (!kannPruefen.value) return
  if (qNr.value === tabNr.value) { pruefenTabelle(); return }
  const f = frage.value
  const gegeben = f.art === 'wahl' ? String(auswahl.value) : eingabe.value
  qGegeben.value[qNr.value] = f.art === 'wahl' ? (f.optionen?.[auswahl.value ?? 0] ?? '') : eingabe.value.trim()
  if (norm(gegeben) === String(f.richtig)) { qAusgang.value[qNr.value] = 'richtig'; weiter(1100); return }
  qVersuch.value += 1
  falsch()
  if (qVersuch.value >= 2) { qAusgang.value[qNr.value] = 'loesung'; weiter(2400); return }
  qTipp.value = f.fehler.find((x) => norm(x.antwort) === norm(gegeben))?.text ?? f.tipp
}
function pruefenTabelle() {
  const soll = props.daten.leer.map((k) => props.daten.tabelle[k])
  tabRichtig.value = soll.map((s, i) => norm(tabWerte.value[i]) === String(s))
  if (tabRichtig.value.every(Boolean)) { tabGeprueft.value = true; qAusgang.value[tabNr.value] = 'richtig'; qGegeben.value[tabNr.value] = 'ok'; weiter(1200); return }
  qVersuch.value += 1
  falsch()
  if (qVersuch.value >= 2) {
    tabWerte.value = soll.map(String)
    tabRichtig.value = soll.map(() => true)
    tabGeprueft.value = true
    qAusgang.value[tabNr.value] = 'loesung'
    weiter(2600)
    return
  }
  qTipp.value = props.daten.tabelleTipp
  zeiten.push(window.setTimeout(() => { tabGeprueft.value = false }, 900))
  tabGeprueft.value = true
}
function weiter(ms: number) {
  zeiten.push(window.setTimeout(() => {
    qNr.value += 1
    eingabe.value = ''
    auswahl.value = null
    qVersuch.value = 0
    qTipp.value = ''
    qHinweis.value = 0
    if (qNr.value >= anzahlFragen.value) {
      if (!fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', alleRichtig(), hinweiseBenutzt.value) }
    } else nextTick(() => feld.value?.focus())
  }, ms))
}
const alleRichtig = () => qAusgang.value.every((a) => a === 'richtig')
function tabEingabe(i: number, v: string) {
  tabWerte.value[i] = v.replace(/[^0-9.,]/g, '').slice(0, 3)
  qTipp.value = ''
  tabGeprueft.value = false
}

/** Eine Frage, die vor dem Schliessen schon beantwortet war, gilt als erledigt: es geht bei der nächsten weiter */
if (props.start) {
  if (qNr.value < anzahlFragen.value && qAusgang.value[qNr.value] !== 'offen') { qNr.value += 1; eingabe.value = ''; auswahl.value = null; qVersuch.value = 0; qTipp.value = ''; qHinweis.value = 0 }
  if (qNr.value >= anzahlFragen.value) { fertigGemeldet.value = true; nextTick(() => emit('fertig', alleRichtig(), hinweiseBenutzt.value)) }
  if (beantwortet(tabNr.value)) tabGeprueft.value = true
  else tabGeprueft.value = false
}
standMelden(() => ({ rede: rede.value, hinweiseBenutzt: hinweiseBenutzt.value, qNr: qNr.value, qAusgang: qAusgang.value, qGegeben: qGegeben.value, eingabe: eingabe.value, auswahl: auswahl.value, qVersuch: qVersuch.value, qTipp: qTipp.value, qHinweis: qHinweis.value, tabWerte: tabWerte.value, tabGeprueft: tabGeprueft.value, tabRichtig: tabRichtig.value }), (s) => emit('stand', s))

/** Für die Lehrperson: trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  if (qNr.value === tabNr.value) { tabWerte.value = props.daten.leer.map((k) => String(props.daten.tabelle[k])); return }
  const f = frage.value
  if (!f) return
  if (f.art === 'wahl') auswahl.value = f.richtig
  else eingabe.value = String(f.richtig)
  qTipp.value = ''
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="al">
    <div class="al__rede" aria-live="polite">
      <p class="al__zeile al__zeile--da">{{ daten.rede }}</p>
      <p class="al__zeile al__zeile--auftrag" :class="{ 'al__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="al__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="al__kasten" :aria-label="daten.bildText">
        <HoelzchenReihe :folge="{ form: daten.form, bis: 3, platz: 3, anzahl: true, plus: beantwortet(1) ? daten.z : undefined }" />
      </section>

      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="al__frage" :class="{ 'al__frage--ok': qAusgang[i] === 'richtig', 'al__frage--loesung': qAusgang[i] === 'loesung', 'al__frage--aktiv': i === qNr }">
        <section v-if="i === 2" class="al__schritt" aria-label="Figur und nächste Figur">
          <div class="al__fig"><b>{{ daten.anzahlN }} Hölzchen</b><HoelzchenRaster :form="daten.form" :figur="daten.n" :skala="0.6" /><small>Figur {{ daten.n }}</small></div>
          <span class="al__plus" :class="{ 'al__plus--da': beantwortet(2) }">+{{ daten.z }}</span>
          <div class="al__fig"><b>{{ beantwortet(2) ? `${f.richtig} Hölzchen` : '? Hölzchen' }}</b><HoelzchenRaster :form="daten.form" :figur="daten.n + 1" :skala="0.6" :hell="beantwortet(2) ? daten.n + 1 : undefined" /><small>Figur {{ daten.n + 1 }}</small></div>
        </section>
        <p v-if="f.art === 'wahl' && i === qNr && qAusgang[i] === 'offen'" class="al__text">
          {{ f.text.split('…')[0] }}<select class="al__luecke" :aria-label="f.text" :value="auswahl === null ? '' : String(auswahl)" @change="waehleAntwort(Number(($event.target as HTMLSelectElement).value))">
            <option value="" disabled>wähle …</option>
            <option v-for="(o, j) in f.optionen" :key="j" :value="String(j)">{{ o }}</option>
          </select>{{ f.text.split('…')[1] }}
        </p>
        <p v-else-if="f.art === 'wahl'" class="al__text">{{ f.text.replace('…', qAusgang[i] === 'richtig' ? (f.optionen?.[f.richtig] ?? '') : '…') }}</p>
        <p v-else class="al__text">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig' && f.art !== 'wahl'" class="al__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="al__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="al__eingabe" @submit.prevent="pruefen">
          <template v-if="f.art !== 'wahl'">
            <label class="al__etikett" :for="`al-${i}`">{{ f.etikett }}</label>
            <input :id="`al-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="al__zahl" :class="{ 'al__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="al__knoepfe">
            <button type="submit" class="al__pruefen" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="al__hinweisknopf" :disabled="qHinweis >= hinweiseMax" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="al__hinweis">{{ hinweisText }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="al__tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[i] !== 'offen' && f.danach" class="al__schluss">{{ f.danach }}</p>
      </section>

      <section v-if="qNr >= tabNr" class="al__frage" :class="{ 'al__frage--ok': qAusgang[tabNr] === 'richtig', 'al__frage--loesung': qAusgang[tabNr] === 'loesung', 'al__frage--aktiv': qNr === tabNr }">
        <p class="al__text">{{ daten.tabelleText }}</p>
        <HoelzchenTabelle :form="daten.form" :zahlen="daten.tabelle" :plus="daten.z" name="Hölzchen" :leer="daten.leer" :werte="tabWerte" :geprueft="tabGeprueft" :richtig="tabRichtig" @eingabe="tabEingabe" @pruefen="pruefen" />
        <div v-if="qNr === tabNr" class="al__knoepfe">
          <button type="button" class="al__pruefen" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
          <button type="button" class="al__hinweisknopf" :disabled="qHinweis >= hinweiseMax" @click="hinweisFrage">Hinweis</button>
        </div>
        <p v-if="qNr === tabNr && qHinweis > 0" class="al__hinweis">{{ hinweisText }}</p>
        <p v-if="qNr === tabNr && qTipp" :key="qTipp + qVersuch" class="al__tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[tabNr] === 'loesung'" class="al__tipp">So stimmt die Tabelle.</p>
      </section>
      <p v-if="alleFertig" class="al__schluss">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.al { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.al__rede { display: flex; flex-direction: column; gap: 10px; }
.al__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.al__zeile--da { display: block; animation: al-rein 0.45s ease-out; }
.al__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.al__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.al__kasten { padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: al-rein 0.45s ease-out; }
.al__frage { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: al-rein 0.4s ease-out; }
.al__frage--aktiv { border-color: var(--aufg-gold-1); }
.al__frage--ok { border-color: var(--aufg-richtig); }
.al__frage--loesung { border-color: var(--aufg-falsch-rand); }
.al__schritt { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px 20px; }
.al__fig { display: grid; justify-items: center; gap: 6px; }
.al__fig b { font-size: 18px; color: var(--aufg-gold-text); }
.al__fig small { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); }
.al__plus { font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); opacity: 0.2; transition: opacity 0.5s; }
.al__plus--da { opacity: 1; }
.al__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 1.35; }
.al__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.al__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.al__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.al__zahl { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.al__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.al__zahl--falsch { border-color: var(--aufg-falsch); animation: al-wackeln 0.45s ease-in-out; }
.al__luecke { font: inherit; font-size: 20px; font-weight: 700; margin: 0 4px; padding: 6px 10px; border-radius: 10px; border: 3px solid var(--aufg-gold-1); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); cursor: pointer; max-width: 100%; }
.al__luecke:focus { outline: none; box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.al__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.al__option:hover { border-color: var(--aufg-gold-1); }
.al__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
.al__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.al__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.al__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.al__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.al__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.al__hinweis, .al__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.al__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: al-rein 0.3s ease-out; }
.al__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: al-rein 0.4s ease-out; }
@keyframes al-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes al-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .al__zeile, .al__schluss, .al__text { font-size: 18px; }
  .al__option { font-size: 17px; }
  .al__zahl { width: 100px; font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .al__zeile, .al__kasten, .al__tipp, .al__schluss, .al__frage, .al__zahl--falsch { animation: none; } }
</style>
