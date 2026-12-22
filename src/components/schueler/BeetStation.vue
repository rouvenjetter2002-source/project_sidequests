<script setup lang="ts">
/* Stationen «Ein Beet abstecken» und «Vom Term zum Beet» (Lektion «Rechtecke und Zahlentricks», Schritt 1): an der Ecke ziehen, Fläche als Term schreiben. */
import { computed, ref, watch } from 'vue'
import { flaecheTerm, flaecheTipp, gleicheFlaeche, KURZ_MAX, laengeTerm, REIHEN_MAX, type Beet, type BeetMass } from '../../api/lernenL5'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeetFigur from './BeetFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Beet; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const beet = ref<BeetMass>(f.z('beet', jetzt.value.start))
const antwort = ref(f.z('antwort', ''))
const eigen = ref(f.z('eigen', ''))
function naechste() { beet.value = { ...jetzt.value.start }; antwort.value = '' }
/* Beim Kennenlernen darf das Kind ausprobieren; die erste Aufgabe beginnt wieder klein */
watch(rede, (r) => { if (r === 2 && nr.value === 0) naechste() })

const zieht = computed(() => jetzt.value.art === 'ziehen' || jetzt.value.art === 'eigenes')
const tippt = computed(() => jetzt.value.art !== 'ziehen')
const griff = computed(() => (offen.value && zieht.value) || (rede.value < 2 && sichtbar(saetze.value.length - 1) && /gelben Griff/.test(props.daten.rede)))
const kannPruefen = computed(() => offen.value && (!tippt.value || antwort.value.trim() !== ''))
function gezogen(b: BeetMass) { beet.value = b; tipp.value = '' }
function eintippen(e: Event) {
  const el = e.target as HTMLInputElement
  if (jetzt.value.art === 'wert') el.value = el.value.replace(/\D/g, '').slice(0, 4)
  antwort.value = el.value; tipp.value = ''
}
const genug = () => beet.value.breit >= 2 && beet.value.kurz >= 1
function loesen() {
  const a = jetzt.value
  if (a.art === 'eigenes') { if (!genug()) beet.value = { ...a.soll }; antwort.value = flaecheTerm(beet.value); eigen.value = antwort.value; return }
  beet.value = { ...a.soll }
  if (a.art === 'term') antwort.value = flaecheTerm(a.soll)
  if (a.art === 'wert') antwort.value = String(a.soll.breit * (a.soll.lang * a.n! + a.soll.kurz))
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, b = beet.value, s = a.soll
  if (a.art === 'ziehen') {
    if (a.masse ? b.breit === s.breit && b.kurz === s.kurz : gleicheFlaeche(b, s)) { f.richtig(); return }
    const reihen = b.breit === 1 ? 'erst 1 Reihe' : `${b.breit} Reihen`
    f.falsch(!a.masse && b.breit === s.kurz && b.kurz === s.breit ? 'Breite und Länge sind vertauscht. Welche Zahl steht vor der Klammer?'
      : b.breit !== s.breit ? `Das Beet hat ${reihen}. ${a.masse ? 'Wie breit soll es sein?' : 'Welche Zahl im Term sagt, wie viele es sein müssen?'}`
        : `Die Breite stimmt. Die Länge ist jetzt ${laengeTerm(b)}. ${a.masse ? 'Vergleiche mit dem Auftrag.' : 'Was sagt der Term dazu?'}`, loesen)
    return
  }
  if (a.art === 'wert') {
    if (Number(antwort.value) === s.breit * (s.lang * a.n! + s.kurz)) f.richtig()
    else f.falsch(Number(antwort.value) === s.breit * s.lang * a.n! + s.kurz ? `Die ${s.kurz} m gibt es in jeder Reihe. Rechne zuerst die ganze Länge aus.` : a.tipp, loesen)
    return
  }
  if (a.art === 'eigenes' && !genug()) { tipp.value = 'Dein Beet ist noch zu klein. Lies den Auftrag nochmals.'; return }
  if (termGleich(antwort.value, flaecheTerm(b))) { eigen.value = flaecheTerm(b); f.richtig() }
  else f.falsch(flaecheTipp(antwort.value, b, a.tipp), loesen)
}
standMelden(() => ({ ...f.stand(), beet: beet.value, antwort: antwort.value, eigen: eigen.value }), (s) => emit('stand', s))
/** Für die Lehrperson: steckt das Beet ab oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st be-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :class="{ 'st-wackel': wackeln && !tippt }" :aria-label="daten.bildText">
      <BeetFigur :beet="beet" :reihen="REIHEN_MAX" :wiese="KURZ_MAX" :griff="griff" @ziehen="gezogen" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.art === 'eigenes' ? `Dein Beet ist ${eigen} Quadratmeter gross.` : a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="zieht" class="st-satz">Ziehe am gelben Griff.</p>
          <p v-if="tippt" class="st-satz">Fläche in Quadratmetern: <input :value="antwort" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" :inputmode="a.art === 'wert' ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Fläche in Quadratmetern" @input="eintippen" @keydown.enter.prevent="pruefen" /></p>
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
