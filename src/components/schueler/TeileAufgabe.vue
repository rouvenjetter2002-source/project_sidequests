<script setup lang="ts">
/* Aufgabe mit mehreren Teilen (Lektionen): Die Teile kommen nacheinander und bauen aufeinander auf.
   Pro Teil zwei Versuche: der erste Fehler gibt einen Tipp (zum Fehler passend, ohne die Lösung), der zweite zeigt die Lösung.
   In der Lernkontrolle (kontrolle) gibt es nur einen Versuch und keinen Tipp: Bei einem Fehler zeigt der Teil gleich die Lösung.
   Am Ende meldet die Komponente, ob alle Teile ohne Lösung-Anzeige richtig waren. */
import { computed, nextTick, ref, watch } from 'vue'
import type { AufgabeTeil, AufgabeTeile, TeileStand } from '../../api'
import { bereinigeFormelFeld, FERTIG_TIPP, formelFertig, formelStimmt } from '../../api/formelUmstellen'
import { bereinigeTermFeld, termStimmt, rechnungStimmt } from '../../api/termEingabe'
import { istKurzerTerm, klammerFaktor, termGleich, termWert } from '../../api/termPruefen'
import BeetFigur from './BeetFigur.vue'
import GraphFeld from './GraphFeld.vue'
import TreppenFigur from './TreppenFigur.vue'
import LernBaustein from './LernBaustein.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import TabelleAnzeige from './TabelleAnzeige.vue'
import TermText from './TermText.vue'
import BruchEingabe from './BruchEingabe.vue'
import { bruchTermStatus, gleicherBruch } from '../../api/bruchTerm'
import StationFortschritt from './StationFortschritt.vue'
import { tausenderImText } from '../../api/zahlAnzeige'

const props = defineProps<{ teile: AufgabeTeile; gesperrt?: boolean; kontrolle?: boolean; start?: TeileStand }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number, zweiterVersuch: boolean, richtigeTeile: number, gesamtTeile: number, punkte: boolean[], antworten: { frage: string; gegeben: string; richtig: string; ok: boolean }[]]
  stand: [stand: TeileStand] }>()

type Ausgang = 'offen' | 'richtig' | 'loesung'
const gueltigerStart = props.start && props.start.ausgang.length === props.teile.teile.length ? props.start : undefined
const hinweiseGesamt = ref(gueltigerStart?.hinweise ?? 0)
const zweiterVersuch = ref(gueltigerStart?.zweiter ?? false)
const nr = ref(gueltigerStart?.nr ?? 0)
const ausgang = ref<Ausgang[]>(gueltigerStart ? [...gueltigerStart.ausgang] : props.teile.teile.map(() => 'offen'))
const gegeben = ref<string[]>(gueltigerStart ? [...gueltigerStart.gegeben] : props.teile.teile.map(() => ''))
/** Kontrolle: Nach einem Fehler bleibt die Lösung stehen, bis das Kind auf «Weiter» tippt */
const wartetAufWeiter = ref(false)
const eingabe = ref('')
const wahl = ref(-1)
const fehler = ref(gueltigerStart?.fehler ?? 0)
const tipp = ref('')
const wackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)
const feldWahl = ref<string[]>([])
/** Antwort der neuen Bausteine (Lücken, Regler, Antippen, Karten) als Text */
const antwort = ref('')
const baustein = ref(false)
const hinweisNr = ref(gueltigerStart?.hinweisNr ?? 0)
/* Wiederkommen mitten in der Kontrolle: Ein schon beantworteter Teil geht dort weiter, wo er aufgehört hat */
if (gueltigerStart && props.kontrolle && nr.value < props.teile.teile.length) {
  if (ausgang.value[nr.value] === 'loesung') wartetAufWeiter.value = nr.value < props.teile.teile.length - 1
  if (ausgang.value[nr.value] !== 'offen') setTimeout(() => { if (ausgang.value[nr.value] === 'richtig' || nr.value >= props.teile.teile.length - 1) weiterZumNaechsten() }, 0)
}
/** Farbige Zusatzreihen unter dem Quadrat: die untersten «z» Zeilen jeder Spalte */
const zusatzPunkte = (m: number, z: number) => Array.from({ length: m * z }, (_, i) => Math.floor(i / z) * (m + z) + (i % z))
const NEU = ['luecke', 'regler', 'antippen', 'karten']
const istBaustein = computed(() => !!teil.value && NEU.includes(teil.value.art))

