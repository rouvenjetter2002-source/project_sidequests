<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Klammern und binomische Formeln», Schritt 2 (Klammer mal Klammer), 3 (Klammer im Quadrat) und 4 (Formeln geschickt nutzen): Karten in vier Felder legen, Teile von zwei Klammern verbinden,
   Flächen zu Rechtecken ordnen, beide Seiten eines Rechtecks einstellen, Terme mit und ohne Klammern schreiben, eine Zeile antippen, n einstellen und eine Tabelle ausfüllen, Streifen umlegen oder wegnehmen, mit runden Zahlen rechnen. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { malText, seite, vierTeile, type FelderBild } from '../../api/felder'
import { bildBeiSeiten, flaechenTipp, klammernTipp, produktTipp, produktVon, teileVon, term, zahlenTipp, type FelderBilder, type FelderStation } from '../../api/lernenSek2L5Klammer'
import { eckeBild, kopfLoesung, kopfReihen, kopfTipp, type StreifenBild } from '../../api/lernenSek2L5Formeln'
import { hoch2, N_MAX, N_MIN, nurQuadrate, termTipp, unterschiedTipp, wertBild } from '../../api/lernenSek2L5Quadrat'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import BogenFeld from './BogenFeld.vue'
import { useEinstieg } from './einstieg'
import FaktorFeld from './FaktorFeld.vue'
import FormelFeld from './FormelFeld.vue'
import StationFortschritt from './StationFortschritt.vue'
import VierFeld from './VierFeld.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ daten: FelderStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const HOCHZAHL = 'Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².'
const SEITE_MAX = 12, SEITE_MIN = -9, VIER = ['00', '01', '10', '11']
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
/** Feld oder Rechteck → Karte */
const liegt = ref<Record<string, number>>(f.z('liegt', {}))
/** Verbindung «01» → eingetipptes Produkt */
const produkte = ref<Record<string, string>>(f.z('produkte', {}))
/** Eingestellte Zahlen in Länge und Breite */
const seiten = ref<[number, number]>(f.z('seiten', [1, 1]))
/** Das Quadrat wächst: eingestelltes n, schon gesehene n und die Unterschiede in der Tabelle */
const nWert = ref(f.z('nWert', N_MIN))
const gesehen = ref<number[]>(f.z('gesehen', [N_MIN]))
const zellen = ref<Record<number, string>>(f.z('zellen', {}))
/** Streifen umlegen: Hier liegt er. Ecke doppelt weg: Diese Streifen sind weg. Im Kopf: Zahlen in den Feldern */
const ort = ref<StreifenBild['ort']>(f.z('ort', 'ende'))
const weg = ref<[boolean, boolean]>(f.z('weg', [false, false]))
const kopf = ref<string[]>(f.z('kopf', []))
/** Angetippte Karte («k2») oder angetippter Teil einer Klammer («0-1») */
const gewaehlt = ref<string | null>(null)
function leeren() { eingabe.value = ''; liegt.value = {}; produkte.value = {}; seiten.value = [1, 1]; gewaehlt.value = null; nWert.value = N_MIN; gesehen.value = [N_MIN]; zellen.value = {}; ort.value = 'ende'; weg.value = [false, false]; kopf.value = [] }
function anders() { tipp.value = '' }
const karten = computed(() => { const a = jetzt.value; return a.art === 'legen' || a.art === 'zuordnen' ? a.karten : [] })
const bild = computed((): FelderBilder => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  if (a.art === 'legen') return { ...(a.bild as FelderBild), felder: [0, 1, 2, 3].map((i) => (a.fest?.includes(i) ? (a.bild as FelderBild).felder![i] : karten.value[liegt.value[i]]?.text ?? '')) as FelderBild['felder'] }
  if (a.art === 'wachsen') return wertBild(a.q, nWert.value)
  if (a.art === 'umlegen') return { ...(a.bild as StreifenBild), ort: ort.value }
  if (a.art === 'weg') return eckeBild(a.L, a.b, weg.value)
  if (a.art === 'seiten') return bildBeiSeiten(a.bild as FelderBild, ...seiten.value)
  return a.bild
})

