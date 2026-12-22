<script setup lang="ts">
/* Station «Die Preismaschine» (Lektion «Terme im Alltag»): Das Kind baut aus Kärtchen einen Term, lässt Anzahlen durchlaufen und sieht selbst, ob die Preise stimmen.
   Beim Bauen darf es dreimal starten (die Maschine zeigt, was falsch ist), bei der Zahl gelten zwei Versuche wie überall. */
import { computed, ref } from 'vue'
import type { Maschine, MaschinenBau } from '../../api/lernenL1'
import { termGleich, termWert } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Maschine; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const HINWEISE = [d.bau.hinweise, d.vorhersage.hinweise, d.raetsel.hinweise]
const f = useAufgabenFolge({
  start: props.start, anzahl: 3, versuche: (i) => (i === 1 ? 2 : 3), hinweise: (i) => HINWEISE[i] ?? [],
  fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { lauf.value = [] },
})
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig, versuch } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)

/** Gelegte Kärtchen (Nummern aus dem Stapel) für Bau 1 und Bau 2 */
const gelegt = ref<Record<number, number[]>>(f.z('gelegt', { 0: [], 2: [] }))
const zahl = ref(f.z('zahl', ''))
const bau = computed<MaschinenBau>(() => (nr.value >= 2 ? d.raetsel : d.bau))
const bauNr = computed(() => (nr.value >= 2 ? 2 : 0))
const baut = computed(() => rede.value >= 2 && !alleFertig.value && nr.value !== 1 && ausgang.value[nr.value] === 'offen' && !laeuft.value)
const text = (b: MaschinenBau, l: number[]) => l.map((i) => b.karten[i]).join('')
const term = computed(() => text(bau.value, gelegt.value[bauNr.value]))
function legeKarte(i: number) {
  if (!baut.value || gelegt.value[bauNr.value].includes(i) || gelegt.value[bauNr.value].length >= 4) return
  gelegt.value[bauNr.value] = [...gelegt.value[bauNr.value], i]; tipp.value = ''; lauf.value = []
}
function nimmKarte(i: number) { if (baut.value) { gelegt.value[bauNr.value] = gelegt.value[bauNr.value].filter((x) => x !== i); tipp.value = ''; lauf.value = [] } }

/* ---------- Durchlauf: eine Zahl nach der anderen fällt hinein, der Preis kommt heraus ---------- */
interface Probe { n: number; heraus: number | null; soll: number }
const lauf = ref<Probe[]>([])
const laeuft = ref(false)
const TAKT = 700
function laufen(proben: Probe[], danach: () => void) {
  laeuft.value = true; lauf.value = []
  proben.forEach((p, i) => f.spaeter(() => { lauf.value = [...lauf.value, p] }, 250 + i * TAKT))
  f.spaeter(() => { laeuft.value = false; danach() }, 250 + (proben.length - 1) * TAKT + 550)
}
const termVon = (b: MaschinenBau) => `${b.preis}n${b.grund ? `+${b.grund}` : ''}`
const sollVon = (b: MaschinenBau, n: number) => b.preis * n + (b.grund ?? 0)
const loesungsKarten = (b: MaschinenBau) => [String(b.preis), 'n', ...(b.grund ? ['+', String(b.grund)] : [])].map((t) => b.karten.indexOf(t))
function starten() {
  if (!baut.value || !term.value) return
  const b = bau.value
  const zeigeLoesung = () => { gelegt.value[bauNr.value] = loesungsKarten(b); lauf.value = b.proben.map((n) => ({ n, heraus: sollVon(b, n), soll: sollVon(b, n) })) }
  /* «n3» und «3+» sind keine Terme: Die Maschine startet nicht, der Versuch zählt nicht */
  if (/n\d|nn|\+$|^\+|\+\+/.test(term.value) || termWert(term.value, 1) === null) {
    tipp.value = /n\d/.test(term.value) ? (bau.value.grund ? 'Die Maschine startet nicht. Direkt nach dem n darf keine Zahl stehen.' : 'Die Maschine startet nicht. Die Zahl steht immer vor dem Buchstaben.') : 'Die Maschine startet nicht. Das ist noch kein vollständiger Term.'
    return
  }
  const ok = termGleich(term.value, termVon(b))
  const t = term.value
  laufen(b.proben.map((n) => ({ n, heraus: termWert(t, n), soll: sollVon(b, n) })), () => {
    if (ok) { f.richtig(); return }
    const falsch = lauf.value.find((p) => p.heraus !== p.soll)
    f.falsch(!t.includes('n') ? 'Es kommt immer derselbe Preis heraus. Womit muss die Maschine rechnen, damit der Preis mit der Anzahl wächst?'
      : falsch ? `Bei ${falsch.n} kommt ${falsch.heraus} heraus, richtig wäre ${falsch.soll}. Ändere die Kärtchen.` : 'Ändere die Kärtchen und starte noch einmal.', zeigeLoesung)
  })
}
/* ---------- Aufgabe 2: Preis vorhersagen, dann laufen lassen ---------- */
const v = d.vorhersage
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
const kannPruefen = computed(() => nr.value === 1 && ausgang.value[1] === 'offen' && zahl.value !== '' && !laeuft.value)
function pruefen() {
  if (!kannPruefen.value) return
  const soll = v.felder[0].richtig
  const zeig = () => { lauf.value = [{ n: v.n, heraus: soll, soll }] }
  if (Number(zahl.value) === soll) laufen([{ n: v.n, heraus: soll, soll }], f.richtig)
  else f.falsch(v.tipp, () => { zahl.value = String(soll); zeig() })
}
const maschinenTerm = computed(() => (nr.value === 1 || ausgang.value[bauNr.value] !== 'offen' ? termVon(bau.value) : ''))
standMelden(() => ({ ...f.stand(), gelegt: gelegt.value, zahl: zahl.value }), (s) => emit('stand', s))

