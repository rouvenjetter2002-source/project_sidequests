<script setup lang="ts">
/* Station «Der Bilderrahmen» (Lektion «Terme umformen», Schritt 1): Das Kind zieht die Seiten des Rahmens auf die Werkbank. Aus dem Umfang wird eine gerade Latte. */
import { computed, ref } from 'vue'
import { kurzeVon, langeVon, latteTerm, N_BILD, type Rahmen, type RahmenSeite } from '../../api/lernenL4'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BretterBank from './BretterBank.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { neuesBrett, type Liegt } from './bretter'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Rahmen; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => naechste() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
type Stueck = { b: number; von?: number }
const liegt = ref<Liegt[]>(f.z<Stueck[]>('liegt', []).map((x) => neuesBrett(x.b, x.von)))
const antwort = ref(f.z('antwort', ''))
function naechste() { liegt.value = jetzt.value.start.map((b) => neuesBrett(b)); antwort.value = '' }
if (props.start && !alleFertig.value && ausgang.value[nr.value] === 'offen' && !liegt.value.length) naechste()
const legt = computed(() => offen.value && jetzt.value.art === 'umfang')
const fehlt = (k: number) => liegt.value.some((x) => x.von === k)
const bretter = computed(() => liegt.value.map((x) => x.b))
const geloest = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')

/* ---------- Bild: Punkte in cm, die Zeichnung hat immer dieselbe Grösse ---------- */
const HOCH = 10.5
const hoehe = computed(() => Math.max(...jetzt.value.seiten.map((s) => s.y1)))
const breit = computed(() => Math.max(...jetzt.value.seiten.map((s) => s.x1)))
const lang = (s: RahmenSeite) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1)
function lage(s: RahmenSeite) {
  const x = (s.x1 + s.x2) / 2 - breit.value / 2, y = hoehe.value / 2 - (s.y1 + s.y2) / 2
  let w = (Math.atan2(-(s.y2 - s.y1), s.x2 - s.x1) * 180) / Math.PI
  if (w > 90) w -= 180
  if (w <= -90) w += 180
  return { width: `calc(var(--cm) * ${lang(s)})`, left: `calc(50% + var(--cm) * ${x})`, top: `calc(50% + var(--cm) * ${y})`, '--winkel': `${w}deg` }
}
const schild = (s: RahmenSeite) => (s.beschriftet || geloest.value ? String(s.b || 'n') : jetzt.value.art === 'seite' ? '?' : '')

const kannPruefen = computed(() => offen.value && antwort.value.trim() !== '')
function allesLegen() { if (jetzt.value.art === 'umfang') liegt.value = [...liegt.value, ...jetzt.value.seiten.map((s, k) => ({ s, k })).filter((x) => !fehlt(x.k)).map((x) => neuesBrett(x.s.b, x.k))] }
function loesen() { allesLegen(); antwort.value = jetzt.value.richtig }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  /* Beim Umfang ist ein Term gesucht, sonst eine Zahl */
  if (a.art === 'umfang' ? termGleich(antwort.value, a.richtig) : antwort.value.trim() === a.richtig) { allesLegen(); f.richtig(); return }
  const da = liegt.value.length, alle = a.seiten.length
  const [l, k] = [langeVon(a.seiten.map((s) => s.b)), kurzeVon(a.seiten.map((s) => s.b))]
  f.falsch(a.art === 'zahl' && Number(antwort.value) === Number(`2${/n = (\d+)/.exec(a.text)?.[1]}`) + k ? '2n bedeutet 2 ⋅ n. Schreibe die Zahl nicht einfach hinter die 2.'
    : a.art !== 'umfang' ? a.tipp
      : k > 0 && termGleich(antwort.value, `${l + k}n`) ? 'Lange Bretter und Zentimeter kannst du nicht zusammenzählen. Du weisst ja nicht, wie lang n ist.'
        : da > 0 && da < alle ? `Auf der Werkbank ${da === 1 ? 'liegt erst 1 Seite' : `liegen erst ${da} Seiten`}. Hole auch die anderen.` : a.tipp, loesen)
}
const masszahl = computed(() => (geloest.value || jetzt.value.art !== 'umfang' ? `${latteTerm(langeVon(bretter.value), kurzeVon(bretter.value))} cm` : '? cm'))
standMelden(() => ({ ...f.stand(), liegt: liegt.value.map((x) => ({ b: x.b, von: x.von })), antwort: antwort.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st ra-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild" :aria-label="daten.bildText">
      <BretterBank v-model="liegt" :stuecke="[]" :legt="legt" :masszahl="masszahl" hierher="Ziehe die Seiten hierher" leer="Hier legst du die Seiten in eine Reihe" @tipp="tipp = $event">
        <template #vorrat="{ greif, tippe }">
          <div class="ra" :style="{ '--hoch': HOCH, '--n': N_BILD }">
            <button
              v-for="(s, k) in jetzt.seiten" :key="`${nr}-${k}`" type="button" class="st-brett ra__seite" :class="[s.b || (!s.beschriftet && jetzt.art === 'seite') ? 'st-brett--kurz' : 'st-brett--lang', { 'ra__seite--fort': fehlt(k), 'ra__seite--an': legt && !fehlt(k), 'ra__seite--oben': k % 2 === 1 }]" :style="lage(s)"
              :disabled="!legt || fehlt(k)" :aria-label="s.beschriftet ? `Seite mit ${s.b || 'n'} cm auf die Werkbank legen` : 'Seite ohne Beschriftung auf die Werkbank legen'" @pointerdown="greif($event, s.b, undefined, k)" @click="tippe(s.b, k)"
            ><i /><b>{{ schild(s) }}</b></button>
          </div>
        </template>
      </BretterBank>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'umfang'" class="st-satz">Ziehe die Seiten auf die Werkbank.</p>
          <p class="st-satz">{{ a.art === 'seite' ? 'Kurze Seite in cm:' : 'Holz in cm:' }} <input v-model="antwort" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :inputmode="a.art === 'umfang' ? 'text' : 'numeric'" maxlength="14" aria-label="Deine Antwort" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.ra { --cm: min(5.4cqw, 27px); --dicke: 34px; position: relative; height: calc(var(--cm) * var(--hoch) + var(--dicke)); }
.ra__seite { position: absolute; height: var(--dicke); transform: translate(-50%, -50%) rotate(var(--winkel)); font-size: 20px; transition: opacity 0.25s; }
/* Die senkrechten Seiten liegen links und rechts gleich über den waagrechten */
.ra__seite--oben { z-index: 1; }
.ra__seite b { transform: rotate(calc(var(--winkel) * -1)); }
.ra__seite--an { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
/* Ist eine Seite auf der Werkbank, bleibt im Rahmen nur ihr Umriss */
.ra__seite--fort { opacity: 0.3; border-style: dashed; background: none; color: var(--aufg-frage-text); }
@media (max-width: 760px) { .ra { --dicke: 26px; } .ra__seite { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .ra__seite { transition: none; } }
</style>
