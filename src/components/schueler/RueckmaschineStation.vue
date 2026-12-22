<script setup lang="ts">
/* Station «Die Maschine rückwärts» (Lektion «Terme im Alltag», Schritt 3): Der Preis ist bekannt, die Anzahl gesucht.
   Das Kind legt die Umkehrrechnungen in der richtigen Reihenfolge, die Zahl läuft rückwärts durch. Danach rechnet es selbst. */
import { computed, ref } from 'vue'
import type { Rueckmaschine } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Rueckmaschine; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = [d.bauen, d.rechnen, d.andere, ...(d.unmoeglich ? [d.unmoeglich] : [])]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { felder.value = ['', '']; lauf.value = 0 } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
function ziffern(e: Event): string { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); tipp.value = ''; return el.value }
/** Gelegte Kärtchen: zuerst das beim Preis, dann das nächste */
const gelegt = ref<string[]>(f.z('gelegt', []))
const felder = ref<string[]>(f.z('felder', ['', '']))
const gewaehlt = ref<number | null>(null)
/** So weit ist die Zahl beim Rückwärtslaufen: 1 = nach der ersten Rechnung, 2 = Anzahl */
const lauf = ref(0)
const maschine = computed(() => (nr.value >= 2 ? { p: d.andere.preis, g: d.andere.grund } : { p: d.ware.preis, g: d.grund }))
const n = computed(() => [d.bauen.n, d.rechnen.n, d.andere.n][Math.min(nr.value, 2)])
const preis = computed(() => maschine.value.p * n.value + maschine.value.g)
const fertig = computed(() => (ausgang.value[Math.min(nr.value, 2)] !== 'offen'))
const zeigtMitte = computed(() => fertig.value || lauf.value >= 1)
const zeigtN = computed(() => fertig.value || lauf.value >= 2)
const plaetze = computed(() => (nr.value < 2 ? [gelegt.value[0], gelegt.value[1]] : fertig.value ? [`− ${maschine.value.g}`, `÷ ${maschine.value.p}`] : [undefined, undefined]))
const loesung = [`− ${d.grund}`, `÷ ${d.ware.preis}`]
const legt = computed(() => offen.value && nr.value === 0 && lauf.value === 0)
function lege(k: string) { if (legt.value && gelegt.value.length < 2) { gelegt.value = [...gelegt.value, k]; tipp.value = '' } }
function nimm(i: number) { if (legt.value) { gelegt.value = gelegt.value.filter((_, k) => k !== i); tipp.value = '' } }
const kannPruefen = computed(() => offen.value && lauf.value === 0 && (nr.value === 0 ? gelegt.value.length === 2 : nr.value === 3 ? gewaehlt.value !== null : (nr.value === 1 ? d.rechnen : d.andere).felder.every((_, i) => felder.value[i] !== '')))
function loesen() {
  if (nr.value === 0) gelegt.value = [...loesung]
  else if (nr.value === 3) gewaehlt.value = d.unmoeglich!.richtig
  else felder.value = (nr.value === 1 ? d.rechnen : d.andere).felder.map((x) => String(x.richtig))
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  if (nr.value === 0) {
    if (gelegt.value.every((x, i) => x === loesung[i])) {
      /* Erst läuft die Zahl sichtbar rückwärts, dann geht es weiter */
      f.spaeter(() => { lauf.value = 1 }, 300); f.spaeter(() => { lauf.value = 2 }, 1100); f.spaeter(f.richtig, 1900)
      lauf.value = 0.5
    } else f.falsch(gelegt.value.some((x) => /[+⋅]/.test(x)) ? a.tipp : d.bauen.tippReihenfolge, loesen)
  } else if (nr.value === 3) { if (gewaehlt.value === d.unmoeglich!.richtig) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if ((nr.value === 1 ? d.rechnen : d.andere).felder.every((x, i) => felder.value[i] === String(x.richtig))) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), gelegt: gelegt.value, felder: felder.value }), (s) => emit('stand', s))
