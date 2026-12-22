<script setup lang="ts">
/* Station «Zwei Latten» (Lektion «Terme umformen», Schritt 2): Zwei Latten übereinander. Das Kind zieht an n und beobachtet, ob beide immer, manchmal oder nie gleich lang sind. */
import { computed, ref, watch } from 'vue'
import { latteLaenge, URTEILE, type Urteil, type ZweiLatten } from '../../api/lernenL4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import LattenStab from './LattenStab.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: ZweiLatten; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const n = ref(f.z('n', 2))
const wahl = ref<Urteil | ''>(f.z('wahl', ''))
/** Schon ausprobierte Zahlen: Ein Urteil ist erst nach drei verschiedenen erlaubt */
const probiert = ref<number[]>(f.z('probiert', [2]))
function naechste() {
  wahl.value = ''
  /* Beim Suchen darf die Lösung nicht schon eingestellt sein */
  if (jetzt.value.art === 'finde' && n.value === jetzt.value.gleich) n.value += 1
  probiert.value = [n.value]
}
watch(n, (x) => { tipp.value = ''; if (!probiert.value.includes(x)) probiert.value.push(x) })
const genug = computed(() => probiert.value.length >= 3)
const darfZiehen = computed(() => (rede.value < 2 ? sichtbar(2) : offen.value))
const geloest = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')
/** Ist das Urteil «immer» gefunden, ordnet sich die obere Latte: gleiche Stücke rücken zusammen */
const latten = computed(() => [{ bretter: geloest.value && jetzt.value.urteil === 'immer' ? [...jetzt.value.oben].sort((a, b) => (a || -1) - (b || -1)) : jetzt.value.oben, term: jetzt.value.tOben }, { bretter: jetzt.value.unten, term: jetzt.value.tUnten }])
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'finde' || (genug.value && wahl.value !== '')))
function loesen() {
  const a = jetzt.value
  if (a.art === 'finde') { n.value = a.gleich!; return }
  wahl.value = a.urteil; probiert.value = [1, 2, 3]
  if (a.gleich) n.value = a.gleich
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'finde') {
    const [o, u] = [latteLaenge(a.oben, n.value), latteLaenge(a.unten, n.value)]
    if (o === u) f.richtig()
    else f.falsch(`Die ${o > u ? 'obere' : 'untere'} Latte ist noch länger. Ziehe weiter.`, loesen)
  } else if (wahl.value === a.urteil) f.richtig()
  else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), n: n.value, wahl: wahl.value, probiert: probiert.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st zl-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
      <LattenStab v-model="n" :latten="latten" :n-max="daten.nMax" :bis="daten.bis" :an="darfZiehen" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <template v-if="a.art === 'urteil'">
            <p class="st-satz">{{ genug ? 'Die beiden Latten sind …' : 'Ziehe am Griff und probiere mindestens drei Zahlen für n aus.' }}</p>
            <div class="zl__wahl" role="radiogroup" aria-label="Dein Urteil">
              <button v-for="u in URTEILE" :key="u.id" type="button" class="zl__knopf" :class="{ 'zl__knopf--an': wahl === u.id }" role="radio" :aria-checked="wahl === u.id" :disabled="!genug" @click="wahl = u.id; tipp = ''">{{ u.text }}</button>
            </div>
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
.zl__wahl { display: flex; flex-direction: column; gap: 10px; }
.zl__knopf { min-height: 50px; padding: 10px 18px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; line-height: 1.35; text-align: left; cursor: pointer; }
.zl__knopf--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.zl__knopf:disabled { opacity: 0.5; cursor: default; }
@media (min-width: 761px) { .zl__wahl { flex-direction: row; } .zl__knopf { flex: 1 1 0; text-align: center; } }
</style>