const teil = computed(() => props.teile.teile[nr.value])
const alle = computed(() => nr.value >= props.teile.teile.length)
/* Die Figuren der schon beantworteten Teile bleiben sichtbar, damit man sie bei den nächsten Fragen nochmal anschauen kann */
const vorherStreifen = computed(() => {
  const liste: NonNullable<AufgabeTeil['streifen']>[] = []
  props.teile.teile.slice(0, Math.min(nr.value, props.teile.teile.length)).forEach((t) => { if (t.streifen && !liste.some((x) => x.n === t.streifen!.n && x.s === t.streifen!.s && x.k === t.streifen!.k)) liste.push(t.streifen) })
  return liste.slice(-3)
})
const sichtbareTeile = computed(() => props.teile.naechsteFragenVerbergen ? props.teile.teile.slice(0, nr.value + 1) : props.teile.teile)
const bereit = computed(() => (istBaustein.value ? baustein.value : teil.value?.art === 'wahl' ? wahl.value >= 0 : eingabe.value.trim() !== ''))

watch(() => props.teile, () => {
  nr.value = 0
  hinweiseGesamt.value = 0
  zweiterVersuch.value = false
  wartetAufWeiter.value = false
  ausgang.value = props.teile.teile.map(() => 'offen')
  gegeben.value = props.teile.teile.map(() => '')
  eingabe.value = ''
  antwort.value = ''
  baustein.value = false
  hinweisNr.value = 0
  wahl.value = -1
  fehler.value = 0
  tipp.value = ''
}, { deep: false })

