<script setup lang="ts">
/* Station «Preisschilder schreiben» (Lektion «Terme im Alltag», Schritt 1): 1. zu jeder Ware den Term aufs Schild schreiben,
   2. fertige Schilder an die richtige Ware hängen (der Preis pro Stück ist nicht angegeben), 3. ein Schild für ein Sonderangebot schreiben. */
import { computed, ref } from 'vue'
import type { Preisschilder } from '../../api/lernenL1'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import StationFortschritt from './StationFortschritt.vue'
import WareBild from './WareBild.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { termTipp } from './termTipp'

const props = defineProps<{ daten: Preisschilder; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten
const aufgaben = [d.schreiben, d.haengen, d.angebot]
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h) })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
/** Das Bild zeigt die Waren der aktuellen Aufgabe, am Schluss bleibt die letzte stehen */
const bild = computed(() => Math.min(nr.value, 2))
const waren = computed(() => aufgaben[bild.value].waren)
const terme = ref<string[]>(f.z('terme', d.schreiben.waren.map(() => '')))
const neu = ref(f.z('neu', ''))
/** Welches Schild hängt an welcher Ware */
const haengt = ref<(number | null)[]>(f.z('haengt', d.haengen.waren.map(() => null)))
const hand = ref<number | null>(null)
const platz = ref<number | null>(null)
/** Nach einem Fehler: diese Schilder stimmen noch nicht */
const falschAn = ref<number[]>([])
const termVon = (i: number) => (bild.value === 0 ? terme.value[i] : neu.value)
function schreibe(i: number, e: Event) {
  const v = (e.target as HTMLInputElement).value
  if (bild.value === 0) terme.value[i] = v
  else neu.value = v
  tipp.value = ''; falschAn.value = []
}
function haenge(ware: number, schild: number) { haengt.value = haengt.value.map((x, k) => (k === ware ? schild : x === schild ? null : x)); hand.value = null; platz.value = null; tipp.value = ''; falschAn.value = [] }
function nimmSchild(k: number) { if (platz.value !== null) haenge(platz.value, k); else hand.value = hand.value === k ? null : k }
function tippePlatz(i: number) {
  if (!offen.value) return
  if (hand.value !== null) haenge(i, hand.value)
  else if (haengt.value[i] !== null) { haengt.value = haengt.value.map((x, k) => (k === i ? null : x)); tipp.value = ''; falschAn.value = [] }
  else platz.value = platz.value === i ? null : i
}
const kannPruefen = computed(() => offen.value && (nr.value === 0 ? terme.value.every((t) => t.trim() !== '') : nr.value === 1 ? haengt.value.every((x) => x !== null) : neu.value.trim() !== ''))
function loesen() {
  falschAn.value = []
  if (nr.value === 0) terme.value = d.schreiben.waren.map((w) => w.term)
  else if (nr.value === 1) haengt.value = d.haengen.waren.map((w) => d.haengen.schilder.indexOf(w.term))
  else neu.value = d.angebot.waren[0].term
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aufgaben[nr.value]
  const gibt = (i: number) => (nr.value === 0 ? terme.value[i] : nr.value === 1 ? d.haengen.schilder[haengt.value[i]!] : neu.value)
  const falsch = a.waren.map((_, i) => i).filter((i) => !termGleich(gibt(i), a.waren[i].term))
  if (!falsch.length) { f.richtig(); return }
  falschAn.value = falsch
  const erste = a.waren[falsch[0]]
  f.falsch(nr.value === 2 ? termTipp(neu.value, a.tipp) : `Das Schild bei «${erste.name}» stimmt nicht. ${nr.value === 0 ? termTipp(terme.value[falsch[0]], a.tipp) : a.tipp}`, loesen)
}
standMelden(() => ({ ...f.stand(), terme: terme.value, neu: neu.value, haengt: haengt.value }), (s) => emit('stand', s))
/** Für die Lehrperson: schreibt oder hängt die Schilder richtig (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ps">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ps__bild" :aria-label="daten.bildText">
      <div v-for="(w, i) in waren" :key="`${bild}-${i}`" class="ps__ware">
        <span class="ps__warenbild"><WareBild :bild="w.bild" /></span>
        <b>{{ w.name }}</b>
        <span v-for="t in w.info" :key="t" class="ps__info">{{ t }}</span>
        <div v-if="bild !== 1" class="ps__schild" :class="{ 'st-wackel': wackeln && falschAn.includes(i), 'ps__schild--falsch': falschAn.includes(i) }">
          <small>{{ w.kopf }}</small>
          <span class="ps__preis"><input class="ps__feld" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8" placeholder="?" :disabled="!offen" :aria-label="`Term für ${w.name}`" :value="termVon(i)" @input="schreibe(i, $event)" @keydown.enter.prevent="pruefen" /> Fr.</span>
        </div>
        <button v-else type="button" class="ps__schild ps__schild--platz" :class="{ 'ps__schild--leer': haengt[i] === null, 'ps__schild--an': platz === i, 'st-wackel': wackeln && falschAn.includes(i), 'ps__schild--falsch': falschAn.includes(i) }" :disabled="!offen" :aria-label="`Schild bei ${w.name}`" @click="tippePlatz(i)">
          <small>{{ w.kopf }}</small>
          <span class="ps__preis">{{ haengt[i] === null ? '?' : daten.haengen.schilder[haengt[i]!] }}<span v-if="haengt[i] !== null"> Fr.</span></span>
        </button>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.auftrag }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p class="st-satz">{{ a.text }}</p>
          <div v-if="i === 1" class="ps__stapel" role="group" aria-label="Schilder">
            <button v-for="(t, k) in daten.haengen.schilder" :key="k" type="button" class="ps__lose" :class="{ 'ps__lose--an': hand === k, 'ps__lose--weg': haengt.includes(k) }" :disabled="haengt.includes(k)" :aria-pressed="hand === k" @click="nimmSchild(k)">{{ t }}</button>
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
.ps__bild { display: flex; justify-content: center; align-items: stretch; gap: 28px; min-height: 250px; box-sizing: border-box; }
.ps__ware { flex: 0 1 180px; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; font-size: 19px; }
.ps__warenbild { width: 66px; height: 66px; }
.ps__info { font-size: 16px; padding-bottom: 6px; font-weight: 600; line-height: 1.3; }
.ps__schild { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; margin-top: auto; padding: 8px 6px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; }
.ps__schild small { font-size: 15px; font-weight: 600; color: var(--aufg-text-leise); }
.ps__schild--platz:not(:disabled) { cursor: pointer; }
.ps__schild--leer { border-style: dashed; }
.ps__schild--an { border-color: var(--aufg-antwort-a-2); }
.ps__schild--falsch { border-color: var(--aufg-falsch-rand); }
.ps__preis { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 42px; font-size: 22px; font-weight: 800; }
.ps__feld { width: 84px; min-width: 0; height: 42px; padding: 0 4px; box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--aufg-faerbe-leer); color: inherit; font: inherit; text-align: center; }
.ps__feld:disabled { border-color: transparent; opacity: 1; }
.ps__stapel { display: flex; flex-wrap: wrap; gap: 10px; }
.ps__lose { min-width: 74px; padding: 10px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-gold-text); font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; }
.ps__lose--an { border-color: var(--aufg-frage-text); transform: translateY(-4px); }
.ps__lose--weg { opacity: 0.25; cursor: default; }
@media (max-width: 760px) {
  .ps__bild { min-height: 210px; gap: 5px; padding-inline: 5px; }
  .ps__ware { font-size: 14px; }
  .ps__warenbild { width: 48px; height: 48px; }
  .ps__info { font-size: 14px; }
  .ps__schild { padding: 6px 2px; }
  .ps__schild small { font-size: 13px; }
  .ps__preis { flex-direction: column; gap: 2px; font-size: 18px; }
  .ps__feld { width: 100%; max-width: 74px; }
}
</style>
