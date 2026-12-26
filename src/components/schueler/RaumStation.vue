<script setup lang="ts">
/* Stationen der 3. Sek, Lektion «Flächen und Körper»: Terme auf die Teile einer Figur legen, eine Höhe oder Seite einstellen und Werte eintragen, Zahlen und Terme eintippen, Behauptungen prüfen.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, nextTick, ref } from 'vue'
import { bereinigeFormelFeld, FERTIG_TIPP, formelFertig, formelStimmt } from '../../api/formelUmstellen'
import { legenTipp, reglerTipp, termTipp, type RaumBilder, type RaumStation } from '../../api/lernenSek3L4'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import RaumFeld from './RaumFeld.vue'
import StationFortschritt from './StationFortschritt.vue'
import TermText from './TermText.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ daten: RaumStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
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
/** Nummer des eingestellten Bildes beim Regler */
const stufe = ref(f.z('stufe', 0))
const werte = ref<string[]>(f.z('werte', []))
/** Platz im Bild → Karte */
const plaetze = ref<Record<number, number>>(f.z('plaetze', {}))
const gewaehlt = ref<number | null>(null)
const feld = ref<HTMLInputElement[]>()
const BUCHSTABEN = 'abcdef'
function leeren() { eingabe.value = ''; stufe.value = 0; werte.value = []; plaetze.value = {}; gewaehlt.value = null }
function anders() { tipp.value = '' }

const bild = computed((): RaumBilder => {
  const a = jetzt.value
  if (a.art === 'regler' && !(gemacht.value && a.geloest)) return a.bilder[stufe.value]
  return gemacht.value ? a.geloest ?? a.bild : a.bild
})
function stelle(x: number) { const a = jetzt.value; if (spielt.value && a.art === 'regler') { stufe.value = Math.min(a.bilder.length - 1, Math.max(0, x)); anders() } }

