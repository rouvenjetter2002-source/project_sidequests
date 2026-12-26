<script setup lang="ts">
/* Stationen zum Thema «Sätze» (Deutsch): Wörter antippen, einen Satz in Teilsätze trennen, Teilsätze benennen, Karten sortieren oder zu einem Nebensatz legen, wählen und schreiben.
   Der Satz steht immer im Bild. Nach der Lösung leuchten die Personalformen, und die Teilsätze gleiten in eigene Zeilen. Auf schwer schreibt das Kind auch eigene Sätze (keine Note). */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { SatzStation } from '../../api/lernenSaetzeL1'
import { wortStimmt } from '../../api/teilPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import StationFortschritt from './StationFortschritt.vue'
import TeilsatzBild from './TeilsatzBild.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ daten: SatzStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren(), pausen: [1500, 2800] })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const dran = computed(() => Math.min(nr.value, aufgaben.length - 1))
const jetzt = computed(() => aufgaben[dran.value])
/** Die Sätze gelten so lange, bis eine Aufgabe neue bringt */
const redeText = computed(() => aufgaben.slice(0, nr.value + 1).reduce((t, a) => a.rede ?? t, props.daten.rede))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => redeText.value, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[dran.value] !== 'offen')

const eingabe = ref(f.z('eingabe', ''))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Angetippte Wörter oder Grenzen (nach diesem Wort) */
const an = ref<number[]>(f.z('an', []))
/** Karte → Korb, beim Bauen Platz → Karte, beim Benennen Teilsatz → 0 Hauptsatz oder 1 Nebensatz */
const lage = ref<Record<number, number>>(f.z('lage', {}))
const gewaehlt = ref<number | null>(null)
const BUCHSTABEN = 'abcdef'
function leeren() { eingabe.value = ''; satz.value = ''; muster.value = false; an.value = []; lage.value = {}; gewaehlt.value = null }
function anders() { tipp.value = '' }

/* Zuerst steht der Satz ruhig da, dann bewegt er sich: Sonst sähe man die Teilsätze nicht gleiten */
const bewegt = ref(gemacht.value)
let zeit = 0
watch(gemacht, (x) => { window.clearTimeout(zeit); bewegt.value = false; if (x) zeit = window.setTimeout(() => { bewegt.value = true }, 60) })
onBeforeUnmount(() => window.clearTimeout(zeit))