/* ---------- Karten und Teile ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => spielt.value, fallen: (t, ziel) => (t === 'streifen' ? legeStreifen(ziel ?? 'ende') : t[0] === 'k' ? lege(Number(t.slice(1)), ziel) : ziel && verbinde(t, ziel)) })
const legeStreifen = (z: string) => { if (spielt.value) { ort.value = z as StreifenBild['ort']; anders() } }
function nimmWeg(i: number) { if (!spielt.value) return; weg.value = [i === 0 || weg.value[0], i === 1 || weg.value[1]]; anders() }
const istFest = (ziel: string | null) => { const a = jetzt.value; return a.art === 'legen' && ziel !== null && !!a.fest?.includes(Number(ziel)) }
function lege(k: number, ziel: string | null) {
  if (istFest(ziel)) ziel = null
  const p = Object.fromEntries(Object.entries(liegt.value).filter(([, x]) => x !== k))
  if (ziel !== null) p[ziel] = k
  liegt.value = p; gewaehlt.value = null; anders()
}
const daheim = (k: number) => !Object.values(liegt.value).includes(k)
/** Ein Feld antippen: gewählte Karte hinlegen, sonst die liegende Karte zurücknehmen */
function tippeFeld(ziel: string) {
  if (!spielt.value || istFest(ziel)) return
  if (gewaehlt.value?.[0] === 'k') lege(Number(gewaehlt.value.slice(1)), ziel)
  else if (liegt.value[ziel] !== undefined) lege(liegt.value[ziel], null)
}
function tippeKarte(k: number) { if (spielt.value) gewaehlt.value = gewaehlt.value === `k${k}` ? null : `k${k}` }
/** Zwei Teile verbinden: einer aus der ersten, einer aus der zweiten Klammer */
function verbinde(s: string, t: string) {
  gewaehlt.value = null
  if (s[0] === t[0]) { if (s !== t) tipp.value = 'Verbinde einen Teil der ersten Klammer mit einem Teil der zweiten.'; return }
  const [a, b] = s[0] === '0' ? [s, t] : [t, s], k = a[2] + b[2]
  anders()
  if (produkte.value[k] === undefined) produkte.value = { ...produkte.value, [k]: '' }
}
function tippeTeil(t: string) { if (!spielt.value) return; if (gewaehlt.value && gewaehlt.value !== t) verbinde(gewaehlt.value, t); else gewaehlt.value = gewaehlt.value === t ? null : t }
const zeile = (k: string) => { const a = jetzt.value; if (a.art !== 'verbinden') return ''; const t = teileVon(a); return `${t[0][Number(k[0])]} und ${t[1][Number(k[1])]}:` }
const verbunden = computed(() => VIER.filter((k) => produkte.value[k] !== undefined))
function stelle(i: 0 | 1, d: number) {
  if (!spielt.value) return
  const s: [number, number] = [...seiten.value]
  s[i] += d; if (s[i] === 0) s[i] += d
  seiten.value = s; anders()
}
const amRand = (i: 0 | 1, d: number) => { const a = jetzt.value, x = seiten.value[i] + d; return x > SEITE_MAX || x < (a.art === 'seiten' && a.minus ? SEITE_MIN : 1) }

