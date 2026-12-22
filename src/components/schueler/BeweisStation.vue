<script setup lang="ts">
/* Stationen von Schritt 4 «Stimmt das immer?» (Lektion «Rechtecke und Zahlentricks»): Behauptungen mit eigenen Zahlen testen, Kugeln gerecht verteilen, Terme in Fächer ziehen, einen Beweis ordnen. Dazu Fragen mit Term, Zahl, Auswahl und Satz. */
import { computed, ref, watch } from 'vue'
import { fachVon, FAECHER, testen, TEST_MAX, type Beweis, type BeweisBild } from '../../api/lernenL5Beweis'
import { klammerFaktor, standTerm } from '../../api/lernenL5'
import { istKurzerTerm, termGleich, termWert } from '../../api/termPruefen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import BeutelBild from './BeutelBild.vue'
import ReihenFigur from './ReihenFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Beweis; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const d = props.daten, aufgaben = d.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => { eingabe.value = ''; wahl.value = -1; hand.value = -1 } })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => d.rede, rede)
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
const offen = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const bild = computed(() => jetzt.value.bild)

const eingabe = ref(f.z('eingabe', ''))
const wahl = ref(f.z('wahl', -1))
/** Kugel (Reihe) oder Karte, die nach dem Antippen auf ihr Ziel wartet */
const hand = ref(-1)
/** Zustand des Bildes: Tests, Kugeln je Reihe, Fach je Term oder Karte je Zeile. Er bleibt, solange die nächste Aufgabe dasselbe Bild hat */
const leer = (b: BeweisBild) => (b.art === 'reihen' ? b.teile.map((t) => t.b) : b.art === 'faecher' ? b.terme.map(() => -1) : b.art === 'karten' ? b.karten.map(() => -1) : [])
const lage = ref<number[]>(f.z('lage', leer(bild.value)))
watch(bild, (neu, alt) => { if (JSON.stringify(neu) !== JSON.stringify(alt)) lage.value = leer(neu) })
/** Das Bildfeld wird nie kleiner, damit beim Wechsel nichts springt */
const feld = ref<HTMLElement | null>(null)
const hoehe = ref(0)
watch(nr, () => { hoehe.value = Math.max(hoehe.value, feld.value?.offsetHeight ?? 0) })

const legt = computed(() => offen.value && (bild.value.art === 'reihen' || jetzt.value.art === 'sortieren' || jetzt.value.art === 'ordnen'))
function fallen(teil: number, ziel: string | null) {
  hand.value = -1
  if (ziel === null || !legt.value) return
  const neu = [...lage.value], z = Number(ziel)
  if (bild.value.art === 'reihen') { if (z < 0 || z === teil || neu[teil] < 1) return; neu[teil] -= 1; neu[z] += 1 }
  else if (bild.value.art === 'faecher') neu[teil] = z
  else {
    /* Karten: Zeile z bekommt die Karte. Liegt dort schon eine, tauschen die beiden */
    const alt = neu.indexOf(teil)
    if (z < 0) { if (alt >= 0) neu[alt] = -1 } else { if (alt >= 0) neu[alt] = neu[z]; neu[z] = teil }
  }
  lage.value = neu; tipp.value = ''
}
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => legt.value, fallen })
const tippeKugel = (i: number) => getippt(() => { if (!legt.value) return; if (hand.value >= 0 && hand.value !== i) fallen(hand.value, String(i)); else hand.value = hand.value === i ? -1 : i })
const tippeReihe = (i: number) => { if (hand.value >= 0) fallen(hand.value, String(i)) }
/** Term antippen, dann das Fach antippen */
const tippeTerm = (i: number) => getippt(() => { if (legt.value) hand.value = hand.value === i ? -1 : i })
/** Beweiskarte antippen: Sie geht in die erste leere Zeile oder zurück */
const tippeKarte = (k: number) => getippt(() => { if (!legt.value) return; const p = lage.value.indexOf(-1); if (lage.value.includes(k)) fallen(k, '-1'); else if (p >= 0) fallen(k, String(p)) })