/** Für die Lehrperson: setzt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st rm">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild rm__bild" :aria-label="daten.bildText">
      <p class="rm__term">Term: <b>{{ maschine.p }}n+{{ maschine.g }}</b></p>
      <p class="rm__richtung">Vorwärts →</p>
      <div class="rm__reihe">
        <span class="rm__ende">Anzahl n</span><i>→</i><b class="rm__karte">⋅ {{ maschine.p }}</b><i>→</i><b class="rm__karte">+ {{ maschine.g }}</b><i>→</i><span class="rm__ende">Preis</span>
      </div>
      <p class="rm__richtung rm__richtung--rueck">← Rückwärts</p>
      <div class="rm__reihe" :class="{ 'st-wackel': wackeln }">
        <span class="rm__ende rm__ende--zahl" :class="{ 'rm__ende--da': zeigtN && nr < 3 }">{{ zeigtN && nr < 3 ? n : '?' }}</span><i>←</i>
        <button type="button" class="rm__karte" :class="{ 'rm__karte--leer': !plaetze[1] }" :disabled="!legt || !plaetze[1]" aria-label="Zweite Rechnung" @click="nimm(1)">{{ plaetze[1] ?? '?' }}</button><i>←</i>
        <button type="button" class="rm__karte" :class="{ 'rm__karte--leer': !plaetze[0] }" :disabled="!legt || !plaetze[0]" aria-label="Erste Rechnung" @click="nimm(0)">{{ plaetze[0] ?? '?' }}</button><i>←</i>
        <span class="rm__ende rm__ende--zahl rm__ende--da">{{ nr < 3 ? preis : '?' }}</span>
      </div>
      <p class="rm__mitte">Dazwischen: {{ zeigtMitte && nr < 3 ? preis - maschine.g : '?' }}</p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <template v-if="i === 0">
            <p class="st-satz">{{ a.text }}</p>
            <div class="rm__stapel" role="group" aria-label="Rechnungen">
              <button v-for="k in daten.bauen.karten" :key="k" type="button" class="rm__karte" :class="{ 'rm__karte--weg': gelegt.includes(k) }" :disabled="gelegt.includes(k) || gelegt.length === 2" @click="lege(k)">{{ k }}</button>
            </div>
          </template>
          <p v-else-if="i < 3" class="st-satz"><template v-for="(x, k) in (i === 1 ? daten.rechnen : daten.andere).felder" :key="k">{{ x.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Zahl eintippen" :value="felder[k]" @input="felder[k] = ziffern($event)" @keydown.enter.prevent="pruefen" /></template>{{ (i === 1 ? daten.rechnen : daten.andere).nach }}</p>
          <div v-else class="rm__stapel" role="radiogroup" aria-label="Preise">
            <button v-for="(x, k) in daten.unmoeglich?.preise" :key="k" type="button" class="rm__preis" :class="{ 'rm__preis--an': gewaehlt === k }" role="radio" :aria-checked="gewaehlt === k" @click="gewaehlt = k; tipp = ''">{{ x }} Franken</button>
          </div>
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
.rm__bild { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.rm__bild p { margin: 0; }
.rm__term { font-size: 20px; font-weight: 700; }
.rm__term b { font-size: 26px; color: var(--aufg-gold-1); }
.rm__richtung { font-size: 17px; font-weight: 700; color: var(--aufg-text-leise); }
.rm__richtung--rueck { margin-top: 8px !important; color: var(--aufg-gold-text); }
.rm__reihe { display: grid; grid-template-columns: 92px 1fr 84px 1fr 84px 1fr 92px; align-items: center; justify-items: center; width: 100%; max-width: 560px; }
.rm__reihe i { font-style: normal; font-size: 22px; color: var(--aufg-gold-text); }
.rm__ende { font-size: 18px; font-weight: 700; text-align: center; }
.rm__ende--zahl { display: grid; place-items: center; width: 100%; height: 50px; border-radius: 25px; border: 2px dashed var(--aufg-gold-rand); box-sizing: border-box; font-size: 22px; font-weight: 800; }
.rm__ende--da { border-style: solid; border-color: var(--aufg-gold-1); background: var(--st-tafel); color: var(--aufg-frage-text); }
.rm__karte { display: grid; place-items: center; width: 84px; height: 50px; padding: 0; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-gold-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; }
.rm__karte:not(:disabled) { cursor: pointer; }
.rm__karte--leer { border-style: dashed; background: transparent; color: var(--aufg-gold-text); }
.rm__karte--weg { opacity: 0.25; }
.rm__mitte { min-height: 26px; font-size: 17px; font-weight: 700; }
.rm__stapel { display: flex; flex-wrap: wrap; gap: 10px; }
.rm__preis { padding: 12px 18px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.rm__preis--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) {
  .rm__reihe { grid-template-columns: 48px 1fr 46px 1fr 46px 1fr 48px; }
  .rm__reihe i { font-size: 12px; }
  .rm__ende { font-size: 14px; }
  .rm__ende--zahl { height: 44px; font-size: 17px; }
  .rm__reihe .rm__karte { width: 46px; height: 44px; border-width: 2px; font-size: 15px; }
  .rm__preis { flex: 1 1 calc(50% - 5px); padding: 12px 4px; font-size: 16px; }
}
</style>
