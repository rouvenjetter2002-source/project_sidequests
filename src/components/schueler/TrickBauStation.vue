<script setup lang="ts">
/* Station «Einen Trick bauen» (Lektion «Rechtecke und Zahlentricks», Schritt 3): Karten mit Anweisungen in eine Reihenfolge ziehen (oder antippen), bis der Trick das Ziel erreicht. */
import { computed, ref } from 'vue'
import { gleicherStand, schrittKurz, standTerm, trickEnde, trickStaende, trickWert, type TrickBau } from '../../api/lernenL5'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import TrickFigur from './TrickFigur.vue'
import { useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: TrickBau; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { antwort.value = ''; plaetze.value = leer() } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const leer = () => jetzt.value.karten.map(() => -1)
/** Welche Karte liegt in welcher Zeile (−1 = leer) */
const plaetze = ref<number[]>(f.z('plaetze', leer()))
const antwort = ref(f.z('antwort', ''))
const baut = computed(() => offen.value && jetzt.value.art === 'bauen')
function lege(k: number, platz: number) {
  const alt = plaetze.value.indexOf(k), neu = [...plaetze.value]
  /* Liegt dort schon eine Karte, tauschen die beiden */
  if (alt >= 0) neu[alt] = neu[platz]
  neu[platz] = k; plaetze.value = neu; tipp.value = ''
}
const zurueck = (k: number) => { plaetze.value = plaetze.value.map((x) => (x === k ? -1 : x)); tipp.value = '' }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => baut.value, fallen: (k, ziel) => { if (ziel === 'vorrat') zurueck(k); else if (ziel !== null) lege(k, Number(ziel)) } })
/** Antippen: Die Karte geht in die erste leere Zeile, aus der Zeile geht sie zurück */
function tippe(k: number) { if (!baut.value) return; const p = plaetze.value.indexOf(-1); if (plaetze.value.includes(k)) zurueck(k); else if (p >= 0) lege(k, p) }
const voll = computed(() => plaetze.value.every((x) => x >= 0))
const PROBE = 10
/** Mit einer Zahl mitrechnen, soweit die Zeilen von oben her gefüllt sind */
const probe = computed(() => { const bis = plaetze.value.indexOf(-1); return trickStaende(plaetze.value.slice(0, bis < 0 ? undefined : bis).map((k) => jetzt.value.karten[k])).map((s) => trickWert(s, PROBE)) })
const zahlText = (x: number) => String(Math.round(x * 100) / 100).replace('-', '−')

const kannPruefen = computed(() => offen.value && (jetzt.value.art === 'bauen' ? voll.value : antwort.value.trim() !== ''))
function loesen() { const a = jetzt.value; if (a.art === 'bauen') plaetze.value = [...a.loesung!]; else antwort.value = a.art === 'luecke' ? a.richtig! : a.danach.replace('Zum Vergleichen: ', '') }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'bauen') {
    const e = trickEnde(a.karten, plaetze.value)
    if (gleicherStand(e, a.ziel!)) f.richtig()
    else f.falsch(`Dein Trick endet mit ${standTerm(e)}. Das Ziel ist ${standTerm(a.ziel!)}. Tausche Karten.`, loesen)
    return
  }
  if (a.art === 'satz') { if (antwort.value.trim().length < 10) { tipp.value = 'Schreibe einen ganzen Satz.'; return } f.richtig(); return }
  if (antwort.value.trim() === a.richtig) f.richtig(); else f.falsch(a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), plaetze: plaetze.value, antwort: antwort.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st tb-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild tb" :aria-label="d.bildText" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <template v-if="jetzt.art === 'bauen'">
        <div class="tb__zeilen">
          <div class="tb__platz tb__platz--kopf"><span>Deine Zahl</span><b>{{ PROBE }}</b></div>
          <div v-for="(k, p) in plaetze" :key="p" class="tb__platz" :class="{ 'tb__platz--an': zug?.aktiv && zug.ueber === String(p), 'st-wackel': wackeln }" :data-ziel="baut ? p : undefined">
            <button v-if="k >= 0" type="button" class="tb__karte" :disabled="!baut" :class="{ 'tb__karte--fort': zug?.aktiv && zug.teil === k }" @pointerdown="greif($event, k)" @click="getippt(() => tippe(k))">{{ schrittKurz(jetzt.karten[k]) }}</button>
            <span v-else class="tb__leer">{{ p + 1 }}. Anweisung</span>
            <b>{{ probe[p + 1] === undefined ? '' : zahlText(probe[p + 1]) }}</b>
          </div>
        </div>
        <div class="tb__vorrat" :data-ziel="baut ? 'vorrat' : undefined" aria-label="Karten">
          <button v-for="(s, k) in jetzt.karten" :key="`${nr}-${k}`" type="button" class="tb__karte" :disabled="!baut || plaetze.includes(k)" :class="{ 'tb__karte--weg': plaetze.includes(k), 'tb__karte--fort': zug?.aktiv && zug.teil === k }" @pointerdown="greif($event, k)" @click="getippt(() => tippe(k))">{{ schrittKurz(s) }}</button>
        </div>
      </template>
      <TrickFigur v-else :schritte="jetzt.karten" :terme="jetzt.art === 'satz' || !offen ? jetzt.karten.length + 1 : 3" :luecke="offen && jetzt.art === 'luecke' ? jetzt.fehlt : undefined" :hell="jetzt.art === 'luecke' ? jetzt.fehlt! + 1 : undefined" />
      <Teleport to="body"><span v-if="zug?.aktiv" class="tb__karte tb__hand" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ schrittKurz(jetzt.karten[zug.teil]) }}</span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'bauen'" class="st-satz">Rechts siehst du, was mit der Zahl {{ PROBE }} passiert.</p>
          <p v-else-if="a.art === 'luecke'" class="st-satz">Fehlende Zahl: <input v-model="antwort" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10" aria-label="Fehlende Zahl" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <textarea v-else v-model="antwort" class="st-textfeld" rows="3" maxlength="300" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" @input="tipp = ''" />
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
.tb { display: flex; flex-direction: column; gap: 16px; }
.tb__zeilen { display: flex; flex-direction: column; gap: 6px; width: min(100%, 420px); margin: 0 auto; }
.tb__platz { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); align-items: center; gap: 10px; min-height: 58px; box-sizing: border-box; padding: 4px 10px; border: 2px solid var(--aufg-chip-rand); border-radius: 12px; background: var(--st-tafel); font-size: 19px; font-weight: 700; color: var(--aufg-text-leise); }
.tb__platz b { text-align: center; font-size: 22px; font-weight: 800; color: var(--aufg-frage-text); }
.tb__platz--kopf { min-height: 44px; }
.tb__platz--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.tb__leer { font-size: 17px; opacity: 0.7; }
.tb__karte { box-sizing: border-box; min-height: 46px; padding: 4px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-karte); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.tb__karte:disabled { cursor: default; }
.tb__karte--weg { opacity: 0.2; }
.tb__karte--fort { opacity: 0.35; border-style: dashed; }
.tb__hand { position: fixed; left: 0; top: 0; z-index: 60; display: grid; place-items: center; pointer-events: none; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.tb__vorrat { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding-top: 14px; border-top: 1px solid var(--aufg-chip-rand); }
@media (max-width: 760px) { .tb { gap: 12px; } .tb__platz { min-height: 54px; } .tb__karte { font-size: 17px; padding: 4px 3px; } }
</style>
