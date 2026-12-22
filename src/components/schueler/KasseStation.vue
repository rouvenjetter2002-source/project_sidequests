<script setup lang="ts">
/* Station «An der Kasse» (Lektion «Terme im Alltag»): Das Kind legt Waren auf den Tresen, der Kassenzettel wächst Zeile um Zeile mit.
   Das Total rechnet es selbst. Zwei Versuche: 1. Fehler = Tipp, 2. Fehler = Lösung. */
import { computed, nextTick, ref } from 'vue'
import type { Kasse } from '../../api/lernenL1'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Kasse; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = [props.daten.legen, props.daten.dazu, ...props.daten.fragen]
const f = useAufgabenFolge({
  start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [],
  fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste(),
})
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const werte = ref<string[][]>(f.z('werte', aufgaben.map((a) => a.felder.map(() => ''))))
const liegt = ref(f.z('liegt', 0))
const MAX = 10
const ort = props.daten.lieferung ? 'Lieferwagen' : 'Tresen'
const w = props.daten.ware
const kannLegen = computed(() => rede.value >= 2 && nr.value === 0 && ausgang.value[0] === 'offen')
function lege() { if (kannLegen.value && liegt.value < MAX) { liegt.value += 1; tipp.value = '' } }
function nimmWeg() { if (kannLegen.value && liegt.value > 0) { liegt.value -= 1; tipp.value = '' } }

/** Der lange Zettel (eine Zeile pro Stück) oder der kurze (Anzahl ⋅ Preis) */
const kurz = computed(() => (nr.value >= 2 ? props.daten.fragen[Math.min(nr.value, aufgaben.length - 1) - 2]?.zettel : undefined))
/** Beim kurzen Zettel steht, was gegeben oder schon gelöst ist */
const kurzNr = computed(() => Math.min(nr.value, aufgaben.length - 1))
const kurzGeloest = computed(() => ausgang.value[kurzNr.value] !== 'offen')
const kurzAnzahl = computed(() => kurz.value?.anzahl ?? (kurzGeloest.value ? aufgaben[kurzNr.value].felder[0].richtig : '?'))
const kurzTotal = computed(() => kurz.value?.total ?? (kurzGeloest.value ? aufgaben[kurzNr.value].felder[aufgaben[kurzNr.value].felder.length - 1].richtig : '?'))
const totalText = computed(() => {
  if (nr.value > 1) return ''
  const fertig = ausgang.value[nr.value] !== 'offen'
  return fertig ? String(liegt.value * w.preis + (props.daten.lieferung ?? 0)) : '?'
})
function naechste() {
  /* Aufgabe 2: Ein weiteres Stück kommt von selbst auf den Tresen */
  if (nr.value === 1) f.spaeter(() => { liegt.value = props.daten.anzahl + 1 }, 350)
}
/* Zwischen Aufgabe 1 und 2 geschlossen: das weitere Stück liegt beim Öffnen schon da */
if (props.start && nr.value === 1) liegt.value = props.daten.anzahl + 1

const zahl = (t: string) => t.trim().replace(/['’\s]/g, '')
function eintippen(j: number, e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 4)
  werte.value[nr.value][j] = el.value
  tipp.value = ''
}
const kannPruefen = computed(() => !alleFertig.value && ausgang.value[nr.value] === 'offen' && werte.value[nr.value].every((x) => x !== '') && (nr.value > 0 || liegt.value > 0))
function loesen() {
  werte.value[nr.value] = aufgaben[nr.value].felder.map((x) => String(x.richtig))
  if (nr.value === 0) liegt.value = props.daten.anzahl
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  if (nr.value === 0 && liegt.value !== props.daten.anzahl) {
    f.falsch(`${props.daten.lieferung ? 'Im Lieferwagen' : 'Auf dem Tresen'} ${liegt.value === 1 ? `liegt 1 ${w.eins}` : `liegen ${liegt.value} ${w.viele}`}. Bestellt sind ${props.daten.anzahl}.`, loesen)
    return
  }
  if (a.felder.every((x, j) => zahl(werte.value[nr.value][j]) === String(x.richtig))) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), werte: werte.value, liegt: liegt.value }), (s) => emit('stand', s))