/* Behauptungen testen */
const NOETIG = 3
const tests = computed(() => { const b = bild.value; return b.art === 'tests' ? lage.value.map((n) => ({ n, ...testen(b.b, n) })) : [] })
const sicht = computed(() => tests.value.slice(-5))
const immer = computed(() => { const b = bild.value; return b.art === 'tests' && Array.from({ length: TEST_MAX }, (_, i) => i + 1).every((n) => testen(b.b, n).ok) })
function teste() {
  const n = Number(eingabe.value.trim()), b = bild.value
  if (!offen.value || b.art !== 'tests' || eingabe.value.trim() === '') return
  if (!Number.isInteger(n) || n < 1 || n > TEST_MAX) { tipp.value = `Nimm eine ganze Zahl von 1 bis ${TEST_MAX}.`; return }
  if (lage.value.includes(n)) { tipp.value = 'Diese Zahl hast du schon getestet.'; return }
  lage.value = [...lage.value, n]; eingabe.value = ''; tipp.value = ''
  if (!testen(b.b, n).ok) f.richtig()
}

const kannPruefen = computed(() => {
  if (!offen.value) return false
  switch (jetzt.value.art) {
    case 'testen': return lage.value.length >= NOETIG
    case 'verteilen': return true
    case 'sortieren': case 'ordnen': return lage.value.every((x) => x >= 0)
    case 'wahl': return wahl.value >= 0
    default: return eingabe.value.trim() !== ''
  }
})
function loesen() {
  const a = jetzt.value, b = bild.value
  if (a.art === 'testen' && b.art === 'tests') {
    if (immer.value) { for (const n of [1, 2, 10]) if (!lage.value.includes(n)) lage.value.push(n) }
    else { let n = 1; while (testen(b.b, n).ok) n += 1; if (ausgang.value[nr.value] === 'offen') eingabe.value = String(n); else lage.value.push(n) }
  } else if (a.art === 'verteilen') lage.value = lage.value.map(() => lage.value.reduce((x, y) => x + y, 0) / lage.value.length)
  else if (a.art === 'sortieren' && b.art === 'faecher') lage.value = b.terme.map(fachVon)
  else if (a.art === 'ordnen' && b.art === 'karten') lage.value = [...b.loesung]
  else if (a.art === 'wahl') wahl.value = a.antworten!.findIndex((x) => x.richtig)
  else if (a.art === 'eigen') { let k = 11; while (schonDa(`2n+${k}`)) k += 2; eingabe.value = `2n+${k}` }
  else eingabe.value = a.art === 'satz' ? a.danach.replace('Zum Vergleichen: ', '') : a.richtig!
}
const schonDa = (t: string) => { const b = bild.value; return b.art === 'faecher' && b.terme.some((x) => termGleich(t, standTerm(x))) }
function pruefen() {
  const a = jetzt.value, b = bild.value, t = eingabe.value.trim()
  if (a.art === 'testen') { if (offen.value && t !== '') { teste(); return } if (!kannPruefen.value) return; if (immer.value) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (!kannPruefen.value) return
  if (a.art === 'verteilen') { if (new Set(lage.value).size === 1) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (a.art === 'sortieren' && b.art === 'faecher') {
    const i = b.terme.findIndex((x, k) => fachVon(x) !== lage.value[k])
    if (i < 0) { f.richtig(); return }
    const x = b.terme[i]
    f.falsch(`${standTerm(x)} passt noch nicht. Mit n = 1 ist es ${x.a + x.b}, mit n = 2 ist es ${2 * x.a + x.b}.`, loesen); return
  }
  if (a.art === 'ordnen' && b.art === 'karten') {
    const i = b.loesung.findIndex((k, p) => lage.value[p] !== k)
    if (i < 0) f.richtig(); else f.falsch(i === 0 ? 'Der Anfang stimmt noch nicht. Was muss man zuerst festlegen?' : `Die ersten Sätze passen, aber ab Satz ${i + 1} stimmt es noch nicht.`, loesen)
    return
  }
  if (a.art === 'wahl') { const x = a.antworten![wahl.value]; if (x.richtig) f.richtig(); else f.falsch(x.tipp, loesen); return }
  if (a.art === 'satz') { if (t.length < 10) { tipp.value = 'Schreibe einen ganzen Satz.'; return } f.richtig(); return }
  if (a.art === 'zahl') { if (t === a.richtig) f.richtig(); else f.falsch(a.tipp, loesen); return }
  if (a.art === 'eigen') {
    const w = [1, 2, 3, 4, 5].map((n) => termWert(t, n))
    if (w.some((x) => x === null)) { tipp.value = 'Schreibe einen Term mit n.'; return }
    if (new Set(w).size === 1) { tipp.value = 'In deinem Term muss ein n vorkommen.'; return }
    if (schonDa(t)) { tipp.value = 'Dieser Term steht schon oben. Erfinde einen anderen.'; return }
    if (w.every((x) => Number.isInteger(x) && Math.abs(x! % 2) === 1)) f.richtig(); else f.falsch(`Mit n = 1 ist dein Term ${w[0]}, mit n = 2 ist er ${w[1]}.`, loesen)
    return
  }
  const gleich = termGleich(t, a.richtig!)
  if (a.art === 'klammer') { if (gleich && klammerFaktor(t) === klammerFaktor(a.richtig!)) f.richtig(); else if (gleich) tipp.value = 'Der Wert stimmt. Schreibe den Term so, wie es in der Aufgabe steht: Zahl vor der Klammer.'; else f.falsch(a.tipp, loesen); return }
  if (gleich) { if (istKurzerTerm(t)) f.richtig(); else tipp.value = 'Das stimmt, aber schreibe es kürzer und ohne Klammer.'; return }
  f.falsch(a.falsch?.find(([w]) => termGleich(t, w))?.[1] ?? a.tipp, loesen)
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, wahl: wahl.value, lage: lage.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (rede.value < 2) rede.value = 2; if (offen.value) loesen() }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div class="st bw-station">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section ref="feld" class="st-bild bw" :aria-label="d.bildText" :style="{ '--bw-hoehe': bild.art === 'karten' ? '0px' : `${hoehe}px` }" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <template v-if="bild.art === 'tests'">
        <p class="bw__satz">{{ bild.text }}</p>
        <ul class="bw__tests" aria-live="polite">
          <li v-for="k in 5" :key="k" :class="{ 'bw__test--nein': sicht[k - 1] && !sicht[k - 1].ok }"><template v-if="sicht[k - 1]"><span>{{ sicht[k - 1].text }}</span><b>{{ sicht[k - 1].ok ? '✓ stimmt' : '✗ stimmt nicht' }}</b></template></li>
        </ul>
      </template>

      <ReihenFigur v-else-if="bild.art === 'reihen'" :teile="bild.teile" :kugeln="lage" :schiebbar="legt" :hand="hand >= 0 ? hand : zug?.aktiv ? zug.teil : undefined" :ueber="zug?.aktiv ? zug.ueber : null" @greif="greif" @kugel="tippeKugel" @reihe="tippeReihe" />

      <template v-else-if="bild.art === 'faecher'">
        <div class="bw__faecher">
          <div v-for="(name, z) in FAECHER" :key="z" class="bw__fach" :class="{ 'bw__fach--an': zug?.aktiv && zug.ueber === String(z) }" :data-ziel="legt ? z : undefined" @click="hand >= 0 && fallen(hand, String(z))">
            <small>{{ name }}</small>
            <template v-for="(x, i) in bild.terme" :key="i"><button v-if="lage[i] === z" type="button" class="bw__karte" :disabled="!legt" :class="{ 'bw__karte--hand': hand === i, 'bw__karte--fort': zug?.aktiv && zug.teil === i }" @pointerdown="greif($event, i)" @click.stop="tippeTerm(i)">{{ standTerm(x) }}</button></template>
          </div>
        </div>
        <div class="bw__vorrat" :data-ziel="legt ? -1 : undefined">
          <button v-for="(x, i) in bild.terme" :key="i" type="button" class="bw__karte" :disabled="!legt || lage[i] >= 0" :class="{ 'bw__karte--weg': lage[i] >= 0, 'bw__karte--hand': hand === i && lage[i] < 0, 'bw__karte--fort': zug?.aktiv && zug.teil === i }" @pointerdown="greif($event, i)" @click="tippeTerm(i)">{{ standTerm(x) }}</button>
        </div>
      </template>

      <template v-else-if="bild.art === 'karten'">
        <p class="bw__satz">{{ bild.text }}</p>
        <ol class="bw__beweis">
          <li v-for="(k, p) in lage" :key="p" class="bw__platz" :class="{ 'bw__platz--an': zug?.aktiv && zug.ueber === String(p), 'st-wackel': wackeln }" :data-ziel="legt ? p : undefined">
            <span>{{ p + 1 }}</span>
            <button v-if="k >= 0" type="button" class="bw__karte bw__karte--satz" :disabled="!legt" :class="{ 'bw__karte--fort': zug?.aktiv && zug.teil === k }" @pointerdown="greif($event, k)" @click="tippeKarte(k)">{{ bild.karten[k] }}</button>
          </li>
        </ol>
        <div v-if="legt || rede < 2" class="bw__stapel" :data-ziel="legt ? -1 : undefined">
          <button v-for="(s, k) in bild.karten" :key="k" type="button" class="bw__karte bw__karte--satz" :disabled="!legt || lage.includes(k)" :class="{ 'bw__karte--weg': lage.includes(k), 'bw__karte--fort': zug?.aktiv && zug.teil === k }" @pointerdown="greif($event, k)" @click="tippeKarte(k)">{{ s }}</button>
        </div>
      </template>

      <p v-else class="bw__tafel">{{ bild.text }}</p>

      <Teleport to="body"><span v-if="zug?.aktiv" class="bw__hand" :class="{ bw__karte: bild.art !== 'reihen', 'bw__karte--satz': bild.art === 'karten' }" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%)` }" aria-hidden="true"><BeutelBild v-if="bild.art === 'reihen'" :a="0" :b="1" /><template v-else-if="bild.art === 'faecher'">{{ standTerm(bild.terme[zug.teil]) }}</template><template v-else-if="bild.art === 'karten'">{{ bild.karten[zug.teil] }}</template></span></Teleport>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
        <p v-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'testen'" class="st-satz">Zahl: <input v-model="eingabe" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Zahl zum Testen" @input="tipp = ''" @keydown.enter.prevent="teste" /> <button type="button" class="st-knopf" :disabled="eingabe.trim() === ''" @click="teste">Testen</button></p>
          <div v-else-if="a.art === 'wahl'" class="bw__wahl" role="radiogroup" aria-label="Deine Antwort">
            <button v-for="(x, k) in a.antworten" :key="k" type="button" class="bw__antwort" :class="{ 'bw__antwort--an': wahl === k }" role="radio" :aria-checked="wahl === k" @click="wahl = k; tipp = ''">{{ x.text }}</button>
          </div>
          <textarea v-else-if="a.art === 'satz'" v-model="eingabe" class="st-textfeld" rows="4" maxlength="400" placeholder="Schreibe hier deine Begründung." aria-label="Deine Begründung" @input="tipp = ''" />
          <p v-else-if="a.vor" class="st-satz">{{ a.vor }} <input v-model="eingabe" class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" :inputmode="a.art === 'zahl' ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14" aria-label="Antwort" @input="tipp = ''" @keydown.enter.prevent="pruefen" /></p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :class="{ 'st-knopf--zweit': a.art === 'testen' }" :disabled="!kannPruefen" @click="a.art === 'testen' && (eingabe = ''); pruefen()">{{ a.art === 'testen' ? 'Kein Gegenbeispiel' : a.art === 'satz' ? 'Vergleichen' : 'Prüfen' }}</button>
            <button v-if="a.hinweise.length" type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ d.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.bw { display: flex; flex-direction: column; justify-content: center; gap: 14px; box-sizing: border-box; min-height: var(--bw-hoehe); }
.bw__satz { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.4; text-align: center; color: var(--aufg-gold-text); }
.bw__tests { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.bw__tests li { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 42px; box-sizing: border-box; padding: 4px 12px; border: 2px solid var(--aufg-chip-rand); border-radius: 10px; background: var(--st-tafel); font-size: 18px; font-weight: 700; color: var(--aufg-frage-text); }
.bw__tests b { flex: none; font-size: 16px; color: var(--aufg-text-leise); }
.bw__tests .bw__test--nein { border-color: var(--aufg-gold-1); }
.bw__tests .bw__test--nein b { color: var(--aufg-gold-text); }
.bw__faecher { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.bw__fach { display: flex; flex-direction: column; align-items: stretch; gap: 6px; min-height: 196px; box-sizing: border-box; padding: 10px 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); }
.bw__fach small { min-height: 2.5em; font-size: 16px; font-weight: 700; line-height: 1.25; text-align: center; color: var(--aufg-frage-text); }
.bw__fach--an, .bw__platz--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.bw__vorrat { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.bw__karte { box-sizing: border-box; min-height: 46px; padding: 4px 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-karte); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.bw__karte:disabled { cursor: default; }
.bw__karte--satz { width: 100%; font-size: 17px; font-weight: 700; line-height: 1.3; text-align: left; }
.bw__karte--weg { opacity: 0.2; }
.bw__karte--fort { opacity: 0.35; border-style: dashed; }
.bw__karte--hand { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.bw__beweis { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.bw__platz { display: grid; grid-template-columns: 26px minmax(0, 1fr); align-items: center; gap: 6px; min-height: 58px; box-sizing: border-box; padding: 4px 6px; border: 2px solid var(--aufg-chip-rand); border-radius: 12px; background: var(--st-tafel); }
.bw__platz > span { font-size: 18px; font-weight: 800; text-align: center; color: var(--aufg-text-leise); }
.bw__stapel { display: grid; gap: 6px; padding-top: 12px; border-top: 1px solid var(--aufg-chip-rand); }
.bw__tafel { margin: 0; padding: 24px 0; text-align: center; font-size: 38px; font-weight: 800; color: var(--aufg-frage-text); }
.bw__hand { position: fixed; left: 0; top: 0; z-index: 60; --bb-mass: 1.75px; pointer-events: none; }
.bw__hand.bw__karte { display: grid; place-items: center; border-color: var(--aufg-gold-1); box-shadow: var(--knopf-kopf-schatten); }
.bw__wahl { display: flex; flex-direction: column; gap: 10px; }
.bw__antwort { min-height: 50px; padding: 8px 16px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; line-height: 1.35; text-align: left; cursor: pointer; }
.bw__antwort--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
@media (max-width: 760px) { .bw { min-height: 0; } .bw__satz { font-size: 17px; } .bw__tests li { font-size: 15px; padding: 4px 8px; } .bw__tests b { font-size: 14px; } .bw__faecher, .bw__vorrat { gap: 6px; } .bw__fach { padding: 8px 4px; } .bw__fach small { font-size: 14px; } .bw__karte { font-size: 17px; padding: 4px; } .bw__karte--satz { font-size: 15px; padding: 5px 8px; } .bw__tafel { font-size: 28px; } .bw__antwort { font-size: 17px; } }
</style>
