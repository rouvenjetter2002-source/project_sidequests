<script setup lang="ts">
/* Station «Beete zusammenschieben» (Lektion «Rechtecke und Zahlentricks», Schritt 2): ein graues Beet an das türkise ziehen (oder antippen), bis ein Rechteck entsteht. */
import { computed, ref } from 'vue'
import { flaecheTerm, klammerFaktor, klammerTipp, summeTerm, type Verbinden } from '../../api/lernenL5'
import { termGleich } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeetFigur from './BeetFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Verbinden; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { antwort.value = ''; if (jetzt.value.art === 'fuegen') wahl.value = -1 } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const fuegt = computed(() => offen.value && jetzt.value.art === 'fuegen')
/** Nummer des angelegten grauen Beets */
const wahl = ref(f.z('wahl', -1))
const antwort = ref(f.z('antwort', ''))
const passt = (i: number) => { const s = jetzt.value.stuecke[i], m = jetzt.value.mass; return s.breit === m.breit && s.kurz === m.kurz }
const anhang = computed(() => jetzt.value.stuecke[wahl.value] ?? { breit: jetzt.value.mass.breit, kurz: 0 })
/** Alle Runden im gleichen Rahmen, damit die Zeichnung nicht springt */
const mitBild = aufgaben.filter((a) => a.bild)
const platz = Math.max(...mitBild.map((a) => a.mass.lang * 3.6 + Math.max(...a.stuecke.map((s) => s.kurz))))
const reihen = Math.max(...mitBild.flatMap((a) => a.stuecke.map((s) => s.breit)))
const stueckPlatz = Math.max(...mitBild.flatMap((a) => a.stuecke.map((s) => s.kurz)))

function lege(i: number) { wahl.value = i; tipp.value = '' }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => fuegt.value, fallen: (i, ziel) => { if (ziel === 'beet') lege(i) } })
const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'fuegen' ? wahl.value >= 0 : antwort.value.trim() !== ''))
function loesen() { if (jetzt.value.art === 'fuegen') wahl.value = jetzt.value.stuecke.findIndex((_, i) => passt(i)); else antwort.value = flaecheTerm(jetzt.value.mass) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value, m = a.mass
  if (a.art === 'fuegen') {
    if (passt(wahl.value)) { f.richtig(); return }
    const s = a.stuecke[wahl.value]
    f.falsch(s.breit !== m.breit ? `Das graue Beet ist ${s.breit} m breit, das türkise ${m.breit} m. So gibt es kein Rechteck.` : `Es gibt zwar ein Rechteck. Das graue Beet hat aber ${s.breit * s.kurz} m². Vergleiche mit dem Term.`, loesen)
    return
  }
  const k = klammerFaktor(antwort.value), gleich = termGleich(antwort.value, flaecheTerm(m))
  if (gleich && k !== null && (a.bild ? k === m.breit : k > 1)) { f.richtig(); return }
  if (gleich && k !== null) { tipp.value = a.bild ? 'Das ist gleich gross, passt aber nicht zu diesem Bild. Lies die Breite links ab.' : 'Suche eine grössere Breite als 1.'; return }
  const t = klammerTipp(antwort.value, m, a.tipp)
  if (t.zaehlt) f.falsch(t.text, loesen); else tipp.value = t.text
}
standMelden(() => ({ ...f.stand(), wahl: wahl.value, antwort: antwort.value }), (s) => emit('stand', s))
/** Für die Lehrperson: legt das passende Beet an oder trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st vb-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild vb" :aria-label="daten.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <p v-if="!jetzt.bild" class="vb__tafel">{{ summeTerm(jetzt.mass) }}</p>
      <div v-else class="vb__beet" :class="{ 'vb__beet--an': zug?.aktiv && zug.ueber === 'beet', 'st-wackel': wackeln && jetzt.art === 'fuegen' }" :data-ziel="fuegt ? 'beet' : undefined">
        <BeetFigur :beet="{ breit: jetzt.mass.breit, lang: jetzt.mass.lang, kurz: 0 }" :reihen="reihen" :platz="platz" :anhang="anhang" />
      </div>
      <div v-if="jetzt.art === 'fuegen'" class="vb__vorrat" aria-label="Graue Beete zum Anlegen">
        <button v-for="(s, i) in jetzt.stuecke" :key="`${nr}-${i}`" type="button" class="vb__stueck" :disabled="!fuegt" :class="{ 'vb__stueck--weg': wahl === i, 'vb__stueck--fort': zug?.aktiv && zug.teil === i }" :aria-label="`Graues Beet: ${s.breit} m breit und ${s.kurz} m lang`" @pointerdown="greif($event, i)" @click="getippt(() => lege(i))">
          <BeetFigur :beet="{ breit: s.breit, lang: 0, kurz: s.kurz }" :reihen="reihen" :platz="stueckPlatz" klein />
        </button>
      </div>
      <Teleport to="body"><span v-if="zug?.aktiv" class="vb__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%)` }" aria-hidden="true"><BeetFigur :beet="{ breit: jetzt.stuecke[zug.teil].breit, lang: 0, kurz: jetzt.stuecke[zug.teil].kurz }" :reihen="reihen" :platz="stueckPlatz" klein /></span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'fuegen'" class="st-satz">Ziehe ein graues Beet nach oben.</p>
          <p v-else class="st-satz">Breite mal Länge: <input v-model="antwort" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Breite mal Länge" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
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
.vb__tafel { margin: 0; padding: 72px 0; text-align: center; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); }
.vb { display: flex; flex-direction: column; gap: 16px; }
.vb__beet { padding: 6px; border: 2px dashed transparent; border-radius: 14px; }
.vb__beet--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.vb__vorrat { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding-top: 16px; border-top: 1px solid var(--aufg-chip-rand); }
.vb__stueck { box-sizing: border-box; padding: 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font: inherit; color: inherit; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.vb__stueck :deep(.bf) { max-width: 170px; }
.vb__stueck--weg { opacity: 0.25; }
.vb__stueck--fort { opacity: 0.35; border-style: dashed; }
.vb__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; }
@media (max-width: 760px) { .vb__tafel { padding: 48px 0; font-size: 28px; } .vb__vorrat { gap: 8px; } .vb__stueck { padding: 6px; } }
</style>