/** Für die Lehrperson: legt die Waren und trägt die Zahlen ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (!alleFertig.value && ausgang.value[nr.value] === 'offen') void nextTick(loesen) }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ks">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ks__stand" :aria-label="daten.bildText">
      <div class="ks__links">
        <button type="button" class="ks__regal" :class="{ 'ks__regal--an': kannLegen }" :disabled="!kannLegen || liegt >= MAX" :aria-label="`1 ${w.eins} ${daten.lieferung ? 'in den Lieferwagen' : 'auf den Tresen'} legen`" @click="lege">
          <span class="ks__ware ks__ware--gross"><WareBild :bild="w.bild" /></span>
          <span class="ks__schild">{{ w.preis }} Franken</span>
          <span v-if="kannLegen" class="ks__antippen">{{ daten.lieferung ? 'Antippen zum Laden' : 'Antippen zum Legen' }}</span>
        </button>
        <div class="ks__tresen" :class="{ 'ks__tresen--wagen': daten.lieferung }">
          <div v-if="nr >= 2" class="ks__liegt ks__liegt--kiste"><span class="ks__kiste"><span class="ks__ware"><WareBild :bild="w.bild" /></span><b>{{ kurzAnzahl }} Stück</b></span></div>
          <span v-if="nr < 2 && !liegt" class="ks__leer">{{ daten.lieferung ? 'Der Lieferwagen ist noch leer.' : 'Der Tresen ist noch leer.' }}</span>
          <TransitionGroup v-if="nr < 2" name="ks-fall" tag="div" class="ks__liegt" :aria-label="`${liegt} Stück`">
            <button v-for="i in liegt" :key="i" type="button" class="ks__ware" :disabled="!kannLegen" :aria-label="`${w.eins} wieder wegnehmen`" @click="nimmWeg"><WareBild :bild="w.bild" /></button>
          </TransitionGroup>
          <span v-if="daten.lieferung" class="ks__kabine" aria-hidden="true" />
          <span v-if="daten.lieferung" class="ks__raeder" aria-hidden="true"><i /><i /></span>
          <span class="ks__tischname">{{ nr < 2 ? ort : `Bestellung: ${kurzAnzahl} ${w.viele}` }}</span>
        </div>
      </div>
      <div class="ks__zettel" role="group" aria-label="Kassenzettel">
        <b class="ks__zettelkopf">Kassenzettel</b>
        <p v-if="daten.lieferung" class="ks__lieferung"><span>Lieferung</span><span>{{ daten.lieferung }}</span></p>
        <TransitionGroup v-if="nr < 2" name="ks-zeile" tag="ul" class="ks__zeilen">
          <li v-for="i in liegt" :key="i"><span>1 {{ w.eins }}</span><span>{{ w.preis }}</span></li>
        </TransitionGroup>
        <ul v-else class="ks__zeilen"><li><span>{{ kurzAnzahl }} {{ w.viele }}</span><span>je {{ w.preis }}</span></li></ul>
        <p class="ks__total"><span>Total</span><span>{{ nr < 2 ? totalText : kurzTotal }}</span></p>
        <small>Preise in Franken</small>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ i === 0 ? daten.auftrag : a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="i === 0" class="st-satz">{{ a.text }}</p>
          <form class="ks__eingabe" @submit.prevent="pruefen">
            <p class="st-satz">
              <template v-for="(x, j) in a.felder" :key="j">{{ x.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Zahl ${j + 1}`" :value="werte[i][j]" @input="eintippen(j, $event)" /></template>{{ a.nach }}
            </p>
            <div class="st-knoepfe">
              <button type="submit" class="st-knopf" :disabled="!kannPruefen">Prüfen</button>
              <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
            </div>
          </form>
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
.ks__stand { display: grid; grid-template-columns: 1fr 210px; gap: 18px; align-items: stretch; }
.ks__links { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.ks__regal { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-radius: 14px; border: 2px solid var(--aufg-chip-rand); background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; text-align: left; }
.ks__regal--an { border-color: var(--aufg-gold-1); cursor: pointer; }
.ks__schild { padding: 6px 12px; border-radius: 8px; border: 1px solid var(--aufg-gold-rand); background: var(--st-tafel); color: var(--aufg-gold-text); font-size: 18px; font-weight: 800; white-space: nowrap; }
.ks__antippen { font-size: 16px; font-weight: 600; color: var(--aufg-text-leise); }
.ks__ware { flex: none; width: 48px; height: 48px; padding: 2px; border: 0; background: none; }
.ks__ware--gross { width: 58px; height: 58px; }
.ks__ware:not(:disabled) { cursor: pointer; }
.ks__tresen { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; }
.ks__liegt { display: flex; flex-wrap: wrap; align-content: flex-end; gap: 4px; flex: 1; min-height: 104px; padding: 8px 8px 0; box-sizing: border-box; border: 1px solid var(--aufg-chip-rand); border-bottom: 6px solid var(--st-einmal); border-radius: var(--radius) var(--radius) 6px 6px; background: var(--st-tafel); }
.ks__leer { position: absolute; inset: 0 0 30px; display: grid; place-items: center; font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.ks__tresen--wagen .ks__leer { right: 74px; }
.ks__liegt--kiste { justify-content: center; }
.ks__kiste { display: flex; align-items: center; gap: 10px; padding: 10px 20px; border: 2px solid var(--aufg-gold-rand); border-bottom: 0; border-radius: 10px 10px 0 0; font-size: 22px; white-space: nowrap; color: var(--aufg-frage-text); }
.ks__tischname { text-align: center; font-size: 16px; font-weight: 700; color: var(--aufg-text-leise); }
.ks__zettel { display: flex; flex-direction: column; min-height: 296px; padding: 14px 16px; border: 1px solid var(--aufg-chip-rand); box-sizing: border-box; background: var(--st-tafel); color: var(--aufg-frage-text); border-radius: var(--radius); }
.ks__zettelkopf { padding-bottom: 6px; text-align: center; font-size: 17px; color: var(--aufg-gold-text); border-bottom: 2px dashed var(--aufg-chip-rand); }
.ks__zeilen { flex: 1; list-style: none; margin: 6px 0; padding: 0; font-size: 16px; font-weight: 600; line-height: 1.4; font-variant-numeric: tabular-nums; }
.ks__zeilen li, .ks__total, .ks__lieferung { display: flex; justify-content: space-between; gap: 8px; }
.ks__lieferung { margin: 0; padding: 6px 0; font-size: 16px; font-weight: 800; border-bottom: 1px solid var(--aufg-chip-rand); }
.ks__tresen--wagen .ks__liegt { margin-right: 74px; padding-top: 10px; border: 2px solid var(--aufg-gold-rand); border-bottom: 6px solid var(--st-einmal); border-radius: 10px 4px 0 0; background: var(--st-tafel); }
/* Fahrerkabine mit Fenster */
.ks__kabine { position: absolute; right: 0; bottom: 43px; width: 70px; height: 88px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-bottom: 6px solid var(--st-einmal); border-radius: 6px 26px 6px 0; background: var(--st-markise); }
.ks__kabine::before { content: ''; position: absolute; left: 12px; top: 10px; right: 10px; height: 26px; border-radius: 4px 16px 4px 4px; background: var(--st-tafel); }
.ks__raeder { position: relative; z-index: 1; display: flex; justify-content: space-between; padding: 0 14%; margin-top: -16px; }
.ks__raeder i { width: 32px; height: 32px; box-sizing: border-box; border-radius: 50%; border: 6px solid var(--farbe-kopf); outline: 1.5px solid var(--aufg-gold-rand); background: var(--aufg-text-leise); }
.ks__total { margin: 0; padding-top: 6px; border-top: 2px solid var(--aufg-chip-rand); font-size: 21px; font-weight: 800; }
.ks__zettel small { font-size: 14px; color: var(--aufg-text-leise); }
.ks__eingabe { display: flex; flex-direction: column; gap: var(--st-abstand-klein); }
.ks-fall-enter-active { transition: transform 0.35s cubic-bezier(0.3, 0, 0.6, 1), opacity 0.2s; }
.ks-fall-enter-from { transform: translateY(-90px); opacity: 0; }
.ks-zeile-enter-active { transition: transform 0.3s ease-out, opacity 0.3s; }
.ks-zeile-enter-from { transform: translateY(-10px); opacity: 0; }
@media (max-width: 760px) {
  .ks__stand { grid-template-columns: 1fr; }
  .ks__zettel { min-height: 0; }
  .ks__zeilen { min-height: 44px; }
  .ks__liegt { min-height: 92px; }
  .ks__ware { width: 40px; height: 40px; }
  .ks__regal { flex-wrap: wrap; justify-content: center; gap: 4px 14px; }
  .ks__kiste { gap: 6px; padding: 8px 12px; font-size: 19px; }
  .ks__antippen { width: 100%; text-align: center; font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) { .ks-fall-enter-active, .ks-zeile-enter-active { transition: none; } }
</style>