const satzBild = computed(() => (gemacht.value && jetzt.value.bildDanach) || jetzt.value.bild)
const alsSatz = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}.`

/* ---------- Wörter antippen oder darüberwischen ---------- */
let wischt: { an: boolean; zeiger: number } | null = null
function setze(k: number, ein: boolean) {
  if (!spielt.value || an.value.includes(k) === ein) return
  an.value = ein ? [...an.value, k].sort((a, b) => a - b) : an.value.filter((x) => x !== k); anders()
}
function wischStart(e: PointerEvent, k: number) {
  if (!spielt.value || (e.pointerType === 'mouse' && e.button !== 0)) return
  wischt = { an: !an.value.includes(k), zeiger: e.pointerId }
  setze(k, wischt.an)
}
function wisch(e: PointerEvent) {
  if (!wischt || e.pointerId !== wischt.zeiger) return
  const k = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-wort]')?.dataset.wort
  if (k !== undefined) setze(Number(k), wischt.an)
}
/** Klick ohne Maus und Finger: Enter oder Leertaste */
function taste(e: MouseEvent, k: number) { if (e.detail === 0) setze(k, !an.value.includes(k)) }

/* ---------- Karten ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
const karten = computed(() => { const a = jetzt.value; return a.art === 'koerbe' ? a.karten.map((x) => x.text) : a.art === 'bauen' ? a.karten : [] })
/** Ganze Sätze stehen untereinander, alle gleich breit */
const langeKarten = computed(() => jetzt.value.art === 'koerbe' && karten.value.some((t) => t.length > 24))
const platzVon = (k: number) => Object.keys(lage.value).map(Number).find((p) => lage.value[p] === k)
const frei = (k: number) => (jetzt.value.art === 'koerbe' ? lage.value[k] === undefined : platzVon(k) === undefined)
function lege(k: number, ziel: number | null) {
  const l = { ...lage.value }
  if (jetzt.value.art === 'koerbe') { if (ziel === null) delete l[k]; else l[k] = ziel }
  else {
    const alt = platzVon(k), da = ziel === null ? undefined : l[ziel]
    if (alt !== undefined) delete l[alt]
    if (ziel !== null) { l[ziel] = k; if (da !== undefined && da !== k && alt !== undefined) l[alt] = da }
  }
  lage.value = l; gewaehlt.value = null; anders()
}
/** Beim Bauen springt eine angetippte Karte auf den nächsten freien Platz, beim Sortieren wählt das Kind danach den Korb */
function tippeKarte(k: number) {
  const a = jetzt.value
  if (!spielt.value) return
  if (a.art === 'bauen') { const p = a.richtig.findIndex((_, i) => lage.value[i] === undefined); if (p >= 0) lege(k, p) }
  else gewaehlt.value = gewaehlt.value === k ? null : k
}
function tippeKorb(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
const imKorb = (i: number) => karten.value.map((_, k) => k).filter((k) => lage.value[k] === i)

/* ---------- Prüfen ---------- */
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'tippen' || a.art === 'schneiden') return an.value.length > 0
  if (a.art === 'koerbe') return a.karten.every((_, k) => lage.value[k] !== undefined)
  if (a.art === 'bauen') return a.richtig.every((_, p) => lage.value[p] !== undefined)
  if (a.art === 'schilder') return a.teile.every((_, k) => lage.value[k] !== undefined)
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'tippen') an.value = [...a.richtig]
  else if (a.art === 'schneiden') an.value = [...a.grenzen]
  else if (a.art === 'koerbe') lage.value = Object.fromEntries(a.karten.map((x, k) => [k, x.korb]))
  else if (a.art === 'bauen') lage.value = Object.fromEntries(a.richtig.map((x, p) => [p, a.karten.indexOf(x)]))
  else if (a.art === 'schilder') lage.value = Object.fromEntries(a.teile.map((x, k) => [k, x.neben ? 1 : 0]))
  else if (a.art === 'wahl') eingabe.value = String(a.richtig)
  else if (a.art === 'wort') eingabe.value = a.richtig[0]
}
/** Der Tipp zum ersten Fehler, sonst null */
function fehlerTipp(): string | null {
  const a = jetzt.value
  if (a.art === 'tippen' || a.art === 'schneiden') {
    const gut = a.art === 'tippen' ? a.richtig : a.grenzen, zuViel = an.value.find((k) => !gut.includes(k))
    return zuViel !== undefined ? a.tipps[zuViel] : an.value.length < gut.length ? a.fehlt : null
  }
  if (a.art === 'koerbe') return a.karten.find((x, k) => lage.value[k] !== x.korb)?.tipp ?? null
  if (a.art === 'bauen') { const p = a.richtig.findIndex((x, i) => a.karten[lage.value[i]] !== x); return p < 0 ? null : a.tipps[p] }
  if (a.art === 'schilder') return a.teile.find((x, k) => lage.value[k] !== (x.neben ? 1 : 0))?.tipp ?? null
  if (a.art === 'wahl') return Number(eingabe.value) === a.richtig ? null : a.antworten[Number(eingabe.value)].tipp
  if (a.art === 'wort') return a.richtig.some((x) => wortStimmt(eingabe.value, x)) ? null : Object.entries(a.fallen).find(([x]) => wortStimmt(eingabe.value, x))?.[1] ?? a.tipp
  return null
}
function pruefen() {
  if (!kannPruefen.value) return
  const t = fehlerTipp()
  if (t) f.falsch(t, loesen); else f.richtig()
}
function eintippen(e: Event, zahl?: boolean) { const el = e.target as HTMLInputElement; if (zahl) el.value = el.value.replace(/\D/g, '').slice(0, 2); eingabe.value = el.value; anders() }
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, an: an.value, lage: lage.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st sz" @pointermove="schieb($event); wisch($event)" @pointerup="lassLos($event); wischt = null" @pointercancel="lassLos($event); wischt = null">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section v-if="jetzt.art !== 'satz' && (jetzt.bild || jetzt.saetze?.length || jetzt.art === 'koerbe' || jetzt.art === 'bauen' || (jetzt.art === 'wahl' && jetzt.alsSatz))" class="st-bild sz__bild" :aria-label="daten.bildText">
      <p v-for="s in jetzt.saetze" :key="s" class="sz__satz">{{ s }}</p>
      <p v-if="jetzt.art === 'wahl' && jetzt.alsSatz" class="sz__satz">{{ eingabe === '' ? '…' : alsSatz(jetzt.antworten[Number(eingabe)].text) }}</p>
      <template v-if="(jetzt.art === 'tippen' || jetzt.art === 'schneiden') && !gemacht">
        <p class="sz__worte" :class="[`sz__worte--${jetzt.art}`, { 'st-wackel': wackeln }]">
          <template v-for="(w, k) in jetzt.woerter" :key="k">
            <button v-if="jetzt.art === 'tippen'" type="button" class="sz__wort" :class="[`sz__wort--${jetzt.farbe}`, { 'sz__wort--an': an.includes(k) }]" :data-wort="k" :aria-pressed="an.includes(k)" :disabled="!spielt" @pointerdown="wischStart($event, k)" @click="taste($event, k)">{{ w }}</button>
            <span v-else class="sz__stueck">{{ w }}</span>
            <button v-if="jetzt.art === 'schneiden' && k < jetzt.woerter.length - 1" type="button" class="sz__spalt" :class="{ 'sz__spalt--an': an.includes(k) }" :aria-label="`Grenze nach «${w}»`" :aria-pressed="an.includes(k)" :disabled="!spielt" @click="setze(k, !an.includes(k))" />
          </template>
        </p>
      </template>
      <div v-else-if="jetzt.art === 'schilder' && !gemacht" class="sz__teile" :class="{ 'st-wackel': wackeln }">
        <div v-for="(x, k) in jetzt.teile" :key="k" class="sz__teil" role="radiogroup" :aria-label="x.text">
          <p class="sz__teiltext">{{ x.text }}</p>
          <span class="sz__namen wahlgruppe"><button v-for="(name, i) in ['Hauptsatz', 'Nebensatz']" :key="name" type="button" class="wahlknopf sz__name" :class="[`wahlknopf--${BUCHSTABEN[i]}`, { 'wahlknopf--an': lage[k] === i }]" role="radio" :aria-checked="lage[k] === i" :disabled="!spielt" @click="lage = { ...lage, [k]: i }; anders()">{{ name }}</button></span>
        </div>
      </div>
      <TeilsatzBild v-else-if="satzBild?.art === 'teilsaetze'" :key="`${dran}${satzBild === jetzt.bild}`" :bild="satzBild" :fertig="bewegt" />
      <div v-if="jetzt.art === 'koerbe'" class="sz__koerbe" :class="{ 'st-wackel': wackeln }">
        <div v-for="(name, i) in jetzt.koerbe" :key="name" class="sz__korb" :class="{ 'sz__korb--ueber': zug?.aktiv && zug.ueber === String(i), 'sz__korb--bereit': gewaehlt !== null, [`sz__korb--f${i}`]: jetzt.farbig }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Korb ${name}`" @click="getippt(() => tippeKorb(i))" @keydown.enter.self="tippeKorb(i)">
          <b class="sz__korbname">{{ name }}</b>
          <button v-for="k in imKorb(i)" :key="k" type="button" class="sz__karte sz__karte--klein" :class="{ 'sz__karte--fort': inHand(k) }" :disabled="!spielt" @pointerdown="greif($event, k)" @click.stop="getippt(() => (gewaehlt === null ? lege(k, null) : tippeKorb(i)))">{{ karten[k] }}</button>
        </div>
      </div>
      <p v-if="jetzt.art === 'bauen'" class="sz__bau" :class="{ 'st-wackel': wackeln }">
        <span>{{ jetzt.vor }}</span>
        <span v-for="(_, p) in jetzt.richtig" :key="p" class="sz__platz" :class="{ 'sz__platz--ueber': zug?.aktiv && zug.ueber === String(p), 'sz__platz--voll': lage[p] !== undefined }" :data-ziel="p">
          <button v-if="lage[p] !== undefined" type="button" class="sz__karte sz__karte--klein" :class="{ 'sz__karte--fort': inHand(lage[p]), 'sz__karte--verb': gemacht && p === jetzt.richtig.length - 1 }" :disabled="!spielt" @pointerdown="greif($event, lage[p])" @click="getippt(() => lege(lage[p], null))">{{ karten[lage[p]] }}</button>
        </span>
      </p>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <template v-if="a.art === 'satz'">
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier." aria-label="Dein Satz" />
            <div v-if="!muster" class="st-knoepfe">
              <button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button>
              <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
            </div>
            <template v-else>
              <p class="st-meldung"><b>Ein Beispiel:</b> {{ a.muster }}</p>
              <p class="st-satz">Ist dein Text ähnlich gebaut?</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz">{{ satz }}</p>
        </template>
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'wort'" class="st-satz sz__schreiben" :class="{ 'sz__schreiben--breit': a.breit }">{{ a.vor }} <input class="st-eingabe" :class="{ 'st-eingabe--gross': !a.zahl, 'st-eingabe--falsch': wackeln }" type="text" :inputmode="a.zahl ? 'numeric' : 'text'" :maxlength="a.breit ? 120 : 30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" :aria-label="a.zahl ? 'Deine Zahl' : a.breit ? 'Der Rest des Satzes' : 'Dein Wort'" :value="eingabe" @input="eintippen($event, a.zahl)" @keydown.enter.prevent="pruefen" /> {{ a.breit ? '' : a.nach }}</p>
          <div v-if="a.art === 'wahl'" class="sz__waehlen wahlgruppe" role="radiogroup" :aria-label="a.text"><button v-for="(x, k) in a.antworten" :key="k" type="button" class="wahlknopf wahlknopf--feld sz__antwort" :class="[`wahlknopf--${BUCHSTABEN[k]}`, { 'wahlknopf--an': eingabe === String(k) }]" role="radio" :aria-checked="eingabe === String(k)" @click="eingabe = String(k); anders()"><small class="wahlknopf__nr">{{ BUCHSTABEN[k].toUpperCase() }}</small><span>{{ x.text }}</span></button></div>
          <div v-if="karten.length" class="sz__vorrat" role="group" aria-label="Karten">
            <button v-for="(t, k) in karten" v-show="frei(k)" :key="k" type="button" class="sz__karte" :class="{ 'sz__karte--fort': inHand(k), 'sz__karte--an': gewaehlt === k, 'sz__karte--lang': langeKarten }" @pointerdown="greif($event, k)" @click="getippt(() => tippeKarte(k))">{{ t }}</button>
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
    <Teleport to="body"><span v-if="zug?.aktiv" class="sz__karte sz__hand" :style="{ ...handStil(zug), width: `${zug.breite}px`, minHeight: `${zug.hoehe}px` }" aria-hidden="true">{{ karten[zug.teil] }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.sz__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 260px; box-sizing: border-box; color: var(--aufg-frage-text); }
