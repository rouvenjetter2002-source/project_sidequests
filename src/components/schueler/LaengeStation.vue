<script setup lang="ts">
/* Station «Die Länge ändern» (Lektion «Terme umformen», Schritt 1): Am Griff ziehen ändert n. Alle langen Bretter wachsen gleich mit, das kurze Stück bleibt. */
import { computed, ref, watch } from 'vue'
import { latteTerm, type Laenge } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import LattenStab from './LattenStab.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Laenge; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { zahl.value = '' } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const d = props.daten
const n = ref(f.z('n', 3))
const zahl = ref(f.z('zahl', ''))
const summe = computed(() => d.lang * n.value + d.kurz)
const bretter = [...Array.from({ length: d.lang }, () => 0), d.kurz]
const darfZiehen = computed(() => sichtbar(2) && (rede.value < 2 || offen.value))

watch(n, () => { tipp.value = '' })
function eintippen(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); zahl.value = el.value; tipp.value = '' }
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'suche' || zahl.value !== ''))
function loesen() {
  const a = jetzt.value
  if (a.art === 'suche') n.value = a.richtig
  else { if (a.art === 'wert') n.value = a.n!; zahl.value = String(a.richtig) }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'suche') {
    if (n.value === a.richtig) f.richtig()
    else f.falsch(`Die Latte ist noch zu ${summe.value > a.ziel! ? 'lang' : 'kurz'}. Vergleiche ihr Ende mit der gelben Marke.`, loesen)
    return
  }
  if (Number(zahl.value) === a.richtig) { if (a.art === 'wert') n.value = a.n!; f.richtig(); return }
  /* 2n bei n = 6 als «26» gelesen, oder das kurze Stück vergessen */
  const v = Number(zahl.value)
  f.falsch(a.n && v === Number(`${d.lang}${a.n}`) + d.kurz ? `${d.lang}n heisst nicht ${d.lang}${a.n}. Es bedeutet ${d.lang} ⋅ n.`
    : a.n && v === d.lang * a.n ? 'Das sind nur die langen Bretter. Was gehört noch zur Latte?'
      : a.art === 'wert' && n.value !== a.n ? `Stelle mit dem Griff zuerst n = ${a.n} ein.` : a.tipp, loesen)
}
const masszahl = computed(() => (rede.value >= 2 && nr.value < aufgaben.length && ausgang.value[nr.value] !== 'offen' && jetzt.value.art !== 'mehr' && jetzt.value.art !== 'kopf' ? `${summe.value} cm` : `${latteTerm(d.lang, d.kurz)} cm`))
standMelden(() => ({ ...f.stand(), n: n.value, zahl: zahl.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st lg-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
      <LattenStab v-model="n" :latten="[{ bretter }]" :n-max="d.nMax" :bis="d.bis" :an="darfZiehen" :ziel="rede >= 2 && !alleFertig ? jetzt.ziel : undefined">
        <p class="lg__summe">Ganze Latte: <b>{{ masszahl }}</b></p>
      </LattenStab>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'suche'" class="st-satz">Ziehe am gelben Griff.</p>
          <p v-else class="st-satz">{{ a.vor }} <input :value="zahl" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Länge in Zentimetern" @input="eintippen" @keydown.enter.prevent="pruefen" /> {{ a.nach }}</p>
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
.lg__summe { margin: 0; text-align: center; font-size: 18px; font-weight: 600; color: var(--aufg-text-leise); }
.lg__summe b { font-size: 21px; color: var(--aufg-gold-text); }
</style>
