<script setup lang="ts">
/* Station «Gegenbeispiel gesucht» (Lektion «Terme umformen», Schritt 2): Jemand behauptet «immer gleich». Das Kind sucht eine Zahl, die das widerlegt, und rechnet beide Terme aus. */
import { computed, ref, watch } from 'vue'
import type { Gegen } from '../../api/lernenL4'
import { termWert } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import LattenStab from './LattenStab.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Gegen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const n = ref(f.z('n', 1))
/** Für n eingetippte Zahl und die beiden Ergebnisse */
const zahl = ref(f.z('zahl', ''))
const wert = ref<[string, string]>(f.z('wert', ['', '']))
const wahl = ref(f.z('wahl', -1))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Was das Kind bei jeder Aufgabe gefunden hat, bleibt stehen */
const gefunden = ref<string[]>(f.z('gefunden', []))
function naechste() { zahl.value = ''; wert.value = ['', '']; wahl.value = -1 }
watch(n, () => { tipp.value = ''; if (offen.value) wert.value = ['', ''] })
const x = computed(() => (jetzt.value.art === 'ziehen' ? n.value : Number(zahl.value)))
const terme = computed(() => [jetzt.value.paar.tOben, jetzt.value.paar.tUnten])
const rechnet = computed(() => jetzt.value.art === 'ziehen' || jetzt.value.art === 'waehlen')
const nurZiffern = (e: Event, laenge: number) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, laenge); tipp.value = ''; return el.value }
const kannPruefen = computed(() => offen.value && (rechnet.value ? x.value > 0 && wert.value.every((w) => w !== '') : wahl.value >= 0))
const beispiel = () => `Für n = ${x.value} ist ${terme.value[0]}\u00a0=\u00a0${termWert(terme.value[0], x.value)} und ${terme.value[1]}\u00a0=\u00a0${termWert(terme.value[1], x.value)}. Die Behauptung ist widerlegt.`
function loesen() {
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster!; muster.value = true; return }
  if (!rechnet.value) { wahl.value = a.optionen!.findIndex((o) => o.richtig); return }
  if (x.value === a.gleich || x.value === 0) { if (a.art === 'ziehen') n.value = a.gleich! + 2; else zahl.value = String(a.gleich! + 2) }
  const [o, u] = terme.value.map((t) => String(termWert(t, x.value)))
  /* n ändern leert die Felder; darum erst danach eintragen */
  f.spaeter(() => { wert.value = [o, u] }, 0)
  gefunden.value[nr.value] = beispiel()
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (!rechnet.value) { const o = a.optionen![wahl.value]; if (o.richtig) f.richtig(); else f.falsch(o.tipp, loesen); return }
  const falsch = terme.value.findIndex((t, i) => Number(wert.value[i]) !== termWert(t, x.value))
  if (falsch >= 0) f.falsch(`Rechne bei ${terme.value[falsch]} nochmals. Setze für n die Zahl ${x.value} ein.`, loesen)
  else if (x.value === a.gleich) f.falsch(`Für n = ${x.value} kommt beide Male dasselbe heraus. Das ist kein Gegenbeispiel. Nimm eine andere Zahl.`, loesen)
  else { gefunden.value[nr.value] = beispiel(); f.richtig() }
}
standMelden(() => ({ ...f.stand(), n: n.value, zahl: zahl.value, wert: wert.value, wahl: wahl.value, satz: satz.value, muster: muster.value, gefunden: gefunden.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ge-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ge" :aria-label="daten.bildText">
      <figure class="ge__behauptung">
        <figcaption>{{ jetzt.name }} behauptet:</figcaption>
        <p>«<b>{{ jetzt.paar.tOben }}</b> ist immer gleich viel wie <b>{{ jetzt.paar.tUnten }}</b>.»</p>
      </figure>
      <LattenStab v-if="jetzt.paar.oben.length" v-model="n" :latten="[{ bretter: jetzt.paar.oben, term: jetzt.paar.tOben }, { bretter: jetzt.paar.unten, term: jetzt.paar.tUnten }]" :n-max="daten.nMax" :bis="daten.bis" :an="rede < 2 ? sichtbar(2) : offen && jetzt.art === 'ziehen'" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ gefunden[i] || a.danach }}</p>
        <template v-else-if="i === nr && a.art === 'satz'">
          <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
          <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
          <template v-else>
            <p class="st-meldung"><b>So könnte eine Antwort lauten:</b> {{ a.muster }}</p>
            <p class="st-satz">Sagt dein Satz dasselbe?</p>
            <div class="st-knoepfe">
              <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
              <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
            </div>
          </template>
        </template>
        <template v-else-if="i === nr">
          <template v-if="a.art === 'urteil'">
            <div class="ge__wahl" role="radiogroup" aria-label="Deine Antwort">
              <button v-for="(o, k) in a.optionen" :key="k" type="button" class="ge__knopf" :class="{ 'ge__knopf--an': wahl === k }" role="radio" :aria-checked="wahl === k" @click="wahl = k; tipp = ''">{{ o.text }}</button>
            </div>
          </template>
          <template v-else>
            <p class="st-satz">{{ a.art === 'ziehen' ? `Für n = ${n} gilt:` : 'Für n =' }}<input v-if="a.art === 'waehlen'" :value="zahl" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Deine Zahl für n" @input="zahl = nurZiffern($event, 2)" /><template v-if="a.art === 'waehlen'"> gilt:</template></p>
            <p v-for="(t, k) in terme" :key="k" class="st-satz ge__rechnung"><span>{{ t }} =</span><input :value="wert[k]" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" maxlength="4" :aria-label="`Ergebnis von ${t}`" @input="wert[k] = nurZiffern($event, 4)" @keydown.enter.prevent="pruefen" /></p>
          </template>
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
.ge { display: flex; flex-direction: column; gap: 20px; }
.ge__behauptung { align-self: center; margin: 0; padding: 12px 22px 14px; box-sizing: border-box; max-width: 100%; border: 1px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--st-tafel); text-align: center; }
.ge__behauptung figcaption { font-size: 16px; font-weight: 600; color: var(--aufg-text-leise); }
.ge__behauptung p { margin: 4px 0 0; font-size: 21px; font-weight: 700; line-height: 1.35; color: var(--aufg-frage-text); }
.ge__behauptung b { white-space: nowrap; color: var(--aufg-gold-text); }
.ge__rechnung { display: grid; grid-template-columns: minmax(92px, max-content) auto; align-items: center; justify-content: start; }
.ge__wahl { display: flex; flex-direction: column; gap: 10px; }
.ge__knopf { min-height: 50px; padding: 10px 18px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; line-height: 1.35; text-align: left; cursor: pointer; }
.ge__knopf--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) { .ge__behauptung { padding: 10px 14px 12px; } .ge__behauptung p { font-size: 19px; } }
</style>