function stelleN(d: number) {
  if (!spielt.value) return
  nWert.value = Math.min(N_MAX, Math.max(N_MIN, nWert.value + d)); anders()
  if (!gesehen.value.includes(nWert.value)) gesehen.value = [...gesehen.value, nWert.value]
}
const BUCHSTABEN = ['a', 'b', 'c', 'd']

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'seiten') return true
  if (a.art === 'legen') return Object.keys(liegt.value).length === 4 - (a.fest?.length ?? 0)
  if (a.art === 'zuordnen') return Object.keys(liegt.value).length === 3
  if (a.art === 'verbinden') return verbunden.value.length > 0 && verbunden.value.every((k) => produkte.value[k].trim() !== '')
  if (a.art === 'umlegen') return ort.value !== 'ende'
  if (a.art === 'weg') return weg.value[0] && weg.value[1] && eingabe.value !== ''
  if (a.art === 'kopf') return kopfLoesung(a).every((_, i) => kopf.value[i])
  if (a.art === 'wachsen') return a.werte.every((n) => zellen.value[n])
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'legen' || a.art === 'zuordnen') liegt.value = Object.fromEntries(a.karten.flatMap((x, k) => (x.ziel < 0 ? [] : [[x.ziel, k]])))
  else if (a.art === 'verbinden') produkte.value = Object.fromEntries(VIER.map((k) => [k, produktVon(a, Number(k[0]), Number(k[1]))]))
  else if (a.art === 'seiten') seiten.value = [a.p, a.q]
  else if (a.art === 'flaeche') eingabe.value = term(a)
  else if (a.art === 'klammern') eingabe.value = malText(a.L, a.p, a.q)
  else if (a.art === 'wachsen') { gesehen.value = [...a.werte]; nWert.value = a.werte[a.werte.length - 1]; zellen.value = Object.fromEntries(a.werte.map((n) => [n, String(2 * a.q.k * a.q.b * n)])) }
  else if (a.art === 'umlegen') ort.value = 'unten'
  else if (a.art === 'weg') { weg.value = [true, true]; eingabe.value = String(a.richtig) }
  else if (a.art === 'kopf') kopf.value = kopfLoesung(a).map(String)
  else if (a.art === 'zahl' || a.art === 'wahl' || a.art === 'term') eingabe.value = String(a.richtig)
}
function melde(t: { text: string; kurz?: boolean } | null) { if (!t) f.richtig(); else if (t.kurz) tipp.value = t.text; else f.falsch(t.text, loesen) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'legen' || a.art === 'zuordnen') {
    /* Der Tipp gehört zum Feld oder Rechteck, in dem die falsche Karte liegt */
    const ziel = Object.keys(liegt.value).sort().find((z) => a.karten[liegt.value[z]].text !== a.karten.find((x) => x.ziel === Number(z))!.text)
    melde(ziel === undefined ? null : { text: `${a.karten[liegt.value[ziel]].text} passt hier nicht. ${a.karten.find((x) => x.ziel === Number(ziel))!.tipp}` })
  } else if (a.art === 'verbinden') {
    const t = verbunden.value.map((k) => produktTipp(produkte.value[k], a, Number(k[0]), Number(k[1]))).find((x) => x)
    melde(t ? { text: t } : verbunden.value.length < 4 ? { text: 'Das stimmt bis hierher. Es gibt aber noch mehr Verbindungen.', kurz: true } : null)
  } else if (a.art === 'seiten') { const t = zahlenTipp(...seiten.value, a); melde(t ? { text: t } : null) }
  else if (a.art === 'flaeche') melde(flaechenTipp(eingabe.value, a))
  else if (a.art === 'klammern') melde(klammernTipp(eingabe.value, a))
  else if (a.art === 'term') melde(termTipp(eingabe.value, a))
  else if (a.art === 'wahl') { const i = Number(eingabe.value); melde(i === a.richtig ? null : { text: a.tipps[i] }) }
  else if (a.art === 'wachsen') { const t = a.werte.map((n) => unterschiedTipp(Number(zellen.value[n]), n, a.q)).find((x) => x); melde(t ? { text: t } : null) }
  else if (a.art === 'umlegen') melde(ort.value === 'unten' ? null : { text: 'So ist das Rechteck wieder gleich lang wie vorher. Welche Seite ist noch zu kurz?' })
  else if (a.art === 'kopf') melde(kopfTipp(kopf.value.map(Number), a))
  else if (a.art === 'zahl' || a.art === 'weg') { const w = Number(eingabe.value); melde(w === a.richtig ? null : { text: a.fallen[w] ?? a.tipp }) }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, liegt: liegt.value, produkte: produkte.value, seiten: seiten.value, nWert: nWert.value, gesehen: gesehen.value, zellen: zellen.value, ort: ort.value, weg: weg.value, kopf: kopf.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
const handText = computed(() => { const t = zug.value?.teil, a = jetzt.value; if (!t || !zug.value?.aktiv || t === 'streifen') return ''; if (t[0] === 'k') return karten.value[Number(t.slice(1))]?.text ?? ''; return a.art === 'verbinden' ? teileVon(a)[Number(t[0])][Number(t[2])] : '' })
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === `k${k}`
const imRechteck = (i: number) => (gemacht.value ? karten.value.find((x) => x.ziel === i)?.text : karten.value[liegt.value[i]]?.text)
</script>