function hinweis() {
  if (hinweisNr.value < (teil.value?.hinweise?.length ?? 0)) { hinweisNr.value += 1; hinweiseGesamt.value += 1; if (!props.kontrolle) meldeStand() }
}
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
function erlaubteRechnungen(t: AufgabeTeil): string[] {
  const alle = [t.richtig, ...(t.auch ?? [])]
  const nrDavor = t.andersAls
  if (nrDavor === undefined) return alle
  const davor = ausgang.value[nrDavor] === 'loesung' ? anzeigeRichtig(nrDavor) : gegeben.value[nrDavor]
  return alle.filter(r => !rechnungStimmt(davor, r))
}
function stimmt(): boolean {
  const t = teil.value
  if (!t) return false
  if (t.art === 'karten') { const an = (s: string) => s.split(',').map((k) => (t.karten ?? [])[Number(k)] ?? '#').join('|'); return an(antwort.value) === an(t.richtig) }
  if (NEU.includes(t.art)) return antwort.value.replace(/\s+/g, '').replace(/,/g, t.art === 'luecke' ? '.' : ',') === t.richtig.replace(/\s+/g, '').replace(/,/g, t.art === 'luecke' ? '.' : ',')
  if (t.art === 'wahl') return wahl.value === Number(t.richtig)
  if (t.bruch) return bruchTermStatus(eingabe.value, t.richtig) === 'richtig'
  if (t.formel) return formelStimmt(eingabe.value, t.richtig) && (!t.fertig || formelFertig(eingabe.value, t.richtig))
  if (t.klammer) return termGleich(eingabe.value, t.richtig) && klammerFaktor(eingabe.value) === klammerFaktor(t.richtig)
  if (t.art === 'term') return termStimmt(eingabe.value, t.richtig) || ((t.kurz || t.gleichwertig || !!t.anders) && termGleich(eingabe.value, t.richtig))
  if (t.gegenbeispiel) { const [a, b] = t.gegenbeispiel.map((x) => termWert(x, Number(norm(eingabe.value)))); return /^\d+(\.\d+)?$/.test(norm(eingabe.value)) && a !== b }
  if (t.nichtTeilbar) { const w = /^\d+$/.test(norm(eingabe.value)) ? termWert(t.nichtTeilbar[0], Number(norm(eingabe.value))) : null; return w !== null && w % t.nichtTeilbar[1] !== 0 }
  if (t.art === 'rechnung') return erlaubteRechnungen(t).some(r => rechnungStimmt(eingabe.value, r))
  return norm(eingabe.value) === norm(t.richtig)
}
function anzeigeRichtig(i: number): string {
  const t = props.teile.teile[i]
  if (t.art === 'rechnung') return erlaubteRechnungen(t)[0] ?? t.richtig
  if (t.art === 'luecke') return t.richtig.split('|').join(' und ')
  if (t.art === 'regler') return `Figur ${t.richtig}`
  if (t.art === 'antippen') return `${t.richtig.split(',').length} Plättchen`
  if (t.art === 'karten') return t.richtig.split(',').map((k) => (t.karten ?? [])[Number(k)]).join(' · ')
  return t.art === 'wahl' ? (t.antworten ?? [])[Number(t.richtig)] ?? '' : t.richtig
}
/** Gibt es viele richtige Antworten, ist die gezeigte nur ein Beispiel */
const beispiel = (t: AufgabeTeil) => (t.gegenbeispiel || t.nichtTeilbar || t.anders ? 'zum Beispiel ' : '')
function geschrieben(): string {
  const t = teil.value
  if (t.art === 'luecke') return antwort.value.split('|').join(' und ')
  if (t.art === 'regler') return `Figur ${antwort.value}`
  if (t.art === 'antippen') return `${antwort.value.split(',').filter(Boolean).length} Plättchen`
  if (t.art === 'karten') return antwort.value.split(',').map((k) => (t.karten ?? [])[Number(k)]).join(' · ')
  return t.art === 'wahl' ? (t.antworten ?? [])[wahl.value] ?? '' : eingabe.value.trim()
}
function fehlerText(): string {
  const t = teil.value
  if (t.art === 'rechnung' && t.andersAls !== undefined
    && [t.richtig, ...(t.auch ?? [])].some(r => rechnungStimmt(eingabe.value, r))) return 'Dieser Rechenweg steht schon oben. Setze andere Rechenzeichen ein.'
  const g = NEU.includes(t.art) ? antwort.value : t.art === 'wahl' ? String(wahl.value) : eingabe.value
  if (t.formel && t.fertig && formelStimmt(g, t.richtig)) return FERTIG_TIPP
  const f = t.fehler?.find((x) => (t.bruch ? gleicherBruch(g, x.antwort) : t.formel ? formelStimmt(g, x.antwort) : t.art === 'term' ? termStimmt(g, x.antwort) : norm(g) === norm(x.antwort)))
  return f?.text ?? t.tipp ?? 'Das stimmt noch nicht. Überlege noch einmal.'
}
/** Beim Üben: nach jedem Fehler, Hinweis und Teil melden, wo das Kind steht */
const meldeStand = () => emit('stand', { nr: nr.value, ausgang: [...ausgang.value], gegeben: [...gegeben.value], hinweise: hinweiseGesamt.value, zweiter: zweiterVersuch.value, hinweisNr: hinweisNr.value, fehler: fehler.value })
function weiterZumNaechsten() {
  wartetAufWeiter.value = false
  nr.value += 1
  eingabe.value = ''
  antwort.value = ''
  baustein.value = false
  hinweisNr.value = 0
  wahl.value = -1
  fehler.value = 0
  tipp.value = ''
  meldeStand()
  if (nr.value >= props.teile.teile.length) emit('fertig', ausgang.value.every((a) => a === 'richtig'), hinweiseGesamt.value, zweiterVersuch.value, ausgang.value.filter((a) => a === 'richtig').length, ausgang.value.length, ausgang.value.map((a) => a === 'richtig'), props.teile.teile.map((t, i) => ({ frage: t.frage, gegeben: gegeben.value[i], richtig: beispiel(t) && ausgang.value[i] === 'richtig' ? gegeben.value[i] : `${beispiel(t)}${anzeigeRichtig(i)}`, ok: ausgang.value[i] === 'richtig' })))
  else nextTick(() => feld.value?.focus())
}
/** Stimmt, aber noch nicht so geschrieben wie verlangt: Das ist kein Fehler, das Kind darf nochmals schreiben */
function nochNicht(): string {
  const t = teil.value
  if (t.art !== 'term') return ''
  if (t.bruch) return bruchTermStatus(eingabe.value, t.richtig) === 'ungekuerzt' ? 'Das ist gleich viel, aber du kannst noch weiter kürzen.' : ''
  if (t.anders && norm(eingabe.value) === norm(t.anders)) return 'Das ist genau derselbe Term. Schreibe ihn anders auf.'
  if (t.klammer && !stimmt() && termGleich(eingabe.value, t.richtig)) return 'Der Wert stimmt. Schreibe ihn als Zahl mal Klammer, mit der grössten Zahl vor der Klammer.'
  if (t.kurz && stimmt() && !istKurzerTerm(eingabe.value)) return eingabe.value.includes('(') ? 'Das stimmt, aber die Klammer soll weg.' : 'Das stimmt, aber es geht noch kürzer.'
  return ''
}
function pruefen() {
  if (props.gesperrt || alle.value || !bereit.value || ausgang.value[nr.value] !== 'offen') return
  tipp.value = nochNicht()
  if (tipp.value) return
  gegeben.value[nr.value] = geschrieben()
  if (stimmt()) {
    ausgang.value[nr.value] = 'richtig'
    tipp.value = ''
    if (props.kontrolle) emit('stand', { nr: nr.value, ausgang: [...ausgang.value], gegeben: [...gegeben.value] })
    setTimeout(weiterZumNaechsten, props.kontrolle ? 250 : 300)
    return
  }
  fehler.value += 1
  zweiterVersuch.value = true
  wackeln.value = false
  nextTick(() => { wackeln.value = true; setTimeout(() => { wackeln.value = false }, 500) })
  if (fehler.value >= 2 || props.kontrolle) {
    ausgang.value[nr.value] = 'loesung'
    tipp.value = ''
    if (props.kontrolle) emit('stand', { nr: nr.value, ausgang: [...ausgang.value], gegeben: [...gegeben.value] })
    if (props.kontrolle) {
      /* Der letzte Teil geht gleich weiter (die Seite hat ihren eigenen «Weiter»-Knopf), sonst wartet der Teil auf das Kind */
      if (nr.value >= props.teile.teile.length - 1) setTimeout(weiterZumNaechsten, 250)
      else wartetAufWeiter.value = true
    } else setTimeout(weiterZumNaechsten, 300)
    return
  }
  tipp.value = fehlerText()
  meldeStand()
}
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  const t = teil.value
  const w = t.formel ? bereinigeFormelFeld(el.value) : t.art === 'term' ? bereinigeTermFeld(el.value) : t.art === 'zahl' ? el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 8) : el.value
  el.value = w
  eingabe.value = w
  if (t.kurz || t.klammer || t.anders) tipp.value = ''
}
/** Für die Lehrperson: setzt die richtige Antwort des aktuellen Teils ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  const t = teil.value
  if (!t || alle.value || props.gesperrt) return
  if (NEU.includes(t.art)) { antwort.value = t.richtig; baustein.value = true }
  else if (t.art === 'wahl') wahl.value = Number(t.richtig)
  else eingabe.value = anzeigeRichtig(nr.value)
  tipp.value = ''
}
defineExpose({ richtigEinsetzen })
void feldWahl
</script>

<template>
  <div class="teile">
    <section v-if="vorherStreifen.length && !alle" class="teile__vorher" aria-label="Figuren zum Anschauen">
      <p class="teile__vorher-titel">Zum Anschauen</p>
      <div class="teile__vorher-figuren">
        <figure v-for="(f, i) in vorherStreifen" :key="i" class="teile__vorher-figur"><PlaettchenFigur :p="{ s: f.s, k: f.k }" :n="f.n" /><figcaption>Figur {{ f.n }}</figcaption></figure>
      </div>
    </section>
    <ol class="teile__liste">
      <li
        v-for="(t, i) in sichtbareTeile" :key="i" class="teil"
        :class="{ 'teil--aktiv': i === nr && !alle, 'teil--zu': i > nr, 'teil--ok': ausgang[i] === 'richtig', 'teil--loesung': ausgang[i] === 'loesung' }"
      >
        <div class="teil__kopf">
          <span class="teil__nr" aria-hidden="true">
            <template v-if="ausgang[i] === 'richtig'">✓</template>
            <template v-else-if="ausgang[i] === 'loesung'">!</template>
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span class="teil__frage"><TermText :text="t.frage" /></span>
        </div>
        <div v-if="t.graph && i <= nr" class="teil__graph"><GraphFeld :bild="t.graph" /></div>
        <div v-if="t.folge && i <= nr" class="teil__graph"><TreppenFigur :bild="t.folge" /></div>
        <div v-if="t.beet && i <= nr" class="teil__beet"><BeetFigur :beet="t.beet" :reihen="t.beet.breit" /></div>
        <div v-if="ausgang[i] !== 'offen'" class="teil__antwort">
          <template v-if="ausgang[i] === 'richtig'"><TermText :text="t.art === 'zahl' ? tausenderImText(String(gegeben[i])) : gegeben[i]" /></template>
          <template v-else>Richtig ist: {{ beispiel(t) }}<b><TermText :text="t.art === 'zahl' ? tausenderImText(String(anzeigeRichtig(i))) : anzeigeRichtig(i)" /></b></template>
        </div>
        <button v-if="wartetAufWeiter && i === nr" type="button" class="teil__weiter" @click="weiterZumNaechsten">Weiter</button>
        <div v-if="t.tabelle && ausgang[i] === 'offen' && i === nr" class="teil__tabelle"><TabelleAnzeige :zahlen="t.tabelle.zahlen" :dazu="t.tabelle.dazu" :dazu-zeile="t.tabelle.dazuZeile" /></div>
        <div v-if="t.streifen && ausgang[i] === 'offen' && i === nr" class="teil__streifen"><PlaettchenFigur :p="{ s: t.streifen.s, k: t.streifen.k }" :n="t.streifen.n" :neu="t.streifen.neu" /></div>
        <div v-if="t.quadrate && ausgang[i] === 'offen' && i === nr" class="teil__quadrate" role="img" :aria-label="`Die ersten ${t.quadrate.bis} Quadrate aus Plättchen`">
          <figure v-for="m in t.quadrate.bis" :key="m" class="teil__quadrat"><PlaettchenFigur :p="{ s: 0, k: m + (t.quadrate.zusatz ?? 0) }" :n="m" :markiert="zusatzPunkte(m, t.quadrate.zusatz ?? 0)" einfarbig klein /><figcaption>Figur {{ m }}</figcaption></figure>
        </div>
        <form v-if="ausgang[i] === 'offen' && i === nr" class="teil__eingabe" :class="{ 'teil__eingabe--breit': NEU.includes(t.art) }" @submit.prevent="pruefen">
          <LernBaustein v-if="NEU.includes(t.art)" :key="`${nr}`" v-model="antwort" :teil="t" :gesperrt="gesperrt" @bereit="(b: boolean) => (baustein = b)" />
          <div v-else-if="t.art === 'wahl'" class="teil__wahl" role="radiogroup">
            <button
              v-for="(a, k) in t.antworten" :key="k" type="button" class="teil__option" :class="[`teil__option--${'abcdef'[k % 6]}`, { 'teil__option--an': wahl === k, 'teil__option--falsch': wackeln && wahl === k }]"
              role="radio" :aria-checked="wahl === k" :disabled="gesperrt" @click="wahl = k; tipp = ''"
            ><TermText :text="a" /></button>
          </div>
          <template v-else>
            <label v-if="t.etikett" class="teil__etikett" :for="`teil-${i}`">{{ t.etikett }}</label>
            <BruchEingabe v-if="t.bruch" :buchstabe-im-nenner="/\/\(?\d*[a-z]/.test(t.richtig)" :key="nr" v-model="eingabe" :falsch="wackeln" :gesperrt="gesperrt" @update:model-value="tipp = ''" />
            <input
              v-else :id="`teil-${i}`" :ref="(el) => { if (i === nr) feld = el as HTMLInputElement | null }" class="teil__feld" :class="{ 'teil__feld--falsch': wackeln, 'teil__feld--term': t.art === 'term' || t.art === 'rechnung', 'teil__feld--lang': t.art === 'term' && t.kurz }" type="text"
              :inputmode="t.art === 'zahl' ? 'decimal' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" :maxlength="t.art === 'rechnung' ? 40 : 14"
              :value="eingabe" :disabled="gesperrt" @input="eintippen"
            />
          </template>
          <button type="submit" class="teil__pruefen" :disabled="!bereit || gesperrt">Prüfen</button>
          <button v-if="t.hinweise?.length" type="button" class="teil__hinweis" :disabled="hinweisNr >= t.hinweise.length || gesperrt" @click="hinweis">Hinweis</button>
        </form>
        <ul v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="teil__hinweise">
          <li v-for="(h, hi) in (t.hinweise ?? []).slice(0, hinweisNr)" :key="hi" class="teil__hinweiskarte">
            <span class="teil__glut" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg></span>
            <span class="teil__hinweisinhalt"><small>Hinweis {{ hi + 1 }}</small><span><TermText :text="h" /></span></span>
          </li>
        </ul>
        <p v-if="i === nr && tipp" :key="tipp + fehler" class="teil__tipp"><TermText :text="tipp" /></p>
      </li>
    </ol>
    <!-- Lernkontrolle: wie in Schritt 1 verdeckte Kacheln für die Teile, die noch kommen (ohne ihre Fragen) -->
    <StationFortschritt v-if="kontrolle" :schritte="ausgang" :nr="nr" />
  </div>
</template>

<style scoped>
.teile { width: min(860px, 100%); margin: 0 auto; }
.teile__liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.teile .st-verdeckt { margin-top: 10px; }
.teile__vorher { margin-bottom: 10px; padding: 10px 18px 12px 22px; border: 1px solid var(--thema-rand, var(--aufg-gold-rand)); border-radius: var(--radius-kachel, 16px); background: var(--farbe-flaeche, var(--aufg-zweit-flaeche)); }
.teile__vorher-titel { margin: 0 0 6px; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-gold-text); }
.teile__vorher-figuren { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 12px 28px; }
.teile__vorher-figur { margin: 0; display: grid; justify-items: center; gap: 4px; }
.teile__vorher-figur figcaption { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); }
/* Ruhiger Rahmen für alle Teile; der Zustand zeigt sich als Streifen links */
.teil { position: relative; overflow: hidden; border: 1px solid var(--thema-rand, var(--aufg-gold-rand)); border-radius: var(--radius-kachel, 16px); padding: 14px 18px 14px 22px; background: var(--farbe-flaeche, var(--aufg-zweit-flaeche)); transition: opacity 0.4s, border-color 0.4s; }
.teil::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 5px; background: var(--aufg-chip-rand); }
.teil--zu { opacity: 0.45; }
/* Aktiver Teil: gold; erledigt: grün; Lösung gezeigt: rot */
.teil--aktiv { border-color: color-mix(in srgb, var(--aufg-gold-1) 55%, var(--thema-rand, var(--aufg-gold-rand))); animation: teil-rein 0.4s ease-out; }
.teil--aktiv::before { background: var(--aufg-gold-1); }