/* ---------- Karten ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
const platzVon = (k: number) => Object.keys(plaetze.value).map(Number).find((p) => plaetze.value[p] === k)
function lege(k: number, ziel: number | null) {
  const p = { ...plaetze.value }, alt = platzVon(k)
  if (alt !== undefined) delete p[alt]
  if (ziel !== null) p[ziel] = k
  plaetze.value = p; gewaehlt.value = null; anders()
}
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
function tippePlatz(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(i: number) { if (!spielt.value) return; if (gewaehlt.value !== null) lege(gewaehlt.value, i); else lege(plaetze.value[i], null) }
/** «x = 5» bricht nie beim Gleichzeichen um */
const fest = (t: string) => t.replace(/ = /g, '\u00a0=\u00a0')
const kartenText = (k: number) => { const a = jetzt.value; return a.art === 'legen' ? a.karten[k] : '' }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 5); return el.value }
function wertEingeben(k: number, e: Event) { const l = [...werte.value]; l[k] = nurZahl(e); werte.value = l; anders() }
function formelEingeben(e: Event) { const el = e.target as HTMLInputElement; el.value = bereinigeFormelFeld(el.value); eingabe.value = el.value; anders() }
/** Der Knopf π schreibt das Zeichen dort hin, wo der Strich im Feld steht */
function piTippen() {
  const el = feld.value?.[0], p = el?.selectionStart ?? eingabe.value.length, q = el?.selectionEnd ?? p
  eingabe.value = bereinigeFormelFeld(`${eingabe.value.slice(0, p)}π${eingabe.value.slice(q)}`); anders()
  void nextTick(() => { el?.focus(); el?.setSelectionRange(p + 1, p + 1) })
}
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'regler') return (a.tabelle?.bei ?? []).every((_, i) => !!werte.value[i])
  if (a.art === 'werte') return a.karten.every((_, k) => !!werte.value[k])
  if (a.art === 'legen') return a.orte.every((_, i) => plaetze.value[i] !== undefined)
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'regler') { stufe.value = a.ziel !== undefined ? a.ziel - a.von : a.bilder.length - 1; werte.value = (a.tabelle?.werte ?? []).map(String) }
  else if (a.art === 'werte') werte.value = a.karten.map((x) => String(x.richtig))
  else if (a.art === 'legen') plaetze.value = Object.fromEntries(a.richtig.map((x, i) => [i, a.karten.indexOf(x)]))
  else if (a.art !== 'satz') eingabe.value = String(a.richtig)
}
const melde = (t: string | null) => { if (t) f.falsch(t, loesen); else f.richtig() }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'regler') melde(reglerTipp(a, a.von + stufe.value, werte.value))
  else if (a.art === 'wahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.antworten[w].tipp) }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.fallen[w] ?? a.tipp) }
  else if (a.art === 'formel') {
    /* Richtig, aber noch nicht fertig ausgerechnet: ein Hinweis, der nicht als Fehler zählt */
    if (formelStimmt(eingabe.value, a.richtig) && !formelFertig(eingabe.value, a.richtig)) { tipp.value = FERTIG_TIPP; return }
    melde(termTipp(a, eingabe.value))
  }
  else if (a.art === 'legen') melde(legenTipp(a, a.orte.map((_, i) => a.karten[plaetze.value[i]])))
  else if (a.art === 'werte') { const k = a.karten.findIndex((x, i) => Number(werte.value[i]) !== x.richtig); melde(k < 0 ? null : `${a.karten[k].text}: Diese Zahl stimmt noch nicht. ${a.karten[k].fallen[Number(werte.value[k])] ?? 'Setze die Zahlen ein und rechne Schritt für Schritt.'}`) }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, stufe: stufe.value, werte: werte.value, plaetze: plaetze.value }), (s) => emit('stand', s))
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
  <div class="st ra" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }"><TermText :text="t" /></p>
    </div>

    <section class="st-bild ra__bild" :aria-label="daten.bildText">
      <RaumFeld :bild="bild" :orte="jetzt.art === 'legen' && !gemacht ? jetzt.orte : undefined" :class="{ 'st-wackel': wackeln && (jetzt.art === 'legen' || jetzt.art === 'regler') }">
        <template #ort="{ nr: platz }">
          <span class="ra__platz" :class="{ 'ra__platz--ueber': zug?.aktiv && zug.ueber === String(platz), 'ra__platz--bereit': gewaehlt !== null }" :data-ziel="platz" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`${platz + 1}. Platz im Bild`" @click="getippt(() => tippePlatz(platz))" @keydown.enter.self="tippePlatz(platz)">
            <button v-if="plaetze[platz] !== undefined" type="button" class="ra__karte ra__karte--klein" :class="{ 'ra__karte--fort': inHand(plaetze[platz]) }" :disabled="!spielt" @pointerdown="greif($event, plaetze[platz])" @click.stop="getippt(() => tippeKarte(platz))">{{ kartenText(plaetze[platz]) }}</button>
            <template v-else>?</template>
          </span>
        </template>
      </RaumFeld>
      <div v-if="jetzt.art === 'regler' && jetzt.tabelle && rede >= 2" class="ra__tabelle" :class="{ 'st-wackel': wackeln }" :style="{ '--sp': jetzt.tabelle.bei.length }"><b>{{ jetzt.tabelle.kopf }}</b><b v-for="x in jetzt.tabelle.bei" :key="x">{{ x }}</b><b>{{ jetzt.tabelle.zeile }}</b><input v-for="(x, i) in jetzt.tabelle.bei" :key="`e${x}`" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${jetzt.tabelle.zeile} bei ${jetzt.tabelle.kopf} ${x}`" :disabled="!spielt" :value="gemacht ? jetzt.tabelle.werte[i] : werte[i] ?? ''" @input="wertEingeben(i, $event)" @keydown.enter.prevent="pruefen" /></div>
      <div v-if="jetzt.art === 'werte'" class="ra__werte" :class="{ 'st-wackel': wackeln }">
        <label v-for="(x, k) in jetzt.karten" :key="x.text" class="ra__wert"><b>{{ x.text }}</b>
          <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Wert zu ${x.text}`" :disabled="!spielt" :value="gemacht ? x.richtig : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></label>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte"><TermText :text="fest(a.text)" /></p>
        <template v-if="a.art === 'satz'">
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> {{ a.muster }}</p>
              <p class="st-satz">Ist dein Satz ähnlich?</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz st-fest">{{ satz }}</p>
        </template>
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz"><TermText :text="fest(a.danach)" /></p>
        <template v-else-if="i === nr">
          <div v-if="a.art === 'regler'" class="ra__stellen">
            <b>{{ a.name }}: {{ a.von + stufe }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${a.name} kleiner`" :disabled="stufe <= 0" @click="stelle(stufe - 1)">−</button>
            <input class="ra__regler" type="range" :min="a.von" :max="a.von + a.bilder.length - 1" step="1" :value="a.von + stufe" :aria-label="a.name" @input="stelle(Number(($event.target as HTMLInputElement).value) - a.von)" />
            <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${a.name} grösser`" :disabled="stufe >= a.bilder.length - 1" @click="stelle(stufe + 1)">+</button>
          </div>
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <template v-if="a.art === 'formel'">
            <p class="st-satz">{{ a.vor }} <input ref="feld" class="st-eingabe st-eingabe--breit ra__formel" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="eingabe" @input="formelEingeben" @keydown.enter.prevent="pruefen" /><button v-if="a.pi" type="button" class="st-knopf st-knopf--zweit ra__pi" aria-label="π einsetzen" @click="piTippen">π</button></p>
            <p v-if="a.hoch" class="ra__hoch">Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².</p>
          </template>
          <div v-if="a.art === 'wahl'" class="ra__waehlen wahlgruppe" role="radiogroup" :aria-label="a.text"><button v-for="(x, k) in a.antworten" :key="k" type="button" class="wahlknopf wahlknopf--feld ra__antwort" :class="[`wahlknopf--${BUCHSTABEN[k]}`, { 'wahlknopf--an': eingabe === String(k) }]" role="radio" :aria-checked="eingabe === String(k)" @click="eingabe = String(k); anders()"><small class="wahlknopf__nr">{{ BUCHSTABEN[k].toUpperCase() }}</small><span>{{ x.text }}</span></button></div>
          <div v-if="a.art === 'legen'" class="ra__vorrat" role="group" aria-label="Karten">
            <button v-for="(_, k) in a.karten" v-show="platzVon(k) === undefined" :key="k" type="button" class="ra__karte" :class="{ 'ra__karte--fort': inHand(k), 'ra__karte--an': gewaehlt === k }" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ kartenText(k) }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis"><TermText :text="hinweisText" /></p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp"><TermText :text="tipp" /></p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <Teleport to="body"><span v-if="zug?.aktiv" class="ra__karte ra__hand" :style="{ ...handStil(zug), width: `${zug.breite}px`, minHeight: `${zug.hoehe}px` }" aria-hidden="true">{{ kartenText(zug.teil) }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ra__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 340px; box-sizing: border-box; }