<template>
  <div class="st fs" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild fs__bild" :class="{ 'st-wackel': wackeln && bild.art !== 'nurTerm' }" :aria-label="daten.bildText">
      <VierFeld v-if="bild.art === 'felder'" :bild="bild" :legen="spielt && jetzt.art === 'legen'" :ueber="zug?.aktiv ? zug.ueber : null" @feld="(i) => getippt(() => tippeFeld(String(i)))" @greif="(e, i) => greif(e, `k${liegt[i]}`)" />
      <FormelFeld v-else-if="bild.art === 'streifen' || bild.art === 'ecke'" :key="dran > 1 ? dran : 0" :bild="bild" :aktiv="spielt && (jetzt.art === 'umlegen' || jetzt.art === 'weg')" :ueber="zug?.aktiv ? zug.ueber : null" :in-hand="!!zug?.aktiv" @greif="(e) => greif(e, 'streifen')" @ziel="(o) => getippt(() => legeStreifen(o))" @weg="nimmWeg" />
      <BogenFeld v-else-if="bild.art === 'bogen'" :key="dran" :bild="bild" :da="jetzt.art === 'verbinden' ? produkte : {}" :aktiv="spielt && jetzt.art === 'verbinden'" :gewaehlt="gewaehlt" :ueber="zug?.aktiv ? zug.ueber : null" @teil="(t) => getippt(() => tippeTeil(t))" @greif="greif" />
      <div v-else-if="bild.art === 'rechtecke'" class="fs__drei">
        <div v-for="([p, q], i) in bild.liste" :key="`${dran}-${i}`" class="fs__rechteck" :class="{ 'fs__rechteck--ueber': zug?.aktiv && zug.ueber === String(i), 'fs__rechteck--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="bild.titel ? `Formel ${bild.titel[i]}` : `Rechteck ${seite(bild.L, p)} lang und ${seite(bild.L, q)} breit`" @click="getippt(() => tippeFeld(String(i)))" @keydown.enter.self="tippeFeld(String(i))">
          <p v-if="bild.titel" class="fs__masse"><span>{{ bild.titel[i].replaceAll(')(', ')\u2060(') }}</span></p>
          <p v-else-if="bild.ohneZeichnung" class="fs__masse"><span>{{ seite(bild.L, p) }} lang</span><span>{{ seite(bild.L, q) }} breit</span></p>
          <VierFeld v-else :bild="{ art: 'felder', L: bild.L, p, q, ...(gemacht ? { felder: vierTeile(bild.L, p, q) } : {}) }" klein />
          <button v-if="imRechteck(i)" type="button" class="fs__karte" :class="{ 'fs__karte--fort': inHand(liegt[i]) }" :disabled="!spielt" @pointerdown="greif($event, `k${liegt[i]}`)" @click.stop="getippt(() => tippeFeld(String(i)))">{{ imRechteck(i) }}</button>
          <span v-else class="fs__leer">?</span>
        </div>
      </div>
      <div v-else-if="bild.art === 'wahl'" class="fs__waehlen wahlgruppe" role="radiogroup" :aria-label="jetzt.text">
        <button v-for="(t, i) in bild.zeilen" :key="`${dran}-${i}`" type="button" class="fs__wahl wahlknopf wahlknopf--feld" :class="[`wahlknopf--${BUCHSTABEN[i]}`, { 'wahlknopf--an': [bild.falsch, bild.richtig].includes(i) || (spielt && jetzt.art === 'wahl' && eingabe === String(i)) }]" role="radio" :aria-checked="eingabe === String(i)" :disabled="!spielt || jetzt.art !== 'wahl'" @click="eingabe = String(i); anders()">
          <small class="wahlknopf__nr">{{ bild.nummern ? i + 1 : BUCHSTABEN[i].toUpperCase() }}</small><span>{{ t.replaceAll(')(', ')\u2060(') }}</span><b v-if="i === bild.falsch || i === bild.richtig" class="fs__zeichen">{{ i === bild.falsch ? '✗' : '✓' }}</b>
        </button>
      </div>
      <FaktorFeld v-else :bild="bild" />
      <div v-if="jetzt.art === 'wachsen' && !gemacht" class="fs__stellen">
        <div class="fs__regler">
          <button type="button" class="st-knopf st-knopf--zweit" aria-label="n kleiner" :disabled="!spielt || nWert <= N_MIN" @click="stelleN(-1)">−</button>
          <span><b>{{ jetzt.q.L }} = {{ nWert }}</b></span>
          <button type="button" class="st-knopf st-knopf--zweit" aria-label="n grösser" :disabled="!spielt || nWert >= N_MAX" @click="stelleN(1)">+</button>
        </div>
      </div>
      <div v-if="jetzt.art === 'seiten' && !gemacht" class="fs__stellen">
        <div v-for="(name, i) in ['Länge', 'Breite']" :key="name" class="fs__regler">
          <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${name} kleiner`" :disabled="!spielt || amRand(i as 0 | 1, -1)" @click="stelle(i as 0 | 1, -1)">−</button>
          <span><small>{{ name }}</small><b>{{ seite(jetzt.L, seiten[i]) }}</b></span>
          <button type="button" class="st-knopf st-knopf--zweit" :aria-label="`${name} grösser`" :disabled="!spielt || amRand(i as 0 | 1, 1)" @click="stelle(i as 0 | 1, 1)">+</button>
        </div>
      </div>
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text.replaceAll(')(', ')\u2060(') }}</p>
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
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ a.danach }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'weg'" class="st-satz">Dazuzählen: <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="So viel zählst du dazu" :disabled="!weg[0] || !weg[1]" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'kopf'" class="fs__kopf">
            <p v-for="(r, j) in kopfReihen(a)" :key="j"><template v-for="(t, m) in r" :key="m"><span v-if="typeof t === 'string'">{{ t }}</span><span v-else-if="t < 0" class="fs__spiegel">{{ kopf[-1 - t] || '?' }}</span><input v-else class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln, 'fs__gross': r.length === 2 || (r[0] === '=' && m === 1) }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Feld ${t + 1}`" :value="kopf[t] ?? ''" @input="kopf[t] = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" /></template></p>
          </div>
          <p v-if="a.art === 'flaeche' || a.art === 'klammern' || a.art === 'term'" class="st-satz">Term: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'verbinden' && verbunden.length" class="fs__produkte">
            <label v-for="k in verbunden" :key="k" class="fs__produkt"><span>{{ zeile(k) }}</span><input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :value="produkte[k]" @input="produkte[k] = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></label>
          </div>
          <p v-if="a.art === 'flaeche' || (a.art === 'term' && a.hochzahl) || (a.art === 'verbinden' && verbunden.includes('00'))" class="fs__klein">{{ HOCHZAHL }}</p>
          <table v-if="a.art === 'wachsen'" class="fs__tabelle">
            <thead><tr><th>{{ a.q.L }}</th><th>{{ hoch2(a.q) }}</th><th>{{ nurQuadrate(a.q) }}</th><th>Unterschied</th></tr></thead>
            <tbody>
              <tr v-for="n in a.werte" :key="n" :class="{ 'fs__reihe--jetzt': n === nWert }">
                <th>{{ n }}</th>
                <td>{{ gesehen.includes(n) ? (a.q.k * n + a.q.b) ** 2 : '?' }}</td>
                <td>{{ gesehen.includes(n) ? (a.q.k * n) ** 2 + a.q.b ** 2 : '?' }}</td>
                <td><input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Unterschied bei ${a.q.L} = ${n}`" :disabled="!gesehen.includes(n)" :value="zellen[n] ?? ''" @input="zellen[n] = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" /></td>
              </tr>
            </tbody>
          </table>
          <div v-if="karten.length" class="fs__karten" role="group" aria-label="Karten">
            <button v-for="(x, k) in karten" :key="k" type="button" class="fs__karte" :class="{ 'fs__karte--fort': !daheim(k) || inHand(k), 'fs__karte--an': gewaehlt === `k${k}` }" :disabled="!daheim(k)" @pointerdown="greif($event, `k${k}`)" @click="getippt(() => tippeKarte(k))">{{ x.text }}</button>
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
    <Teleport to="body"><span v-if="zug?.aktiv && zug.teil === 'streifen'" class="fs__streifen" :style="{ ...handStil(zug), width: `${zug.breite}px`, height: `${zug.hoehe}px` }" aria-hidden="true" /><span v-if="handText" class="fs__karte fs__hand" :style="handStil(zug!)" aria-hidden="true">{{ handText }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.fs__bild { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 330px; box-sizing: border-box; }
.fs__drei { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%; }
.fs__rechteck { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; min-height: 200px; padding: 12px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; outline-offset: 2px; user-select: none; -webkit-user-select: none; }
.fs__rechteck--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.fs__rechteck--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs__masse { display: grid; gap: 6px; margin: auto 0; font-size: 22px; line-height: 1.3; font-weight: 800; text-align: center; color: var(--aufg-frage-text); }
.fs__leer { display: grid; place-items: center; width: 100%; min-height: 48px; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }
.fs__rechteck .fs__karte { width: 100%; }
.fs__karten { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; }
.fs__karte { box-sizing: border-box; display: grid; place-items: center; min-height: 48px; padding: 4px 6px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.fs__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs__karte--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.fs__hand { position: fixed; left: 0; top: 0; z-index: 60; min-width: 74px; pointer-events: none; border-color: var(--aufg-gold-1); }
.fs__streifen { position: fixed; left: 0; top: 0; z-index: 60; box-sizing: border-box; border: 3px solid var(--aufg-gold-1); background: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); pointer-events: none; }
/* Im Kopf: Zerlegen und rechnen */
.fs__kopf { display: grid; gap: 10px; }
.fs__kopf p { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 21px; font-weight: 800; white-space: nowrap; color: var(--aufg-frage-text); }
.fs__kopf .st-eingabe { width: 74px; margin: 0; }
.fs__spiegel { min-width: 22px; text-align: center; color: var(--aufg-gold-text); }
/* Zeilen einer Rechnung oder Terme zum Antippen */
.fs__waehlen { display: grid; gap: 12px; width: min(100%, 400px); }
.fs__wahl { width: 100%; min-height: 54px; padding: 8px 14px; font: inherit; font-size: 21px; white-space: nowrap; }
/* Die Rechnung bleibt lesbar, auch wenn man gerade keine Zeile antippen kann */
.fs__wahl:not(#x):disabled:not(.wahlknopf--an) { opacity: 0.7; }
.fs__zeichen { margin-left: auto; font-size: 26px; line-height: 1; }
.fs__tabelle { width: 100%; border-collapse: collapse; font-size: 19px; font-weight: 700; text-align: center; color: var(--aufg-frage-text); }
.fs__tabelle th, .fs__tabelle td { padding: 3px 6px; border-bottom: 1px solid var(--aufg-gold-rand); }
.fs__tabelle .st-eingabe { width: 84px; margin: 0; }
.fs__reihe--jetzt { background: var(--aufg-gold-hinter); }
.fs__stellen { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 26px; }
.fs__regler { display: flex; align-items: center; gap: 10px; color: var(--aufg-frage-text); }
.fs__regler span { display: grid; min-width: 62px; text-align: center; line-height: 1.2; }
.fs__regler small { font-size: 15px; font-weight: 700; color: var(--aufg-text-leise); }
.fs__regler b { font-size: 22px; }
.fs__regler .st-knopf { min-width: 50px; }
.fs__produkte { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; }
.fs__produkt { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font-size: 19px; font-weight: 700; white-space: nowrap; color: var(--aufg-frage-text); }
.fs__klein { margin: 0; font-size: 16px; line-height: 1.4; color: var(--aufg-text-leise); }
@media (max-width: 760px) {
  .fs__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  /* Schmal: Die Rechtecke liegen untereinander, die Karte steht daneben */
  .fs__drei { grid-template-columns: 1fr; gap: 6px; }
  .fs__rechteck { flex-direction: row; min-height: 0; padding: 4px 8px; }
  .fs__rechteck .vf { width: 122px; flex: none; }
  .fs__rechteck .fs__karte, .fs__leer { width: auto; flex: 1; min-height: 44px; }
  .fs__masse { flex: none; margin: 6px 0; font-size: 17px; text-align: left; }
  .fs__karten { grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 8px; }
  .fs__karte { min-height: 44px; font-size: 17px; }
  .fs__waehlen { gap: 9px; }
  .fs__wahl { min-height: 46px; padding: 5px 10px; font-size: 18px; }
  .fs__kopf p { gap: 4px; font-size: 18px; }
  .fs__kopf .st-eingabe { width: 48px; padding-left: 2px; padding-right: 2px; font-size: 18px; }
  .fs__kopf .fs__gross { width: 62px; }
  .fs__tabelle { font-size: 16px; }
  .fs__tabelle th, .fs__tabelle td { padding: 3px 2px; }
  .fs__tabelle .st-eingabe { width: 64px; }
  .fs__stellen { gap: 6px 12px; }
  .fs__regler { gap: 4px; }
  .fs__regler .st-knopf { min-width: 44px; padding: 0 12px; }
  .fs__produkte { gap: 6px 10px; }
  .fs__produkt { display: grid; justify-content: stretch; gap: 2px; min-width: 0; font-size: 16px; }
  .fs__produkt .st-eingabe { width: 100%; margin: 0; }
}
</style>