.teil--ok::before { background: var(--aufg-richtig); }
.teil--loesung::before { background: var(--aufg-falsch); }
.teil__kopf { display: flex; gap: 12px; align-items: flex-start; }
.teil__nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: var(--aufg-gold-flaeche); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; }
.teil--ok .teil__nr { background: var(--aufg-richtig); }
.teil--loesung .teil__nr { background: var(--aufg-falsch); }
.teil__frage { font-size: 22px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.teil__antwort { margin: 8px 0 0 42px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.teil__eingabe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 10px 0 0 42px; }
.teil__etikett { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.teil__feld { width: 120px; height: 54px; box-sizing: border-box; text-align: center; font: inherit; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.teil__feld--term { width: 170px; }
/* Platz für Terme wie 4n²+36n+81 */
.teil__feld--lang { width: 214px; }
.teil__feld:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.teil__feld--falsch { border-color: var(--aufg-falsch); animation: teil-wackeln 0.45s ease-in-out; }
.teil__wahl { display: flex; flex-wrap: wrap; gap: 8px; }
/* Antworten in den Farben von Sidequests: weiche Verläufe, dünne Kante; die gewählte bekommt einen weissen Ring */
.teil__option { --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); min-height: 52px; padding: 8px 18px; border-radius: 12px; border: 0; background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%); box-shadow: 0 3px 0 var(--kante); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease; }
.teil__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); }
.teil__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); }
.teil__option--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); }
.teil__option--e { --a1: var(--aufg-antwort-e-licht); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); }
.teil__option--f { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); }
.teil__option:not(:disabled):hover { transform: translateY(-1px); filter: brightness(1.05); }
.teil__option--an { box-shadow: 0 0 0 3px var(--aufg-frage-text), 0 3px 0 var(--kante); }
.teil__option--falsch { box-shadow: 0 0 0 3px var(--aufg-falsch-ring); animation: teil-wackeln 0.45s ease-in-out; }
.teil__pruefen { height: 54px; min-width: 130px; padding: 0 22px; border: 0; border-radius: var(--stein-radius); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); }
.teil__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.teil__beet { margin: 10px 0 0 42px; max-width: 420px; }
.teil__graph { max-width: 420px; margin: 10px 0 0 42px; }
.teil__streifen { margin: 10px 0 0 42px; max-width: 420px; }
.teil__quadrate { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 16px; margin: 10px 0 0 42px; }
.teil__quadrat { margin: 0; }
.teil__quadrat figcaption { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); text-align: center; margin-top: 6px; }
.teil__tabelle { margin: 12px 0 0 42px; }
.teil__eingabe--breit { display: block; }
.teil__eingabe--breit .teil__pruefen { margin-top: 12px; }
.teil__hinweis { height: 54px; padding: 0 16px; margin-left: 8px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.teil__hinweis:disabled { opacity: 0.4; cursor: default; }
/* Hinweise als goldene Karten mit leuchtender Glühbirne, wie in Sidequests */
.teil__hinweise { list-style: none; margin: 12px 0 0 42px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.teil__hinweiskarte { display: flex; align-items: center; gap: 12px; min-height: 60px; box-sizing: border-box; padding: 8px 16px 8px 10px; border-radius: 12px; background: var(--aufg-hinweis-karte); border: 1px solid var(--aufg-hinweis-rand); box-shadow: var(--aufg-hinweis-schatten); animation: teil-rein 0.4s ease-out; }
.teil__glut { flex: none; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--aufg-gold-flaeche); box-shadow: 0 3px 0 var(--aufg-gold-kante), 0 0 14px var(--aufg-hinweis-leuchten); color: var(--aufg-aufstieg-zahl); }
.teil__hinweisinhalt { display: flex; flex-direction: column; gap: 2px; font-size: 19px; font-weight: 600; line-height: 1.3; }
.teil__hinweisinhalt small { font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-hinweis-etikett); }
.teil__tipp { margin: 10px 0 0 42px; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); font-size: 19px; font-weight: 600; animation: teil-rein 0.3s ease-out; }
@keyframes teil-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes teil-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .teil { padding: 10px 12px; }
  .teil__frage { font-size: 19px; }
  .teil__eingabe, .teil__tipp, .teil__antwort, .teil__beet, .teil__graph, .teil__streifen, .teil__quadrate, .teil__tabelle, .teil__hinweise { margin-left: 0; }
  .teil__feld { width: 100px; height: 50px; font-size: 24px; }
  .teil__feld--term { width: 140px; }
  .teil__feld--lang { width: 178px; }
  .teil__option { font-size: 17px; min-height: 46px; }
}
@media (prefers-reduced-motion: reduce) { .teil--aktiv, .teil__tipp { animation: none; } }
.teil__weiter { margin: 10px 0 0 42px; min-width: 160px; height: 52px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 700; }
@media (max-width: 600px) { .teil__weiter { margin-left: 0; width: 100%; } }
</style>