.ra__stellen { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; font-size: 21px; color: var(--aufg-frage-text); }
.ra__stellen b { min-width: 104px; white-space: nowrap; }
.ra__stellen .st-knopf { flex: none; min-width: 50px; height: 46px; padding: 0; }
.ra__regler { flex: 1 1 0; width: 0; min-width: 0; max-width: 340px; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.ra__waehlen { display: grid; gap: 12px; margin-bottom: 16px; }
.ra__antwort { min-height: 54px; padding: 6px 12px; font: inherit; font-weight: 800; font-size: 20px; line-height: 1.25; }
.ra__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; min-height: 58px; margin-bottom: 14px; }
.ra__karte { box-sizing: border-box; display: grid; place-items: center; min-width: 86px; min-height: 58px; padding: 4px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; }
.ra__karte--klein { min-width: 66px; min-height: 42px; padding: 0 6px; font-size: 20px; }
.ra__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ra__karte--fort { opacity: 0.25; border-style: dashed; }
.ra__hand { position: fixed; left: 0; top: 0; z-index: 1000; pointer-events: none; border-color: var(--aufg-gold-1); }
.ra__platz { box-sizing: border-box; display: grid; place-items: center; min-width: 70px; min-height: 46px; border: 2px dashed var(--aufg-frage-text); border-radius: 10px; background: color-mix(in srgb, var(--st-tafel) 45%, transparent); font-size: 21px; font-weight: 800; color: var(--aufg-frage-text); }
.ra__platz--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.ra__platz--ueber { border-color: var(--aufg-gold-1); background: var(--st-tafel); }
.ra__werte { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 26px; }
.ra__wert { display: flex; align-items: center; gap: 10px; font-size: 21px; color: var(--aufg-frage-text); }
.ra__wert .st-eingabe { width: 96px; height: 46px; }
.ra__tabelle { display: grid; grid-template-columns: auto repeat(var(--sp), 76px); align-items: center; justify-items: center; gap: 6px 12px; font-size: 20px; color: var(--aufg-frage-text); }
.ra__tabelle .st-eingabe { width: 76px; height: 42px; }
.ra__formel { width: 210px; }
.ra__pi { min-width: 50px; height: 50px; margin-left: 10px; padding: 0; font-size: 24px; vertical-align: middle; }
.ra__hoch { margin: -4px 0 14px; font-size: 16px; line-height: 1.4; text-align: center; color: var(--aufg-frage-text); }
@media (max-width: 760px) {
  .ra__bild { min-height: 230px; gap: 10px; }
  .ra__karte { min-width: 66px; min-height: 50px; padding: 4px 8px; font-size: 20px; }
  .ra__karte--klein { min-width: 48px; min-height: 36px; padding: 0 4px; font-size: 17px; }
  .ra__platz { min-width: 50px; min-height: 38px; }
  .ra__tabelle { grid-template-columns: auto repeat(var(--sp), minmax(42px, 60px)); gap: 6px 4px; max-width: 100%; font-size: 14px; }
  .ra__tabelle .st-eingabe { width: 100%; min-width: 0; padding-inline: 0; font-size: 17px; }
  .ra__wert { font-size: 19px; }
  .ra__stellen { flex-wrap: wrap; gap: 8px; font-size: 19px; }
  .ra__regler { order: 1; flex: 1 0 100%; width: 100%; max-width: none; }
  .ra__stellen .st-knopf { min-width: 44px; }
  .ra__formel { width: 160px; }
}
</style>
