<script setup lang="ts">
/* Station «Welcher Term passt?» (Lektion «Terme im Alltag», Schritt 3): Das Kind prüft vier Terme an einer Tabelle. Ein falscher Term wird mit einer Zeile widerlegt.
   Mit dem richtigen Term berechnet es die fehlenden Zahlen (vorwärts und rückwärts). */
import { computed, ref } from 'vue'
import type { TermPasst } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { termWert } from '../../api/termPruefen'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: TermPasst; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
/** Alle Aufgaben der Reihe nach: pro Tabelle zuerst der Term, dann die Lücken (l = -1: Term wählen) */
const plan = d.tabellen.flatMap((t, tab) => [{ tab, l: -1 }, ...t.luecken.map((_, l) => ({ tab, l }))])
const aufgaben = plan.map((x) => (x.l < 0 ? d.tabellen[x.tab].wahl : d.tabellen[x.tab].luecken[x.l]))
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = ''; wahl.value = null } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
const zahl = ref(f.z('zahl', ''))
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
const jetzt = computed(() => plan[Math.min(nr.value, plan.length - 1)])
const tab = computed(() => d.tabellen[jetzt.value.tab])
const anfang = computed(() => plan.findIndex((x) => x.tab === jetzt.value.tab))
const termDa = computed(() => ausgang.value[anfang.value] !== 'offen')
const lueckeDa = (l: number) => ausgang.value[anfang.value + 1 + l] !== 'offen'
/** Nach einem Fehler leuchtet die Zeile, in der der Term nicht stimmt */
const gegenZeile = ref<number | null>(null)
const kannPruefen = computed(() => offen.value && (jetzt.value.l < 0 ? wahl.value !== null : zahl.value !== ''))
const waehle = (k: number) => { if (offen.value) { wahl.value = k; tipp.value = ''; gegenZeile.value = null } }
function loesen() { gegenZeile.value = null; if (jetzt.value.l < 0) wahl.value = tab.value.wahl.richtig; else zahl.value = String(tab.value.luecken[jetzt.value.l].felder[0].richtig) }
function pruefen() {
  if (!kannPruefen.value) return
  const t = tab.value
  if (jetzt.value.l >= 0) { if (zahl.value === String(t.luecken[jetzt.value.l].felder[0].richtig)) f.richtig(); else f.falsch(aufgaben[nr.value].tipp, loesen); return }
  if (wahl.value === t.wahl.richtig) { gegenZeile.value = null; f.richtig(); return }
  const term = t.wahl.terme[wahl.value!]
  const z = t.zeilen.findIndex(([n, w]) => termWert(term, n) !== w)
  gegenZeile.value = z
  const [n, w] = t.zeilen[z]
  f.falsch(`${z > 0 ? `Bei n = ${t.zeilen[0][0]} passt ${term} zufällig. ` : ''}Bei n = ${n} ergibt ${term} ${z > 0 ? 'aber ' : ''}die Zahl ${termWert(term, n)}. In der Tabelle steht ${w}.`, loesen)
}
standMelden(() => ({ ...f.stand(), zahl: zahl.value, wahl: wahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st tp">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild tp__bild" :aria-label="daten.bildText">
      <b class="tp__titel">{{ tab.titel }}</b>
      <table class="tp__tabelle">
        <thead><tr><th>{{ tab.spalten[0] }}</th><th>{{ tab.spalten[1] }}</th></tr></thead>
        <tbody>
          <tr v-for="([n, w], i) in tab.zeilen" :key="i" :class="{ 'tp__gegen': gegenZeile === i }"><td>{{ n }}</td><td>{{ w }}</td></tr>
          <tr v-for="(x, l) in tab.luecken" :key="`l${l}`" :class="{ 'tp__jetzt': jetzt.l === l && !lueckeDa(l) }"><td>{{ x.fehlt === 'n' && !lueckeDa(l) ? '?' : x.n }}</td><td>{{ x.fehlt === 'wert' && !lueckeDa(l) ? '?' : x.wert }}</td></tr>
        </tbody>
      </table>
      <p class="tp__term">Term: <b>{{ termDa ? tab.wahl.terme[tab.wahl.richtig] : '?' }}</b></p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <template v-if="plan[i].l < 0">
            <p class="st-satz">Prüfe mit mehreren Zeilen, nicht nur mit einer.</p>
            <div class="tp__terme" role="radiogroup" aria-label="Terme">
              <button v-for="(t, k) in tab.wahl.terme" :key="k" type="button" class="tp__karte" :class="{ 'tp__karte--an': wahl === k }" role="radio" :aria-checked="wahl === k" @click="waehle(k)">{{ t }}</button>
            </div>
          </template>
          <p v-else class="st-satz">{{ tab.luecken[plan[i].l].felder[0].vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Zahl eintippen" :value="zahl" @input="zahl = ziffern($event)" @keydown.enter.prevent="pruefen" />{{ tab.luecken[plan[i].l].nach }}</p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.tp__bild { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.tp__titel { font-size: 19px; text-align: center; }
.tp__tabelle { width: 360px; max-width: 100%; border-collapse: separate; border-spacing: 0; overflow: hidden; border: 1px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--st-tafel); color: var(--aufg-frage-text); font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; }
.tp__tabelle th, .tp__tabelle td { width: 50%; padding: 7px 10px; text-align: center; border-bottom: 1px solid var(--aufg-chip-rand); }
.tp__tabelle tr:last-child td { border-bottom: 0; }
.tp__tabelle th { font-size: 16px; color: var(--aufg-text-leise); }
.tp__jetzt td { background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); }
.tp__gegen td { box-shadow: inset 0 3px 0 var(--aufg-falsch-rand), inset 0 -3px 0 var(--aufg-falsch-rand); }
.tp__term { margin: 0; font-size: 20px; font-weight: 700; }
.tp__term b { font-size: 26px; color: var(--aufg-gold-1); }
.tp__terme { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.tp__karte { height: 60px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; }
.tp__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-karte); }
@media (max-width: 760px) { .tp__terme { grid-template-columns: 1fr 1fr; } .tp__tabelle { font-size: 17px; } .tp__tabelle th { font-size: 14px; } }
</style>