/** Für die Lehrperson: legt die richtigen Kärtchen oder trägt die Zahl ein (Starten und Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (alleFertig.value || laeuft.value) return
  if (nr.value === 1) zahl.value = String(v.felder[0].richtig)
  else gelegt.value[bauNr.value] = loesungsKarten(bau.value)
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ms">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ms__halle" :aria-label="daten.bildText">
      <div class="ms__maschine" :class="{ 'ms__maschine--an': laeuft }">
        <div class="ms__trichter"><span class="ms__ortname">Anzahl n</span><b v-if="lauf.length" :key="`rein${lauf.length}`" class="ms__rein">{{ lauf[lauf.length - 1].n }}</b><b v-else class="ms__wartet">?</b></div>
        <div class="ms__kasten">
          <span v-if="nr < 2" class="ms__ware"><WareBild :bild="daten.ware.bild" /></span>
          <span v-else class="ms__ware ms__ware--geheim" aria-hidden="true">?</span>
          <div class="ms__term" aria-live="polite">
            <template v-if="maschinenTerm"><b class="ms__fest">{{ maschinenTerm }}</b></template>
            <template v-else>
              <button v-for="i in gelegt[bauNr]" :key="i" type="button" class="ms__karte" :class="{ 'st-wackel': wackeln }" :disabled="!baut" :aria-label="`Kärtchen ${bau.karten[i]} wegnehmen`" @click="nimmKarte(i)">{{ bau.karten[i] }}</button>
              <span v-if="!gelegt[bauNr].length" class="ms__leer">Hier entsteht der Term</span>
            </template>
          </div>
          <svg class="ms__rad" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" class="ms__zahn" /><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.4" /></svg>
        </div>
        <div class="ms__ausgang"><span class="ms__ortname">Preis in Franken</span><b v-if="lauf.length" :key="`raus${lauf.length}`" class="ms__raus">{{ lauf[lauf.length - 1].heraus }}</b><b v-else class="ms__wartet">?</b></div>
      </div>
      <table class="ms__proben">
        <thead><tr><th scope="col">Anzahl</th><th scope="col">Preis</th><th scope="col">Maschine</th></tr></thead>
        <tbody>
          <template v-if="nr !== 1">
            <tr v-for="(n, i) in bau.proben" :key="n">
              <td>{{ n }}</td><td>{{ sollVon(bau, n) }}</td>
              <td><span v-if="lauf[i]" class="ms__erg" :class="lauf[i].heraus === lauf[i].soll ? 'ms__erg--ja' : 'ms__erg--nein'">{{ lauf[i].heraus }} {{ lauf[i].heraus === lauf[i].soll ? '✓' : '✗' }}</span><template v-else>–</template></td>
            </tr>
          </template>
          <tr v-else><td>{{ v.n }}</td><td>?</td><td><span v-if="lauf[0]" class="ms__erg ms__erg--ja">{{ lauf[0].heraus }} ✓</span><template v-else>–</template></td></tr>
        </tbody>
      </table>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="i in [0, 1, 2]" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : i === 1 ? v.text : daten.raetsel.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ i === 0 ? daten.bau.danach : i === 1 ? v.danach : daten.raetsel.danach }}</p>
        <template v-else-if="i === nr && i !== 1">
          <p v-if="i === 0" class="st-satz">{{ daten.bau.text }}</p>
          <div class="ms__stapel" role="group" aria-label="Kärtchen">
            <button v-for="(k, j) in bau.karten" :key="j" type="button" class="ms__karte" :class="{ 'ms__karte--weg': gelegt[bauNr].includes(j) }" :disabled="!baut || gelegt[bauNr].includes(j)" @click="legeKarte(j)">{{ k }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!baut || !term" @click="starten">Maschine starten</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= bau.hinweise.length || laeuft" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <form v-else-if="i === nr" class="ms__eingabe" @submit.prevent="pruefen">
          <p class="st-satz">{{ v.felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Preis in Franken" :value="zahl" @input="eintippen" />{{ v.nach }}</p>
          <div class="st-knoepfe">
            <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= v.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </form>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp + versuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ms__halle { display: grid; grid-template-columns: 1fr 250px; gap: 22px; align-items: center; }
.ms__maschine { display: flex; flex-direction: column; align-items: center; min-width: 0; }
/* Oben hinein, unten heraus: zwei Zahlenkarten, mit einem Rohr am Kasten */
.ms__trichter, .ms__ausgang { position: relative; display: grid; justify-items: center; gap: 0; min-width: 140px; padding: 6px 14px 8px; box-sizing: border-box; border-radius: var(--radius); background: var(--st-tafel); border: 1px solid var(--aufg-chip-rand); }
.ms__trichter { margin-bottom: 22px; }
.ms__ausgang { margin-top: 22px; }
.ms__trichter::after, .ms__ausgang::before { content: ''; position: absolute; left: 50%; width: 26px; height: 22px; margin-left: -13px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-width: 0 2px; background: var(--aufg-gold-hinter); }
.ms__trichter::after { top: 100%; }
.ms__ausgang::before { bottom: 100%; }
.ms__ortname { font-size: 15px; font-weight: 700; color: var(--aufg-text-leise); }
.ms__rein, .ms__raus, .ms__wartet { font-size: 26px; font-weight: 800; line-height: 1.2; color: var(--aufg-gold-1); }
.ms__wartet { color: var(--aufg-text-leise); }
.ms__rein { animation: ms-rein 0.45s ease-in; }
.ms__raus { animation: ms-raus 0.45s ease-out 0.2s backwards; }
.ms__kasten { display: grid; grid-template-columns: 48px 1fr 34px; align-items: center; gap: 10px; width: 100%; max-width: 400px; min-height: 96px; padding: 12px 16px; box-sizing: border-box; border-radius: var(--radius-kachel); background: var(--st-tafel); border: 2px solid var(--aufg-gold-rand); }
.ms__maschine--an .ms__kasten { border-color: var(--aufg-gold-1); }
.ms__ware { width: 46px; height: 46px; }
.ms__ware--geheim { display: grid; place-items: center; font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); }
.ms__term { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 56px; align-items: center; }
.ms__fest { font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); }
.ms__leer { font-size: 16px; font-weight: 600; text-align: center; color: var(--aufg-text-klein); }
.ms__karte { min-width: 52px; height: 54px; padding: 0 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-1); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 800; cursor: pointer; }
.ms__karte:disabled { cursor: default; }
.ms__karte--weg { opacity: 0.25; }
.ms__stapel { display: flex; flex-wrap: wrap; gap: 10px; }
.ms__rad { width: 34px; height: 34px; fill: none; stroke: var(--aufg-gold-text); stroke-width: 2.4; }
.ms__rad .ms__zahn { stroke-width: 4; stroke-dasharray: 3.53 3.53; }
.ms__maschine--an .ms__rad { animation: ms-dreh 1.1s linear infinite; }
.ms__proben { border-collapse: collapse; width: 100%; font-size: 18px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
.ms__proben th { padding: 6px 4px; font-size: 15px; color: var(--aufg-text-leise); }
.ms__proben td { height: 42px; border-top: 1px solid var(--aufg-chip-rand); }
.ms__erg { display: inline-block; animation: ms-raus 0.35s ease-out; }
.ms__erg--ja { color: var(--aufg-richtig); }
.ms__erg--nein { color: var(--aufg-falsch); }
.ms__eingabe { display: flex; flex-direction: column; gap: var(--st-abstand-klein); }
@keyframes ms-rein { from { opacity: 0; transform: translateY(-34px); } }
@keyframes ms-raus { from { opacity: 0; transform: translateY(-16px); } }
@keyframes ms-dreh { to { transform: rotate(360deg); } }
@media (max-width: 760px) {
  .ms__halle { grid-template-columns: 1fr; gap: 14px; }
    .ms__kasten { padding: 10px; grid-template-columns: 38px 1fr 28px; gap: 6px; min-height: 80px; }
  .ms__ware { width: 36px; height: 36px; } .ms__rad { width: 28px; height: 28px; }
  .ms__proben td { height: 34px; }
  .ms__stapel { gap: 7px; }
  .ms__karte { min-width: 42px; height: 48px; padding: 0 6px; font-size: 22px; }
}
@media (prefers-reduced-motion: reduce) { .ms__rein, .ms__raus, .ms__erg, .ms__maschine--an .ms__rad { animation: none; } }
</style>
