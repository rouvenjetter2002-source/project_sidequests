<script setup lang="ts">
/* Stationen «Das Beet teilen», «Geschickt rechnen» und «Der unfertige Plan» (Lektion «Rechtecke und Zahlentricks», Schritt 2): Schnur ziehen, Teile ausrechnen, Terme schreiben. */
import { computed, ref } from 'vue'
import { flaecheTerm, klammerFaktor, klammerTipp, type ZerlegBild, type Zerlegen } from '../../api/lernenL5'
import { istKurzerTerm, termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeetFigur from './BeetFigur.vue'
import PlanFigur from './PlanFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Zerlegen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { hoehe.value = Math.max(hoehe.value, feld.value?.offsetHeight ?? 0); werte.value = ['', '']; schnur.value = anfang() } })
/** Das Bildfeld wird nie kleiner, damit beim Wechsel nichts springt */
const feld = ref<HTMLElement | null>(null)
const hoehe = ref(0)
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const werte = ref<string[]>(f.z('werte', ['', '']))
const bild = computed<ZerlegBild>(() => jetzt.value.bild)
const anfang = () => { const b = aufgaben[Math.min(nr.value, aufgaben.length - 1)].bild; return b.art === 'beet' ? b.beet.kurz : 0 }
const schnur = ref<number>(f.z('schnur', anfang()))
/** Die Schnur ist gespannt und richtig: Das Beet geht auseinander */
const luecke = computed(() => (bild.value.art !== 'beet' ? undefined : bild.value.luecke ?? (bild.value.schnur && rede.value >= 2 && !offen.value ? schnur.value : undefined)))
const einfach = computed(() => bild.value.art === 'beet' && bild.value.beet.lang === 0)

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'schnur' || (jetzt.value.art === 'zahlen' ? jetzt.value.felder!.every((_, i) => werte.value[i].trim() !== '') : werte.value[0].trim() !== '')))
function eintippen(i: number, nurZahl: boolean, e: Event) {
  const el = e.target as HTMLInputElement
  if (nurZahl) el.value = el.value.replace(/\D/g, '').slice(0, 4)
  werte.value[i] = el.value; tipp.value = ''
}
function loesen() {
  const a = jetzt.value
  if (a.art === 'schnur') schnur.value = a.stellen![0]
  else if (a.art === 'zahlen') werte.value = [a.felder![0].richtig, a.felder![1]?.richtig ?? '']
  else werte.value = [a.art === 'klammer' ? flaecheTerm(a.mass!) : a.danach.replace('Zum Vergleichen: ', ''), '']
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'schnur') {
    const b = bild.value.art === 'beet' ? bild.value.beet : null
    if (a.stellen!.includes(schnur.value)) f.richtig()
    else f.falsch(schnur.value === b?.kurz ? 'Die Schnur liegt noch ganz am Rand. Ziehe sie in das Beet hinein.' : schnur.value < 0 ? 'Die Schnur liegt mitten im türkisen Teil. Dort weisst du nicht, wie lang die Stücke sind.' : a.schnurTipp!, loesen)
    return
  }
  if (a.art === 'satz') { if (werte.value[0].trim().length < 10) { tipp.value = 'Schreibe einen ganzen Satz.'; return } f.richtig(); return }
  if (a.art === 'klammer') {
    const k = klammerFaktor(werte.value[0]), gleich = termGleich(werte.value[0], flaecheTerm(a.mass!))
    if (gleich && k !== null && k > 1 && (!a.faktor || k === a.faktor)) { f.richtig(); return }
    if (gleich && k !== null) { tipp.value = a.faktor ? `Das stimmt, aber dieses Beet ist ${a.faktor} m breit.` : 'Suche eine grössere Breite als 1.'; return }
    const t = klammerTipp(werte.value[0], a.mass!, a.tipp)
    if (t.zaehlt) f.falsch(t.text, loesen); else tipp.value = t.text
    return
  }
  const felder = a.felder!
  const stimmt = (i: number) => (felder[i].term ? termGleich(werte.value[i], felder[i].richtig) : werte.value[i].trim() === felder[i].richtig)
  const i = felder.findIndex((_, k) => !stimmt(k))
  if (i < 0) {
    if (felder.some((x, k) => x.term && !istKurzerTerm(werte.value[k]))) { tipp.value = 'Das stimmt, aber schreibe es kürzer und ohne Klammer.'; return }
    f.richtig(); return
  }
  const typisch = felder[i].falsch?.find(([w]) => (felder[i].term ? termGleich(werte.value[i], w) : werte.value[i].trim() === w))
  f.falsch(typisch ? typisch[1] : a.tipp || `Bei «${felder[i].vor.replace(/[:=]\s*$/, '').trim()}» stimmt etwas noch nicht. Rechne noch einmal nach.`, loesen)
}
standMelden(() => ({ ...f.stand(), werte: werte.value, schnur: schnur.value }), (s) => emit('stand', s))
/** Für die Lehrperson: spannt die Schnur oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ze-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section ref="feld" class="st-bild ze__bild" :style="{ minHeight: `${hoehe}px` }" :class="{ 'st-wackel': wackeln && jetzt.art === 'schnur' }" :aria-label="daten.bildText">
      <PlanFigur v-if="bild.art === 'plan'" :links="bild.links" :oben="bild.oben" :innen="bild.innen" />
      <p v-else-if="bild.art === 'tafel'" class="ze__tafel">{{ bild.text }}</p>
      <BeetFigur v-else :beet="bild.beet" :reihen="bild.reihen" :platz="bild.platz" :klein="einfach" teilbar :schnur="bild.schnur && offen ? schnur : undefined" :luecke="luecke" :texte="bild.texte" @schnur="schnur = $event; tipp = ''" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'schnur'" class="st-satz">Ziehe die Schnur am gelben Griff.</p>
          <textarea v-else-if="a.art === 'satz'" v-model="werte[0]" class="st-textfeld" rows="3" maxlength="300" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" @input="tipp = ''" />
          <p v-else-if="a.art === 'klammer'" class="st-satz">Breite mal Länge: <input v-model="werte[0]" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Breite mal Länge" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <template v-else>
            <p v-for="(x, k) in a.felder" :key="k" class="st-satz">{{ x.vor }} <input :value="werte[k]" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln, 'st-eingabe--breit': x.term }" type="text" :inputmode="x.term ? 'text' : 'numeric'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" :aria-label="x.vor" @input="eintippen(k, !x.term, $event)" @keydown.enter.prevent="pruefen" /> {{ x.nach }}</p>
          </template>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">{{ a.art === 'satz' ? 'Vergleichen' : 'Prüfen' }}</button>
            <button v-if="a.hinweise.length" type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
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
.ze__bild { display: grid; align-items: center; box-sizing: border-box; }
.ze__tafel { margin: 0; padding: 24px 0; text-align: center; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); }
@media (max-width: 760px) { .ze__tafel { font-size: 28px; } }
</style>
