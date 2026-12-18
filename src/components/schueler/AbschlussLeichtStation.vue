<script setup lang="ts">
/* Station «Das hast du gelernt» (leicht): wiederholt genau das, was auf dem Lernplakat «Zusammenfassung» steht:
   Es kommt immer gleich viel dazu – die nächste Figur – die Tabelle. Zwei Versuche pro Teil: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { AbschlussLeicht } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import LueckenDropdown from './LueckenDropdown.vue'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: AbschlussLeicht; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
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
  if (qHinweis.value < liste.length) { qHinweis.value += 1; hinweiseBenutzt.value += 1; qTipp.value = '' }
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
  <div class="st al">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>
    <section class="st-bild al__kasten" :aria-label="daten.bildText">
      <HoelzchenReihe :folge="{ form: daten.form, bis: 3, platz: 3, anzahl: true, plus: beantwortet(1) ? daten.z : undefined }" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-if="rede >= 2">

      <section v-for="(f, i) in daten.fragen" v-show="i <= qNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === qNr, 'st-aufgabe--fertig': !(i === qNr), 'st-aufgabe--loesung': qAusgang[i] === 'loesung' }">
        <p v-if="i === qNr" class="st-auftrag st-auftrag--karte">{{ daten.auftrag }}</p>
        <section v-if="i === 2" class="al__schritt" aria-label="Figur und nächste Figur">
          <div class="al__fig"><b>{{ daten.anzahlN }} Hölzchen</b><HoelzchenRaster :form="daten.form" :figur="daten.n" :skala="0.6" /><small>Figur {{ daten.n }}</small></div>
          <span class="al__plus" :class="{ 'al__plus--da': beantwortet(2) }">+{{ daten.z }}</span>
          <div class="al__fig"><b>{{ beantwortet(2) ? `${f.richtig} Hölzchen` : '? Hölzchen' }}</b><HoelzchenRaster :form="daten.form" :figur="daten.n + 1" :skala="0.6" :hell="beantwortet(2) ? daten.n + 1 : undefined" /><small>Figur {{ daten.n + 1 }}</small></div>
        </section>
        <p v-if="f.art === 'wahl' && i === qNr && qAusgang[i] === 'offen'" class="st-satz">
          {{ f.text.split('…')[0] }}<LueckenDropdown :optionen="f.optionen ?? []" :model-value="auswahl" :beschriftung="f.text" @update:model-value="waehleAntwort" />{{ f.text.split('…')[1] }}
        </p>
        <p v-else-if="f.art === 'wahl'" class="st-satz">{{ f.text.replace('…', qAusgang[i] === 'richtig' ? (f.optionen?.[f.richtig] ?? '') : '…') }}</p>
        <p v-else class="st-satz">{{ f.text }}</p>
        <p v-if="qAusgang[i] === 'richtig' && f.art !== 'wahl'" class="al__antwort">{{ qGegeben[i] }} ✓</p>
        <p v-else-if="qAusgang[i] === 'loesung'" class="al__antwort">Richtig ist: <b>{{ f.art === 'wahl' ? f.optionen?.[f.richtig] : f.richtig }}</b></p>
        <form v-else-if="i === qNr" class="al__eingabe" @submit.prevent="pruefen">
          <template v-if="f.art !== 'wahl'">
            <label class="al__etikett" :for="`al-${i}`">{{ f.etikett }}</label>
            <input :id="`al-${i}`" :ref="(el) => { if (i === qNr) feld = el as HTMLInputElement | null }" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :value="eingabe" @input="eintippen" />
          </template>
          <div class="st-knoepfe">
            <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= hinweiseMax" @click="hinweisFrage">Hinweis</button>
          </div>
        </form>
        <p v-if="i === qNr && qHinweis > 0 && qAusgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === qNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[i] !== 'offen' && f.danach" class="st-meldung st-meldung--lob">{{ f.danach }}</p>
      </section>

      <section v-if="qNr >= tabNr" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': qNr === tabNr, 'st-aufgabe--fertig': !(qNr === tabNr), 'st-aufgabe--loesung': qAusgang[tabNr] === 'loesung' }">
        <p class="st-satz">{{ daten.tabelleText }}</p>
        <HoelzchenTabelle :form="daten.form" :zahlen="daten.tabelle" :plus="daten.z" name="Hölzchen" :leer="daten.leer" :werte="tabWerte" :geprueft="tabGeprueft" :richtig="tabRichtig" @eingabe="tabEingabe" @pruefen="pruefen" />
        <div v-if="qNr === tabNr" class="st-knoepfe">
          <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="qHinweis >= hinweiseMax" @click="hinweisFrage">Hinweis</button>
        </div>
        <p v-if="qNr === tabNr && qHinweis > 0" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="qNr === tabNr && qTipp" :key="qTipp + qVersuch" class="st-meldung st-meldung--tipp">{{ qTipp }}</p>
        <p v-if="qAusgang[tabNr] === 'loesung'" class="st-meldung st-meldung--tipp">So stimmt die Tabelle.</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="qAusgang" :nr="qNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.al__schritt { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px 20px; }
.al__fig { display: grid; justify-items: center; gap: 6px; }
.al__fig b { font-size: 18px; color: var(--aufg-gold-text); }
.al__fig small { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); }
.al__plus { font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); opacity: 0.2; transition: opacity 0.5s; }
.al__plus--da { opacity: 1; }
.al__antwort { margin: 0; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.al__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.al__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.al__option { text-align: left; padding: 12px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; cursor: pointer; transition: border-color 0.3s, background 0.3s; }
.al__option:hover { border-color: var(--aufg-gold-1); }
.al__option--an { border-color: var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
@media (max-width: 760px) {
  .al__option { font-size: 17px; }
}
</style>