.sz__satz { margin: 0; max-width: 34em; font-size: 20px; line-height: 1.45; text-align: center; }
.sz__worte { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 4px; margin: 0; font-size: 21px; line-height: 1.3; }
.sz__worte--schneiden { gap: 10px 0; }
.sz__wort { min-height: 42px; padding: 4px 8px; border: 2px solid transparent; border-radius: 9px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-weight: 600; cursor: pointer; touch-action: none; }
.sz__wort:disabled { cursor: default; }
.sz__wort--an { background: var(--verb-personalform); color: var(--aufg-knopf-text); font-weight: 800; }
.sz__wort--an.sz__wort--haupt { background: var(--satz-haupt); }
.sz__wort--an.sz__wort--neben { background: var(--satz-neben); }
.sz__stueck { padding: 6px 0; }
/* Der Spalt zwischen zwei Wörtern: eine feine Linie, angetippt wird sie zur goldenen Grenze */
.sz__spalt { position: relative; width: 24px; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; }
.sz__spalt::before { content: ''; position: absolute; left: 50%; top: 9px; bottom: 9px; width: 0; border-left: 2px dotted var(--aufg-text-klein); transform: translateX(-50%); }
.sz__spalt:not(:disabled):hover::before { border-left-color: var(--aufg-gold-1); }
.sz__spalt--an::before { top: 0; bottom: 0; border-left: 5px solid var(--aufg-gold-1); border-radius: 3px; }
.sz__teile { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; width: 100%; }
.sz__teil { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 10px 14px; border-radius: 12px; background: var(--st-tafel); }
.sz__teiltext { flex: 1 1 220px; margin: 0; font-size: 20px; line-height: 1.35; }
.sz__namen { display: flex; gap: 10px; }
.sz__name { min-height: 44px; padding: 4px 14px; font: inherit; font-size: 17px; }
.sz__koerbe { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: 100%; flex: 1 1 auto; }
.sz__korb { display: flex; flex-direction: column; align-items: stretch; gap: 8px; min-height: 190px; padding: 12px; box-sizing: border-box; border: 2px dashed var(--aufg-chip-rand); border-radius: 14px; background: var(--st-tafel); }
.sz__korb--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.sz__korb--ueber { border-style: solid; border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.sz__korbname { font-size: 18px; line-height: 1.25; text-align: center; color: var(--aufg-gold-text); }
.sz__korb--f0 .sz__korbname { color: var(--satz-haupt); }
.sz__korb--f1 .sz__korbname { color: var(--satz-neben); }
.sz__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; min-height: 56px; margin-bottom: 14px; }
.sz__karte { box-sizing: border-box; min-height: 48px; padding: 8px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-karte); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; line-height: 1.3; text-align: left; cursor: grab; touch-action: none; }
.sz__karte--lang { flex: 1 1 100%; }
.sz__karte--klein { min-height: 40px; padding: 6px 10px; font-size: 17px; }
.sz__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.sz__karte--fort { opacity: 0.25; border-style: dashed; }
.sz__karte--verb { background: var(--verb-personalform); color: var(--aufg-knopf-text); }
.sz__hand { position: fixed; left: 0; top: 0; z-index: 1000; pointer-events: none; border-color: var(--aufg-gold-1); }
.sz__bau { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px 8px; margin: 0; font-size: 20px; }
.sz__platz { display: inline-grid; place-items: center; min-width: 84px; min-height: 46px; box-sizing: border-box; border: 2px dashed var(--aufg-frage-text); border-radius: 10px; }
.sz__platz--voll { border-color: transparent; }
.sz__platz--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.sz__waehlen { display: grid; gap: 12px; margin-bottom: 16px; }
.sz__antwort { min-height: 54px; padding: 6px 12px; font: inherit; font-weight: 800; font-size: 19px; line-height: 1.25; }
.sz__schreiben--breit .st-eingabe { display: block; width: 100%; margin: 10px 0 0; padding: 0 12px; box-sizing: border-box; font-size: 20px; text-align: left; }
@media (max-width: 760px) {
  .sz__bild { min-height: 210px; gap: 10px; }
  .sz__satz { font-size: 18px; }
  .sz__worte { gap: 6px 3px; font-size: 18px; }
  .sz__wort { min-height: 40px; padding: 4px 6px; }
  .sz__spalt { width: 20px; }
  .sz__teiltext { flex-basis: 100%; font-size: 18px; }
  .sz__namen { width: 100%; }
  .sz__teil { padding: 10px; }
  .sz__name { flex: 1 1 0; min-width: 0; padding: 4px 6px; font-size: 16px; }
  .sz__koerbe { gap: 8px; }
  .sz__korb { padding: 8px; }
  .sz__korbname { font-size: 16px; }
  /* Auf dem Handy stehen die Körbe untereinander: So bleiben Namen und Sätze lesbar */
  .sz__koerbe { grid-template-columns: 1fr; }
  .sz__korb { min-height: 92px; }
  .sz__karte { font-size: 17px; padding: 7px 11px; }
  .sz__karte--lang { flex: 1 1 100%; }
.sz__karte--klein { font-size: 15px; padding: 5px 7px; }
  .sz__bau { font-size: 18px; }
  .sz__platz { min-width: 66px; }
}
</style>
