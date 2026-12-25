<script setup lang="ts">
/* Stationen der 3. Sek, Lektion «Terme mit Brüchen». Schritt 1 (Zahlen einsetzen): ein Band einstellen, schneiden und färben, einen Term auf zwei Wegen rechnen,
   Karten auf zwei Felder verteilen und mit einer Zahl nachprüfen, n so einstellen, dass das Ergebnis stimmt.
   Schritt 2 (Kürzen): Stücke zusammenkleben, die grösste Zahl zum Teilen suchen, gekürzte Brüche schreiben.
   Schritt 3 (Zusammenfassen): Bänder in gleich grosse Stücke schneiden, die erste gemeinsame Zahl der Reihen antippen, Lücken in einer Rechnung füllen. Schritt 4 (Buchstabe im Nenner): Franken verteilen,
   die verbotene Zahl antippen, gleiche Karten streichen. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bandVon, bruchWert, REGLER, schneidTipp, schritteBild, stellTipp, wegeTipp, wegeWerte, type BandBilder, type BruchStation } from '../../api/lernenSek3L2'
import { groesste, gekuerzt, klebeBild, klebTipp, kText, kuerzBild, kuerzTipp, teilerTipp } from '../../api/lernenSek3L2Kuerzen'
import { frankenTipp, nennerTipp, nGekuerzt, nText, paareVon, strahlBild, streichBild, streichTipp, teilerVon, verboteneZahl, verbotTipp } from '../../api/lernenSek3L2Nenner'
import { ergebnis, nennerVon, normZ, paarBild, reihenTipp, schnittTipp, summenTipp, teilText } from '../../api/lernenSek3L2Zusammen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import BandBild from './BandBild.vue'
import BruchEingabe from './BruchEingabe.vue'
import NennerBild from './NennerBild.vue'
import TermText from './TermText.vue'
import { handStil, useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'

const props = defineProps<{ daten: BruchStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
/** Beim Streichen kann die Zahl schon zerlegt sein */
const startK = (i: number) => { const a = aufgaben[i]; return a?.art === 'streichen' ? a.k ?? 1 : 1 }
const startWert = (i: number) => { const a = aufgaben[i]; return a && (a.art === 'schneiden' || a.art === 'stellen') ? a.start : 1 }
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
/** Eingestellte Zahl für n */
const n = ref(f.z('n', startWert(nr.value)))
/** Das Band: so viele Stücke, diese sind gefärbt */
/** So viele Stücke kleben zusammen, oder durch diese Zahl wird geteilt */
const k = ref(f.z('k', startK(nr.value)))
const stuecke = ref(f.z('stuecke', 1))
const farbig = ref<number[]>(f.z('farbig', []))
const werte = ref<string[]>(f.z('werte', []))
/** Karte → Feld */
const faecher = ref<Record<number, number>>(f.z('faecher', {}))
/** Zahlenstrahl und Reihen: die angetippte Zahl */
const getipptZahl = ref<number | null>(f.z('getipptZahl', null))
/** Gestrichene Karten im Zähler und im Nenner */
const wegZ = ref<number[]>(f.z('wegZ', []))
const wegN = ref<number[]>(f.z('wegN', []))
const karte = ref('')
const gewaehlt = ref<number | null>(null)
const MAX_STUECKE = 6, MAX_KLEBEN = 6, MAX_TEILER = 12, REIHE = 8, BUCHSTABEN = 'abcdef'
function leeren() { eingabe.value = ''; n.value = startWert(nr.value); k.value = startK(nr.value); getipptZahl.value = null; wegZ.value = []; wegN.value = []; karte.value = ''; stuecke.value = 1; farbig.value = []; werte.value = []; faecher.value = {}; gewaehlt.value = null }
function anders() { tipp.value = '' }
const bis = computed(() => { const a = jetzt.value; return a.art === 'schneiden' ? REGLER - a.t.z : REGLER })
const bild = computed((): BandBilder => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  if (a.art === 'schneiden') return bandVon(a.t, n.value, stuecke.value, farbig.value)
  if (a.art === 'stellen') return schritteBild(a.t, n.value, a.ziel)
  if (a.art === 'kleben') return klebeBild(a.t, k.value)
  if (a.art === 'teiler') return kuerzBild(a.t, k.value)
  if (a.art === 'schnitt') return paarBild(a.s, k.value > 1 ? { k: k.value } : {})
  if (a.art === 'franken') return { art: 'franken', geld: a.geld, kinder: k.value }
  if (a.art === 'verboten') return strahlBild(a.t, getipptZahl.value)
  if (a.art === 'streichen') return streichBild(a.t, k.value, { wegZ: wegZ.value, wegN: wegN.value })
  return a.bild
})
function schneide(d: number) { if (spielt.value) { stuecke.value = d; farbig.value = []; anders() } }
function faerbe(i: number, an: boolean) { if (spielt.value) { farbig.value = an ? [...farbig.value, i] : farbig.value.filter((x) => x !== i); anders() } }
const maxK = computed(() => (jetzt.value.art === 'kleben' ? MAX_KLEBEN : MAX_TEILER))
function setzeK(x: number) { if (spielt.value) { wegZ.value = []; wegN.value = []; karte.value = ''; k.value = Math.min(maxK.value, Math.max(1, x)); anders() } }
function stelle(x: number) { if (spielt.value) { n.value = Math.min(bis.value, Math.max(1, x)); anders() } }

function tippeZahl(x: number) { if (spielt.value) { getipptZahl.value = x; anders() } }
/** Zuerst eine Karte auf der einen Seite, dann eine gleiche auf der anderen: Beide fallen weg. Eine gestrichene Karte kommt mit ihrem Partner zurück */
function tippeStreich(seite: 'z' | 'n', i: number) {
  const b = bild.value
  if (!spielt.value || b.art !== 'streichen') return
  anders()
  const weg = seite === 'z' ? wegZ.value : wegN.value, p = weg.indexOf(i)
  if (p >= 0) { wegZ.value = wegZ.value.filter((_, j) => j !== p); wegN.value = wegN.value.filter((_, j) => j !== p); karte.value = ''; return }
  if (!karte.value || karte.value[0] === seite) { karte.value = karte.value === `${seite}${i}` ? '' : `${seite}${i}`; return }
  const j = Number(karte.value.slice(1)), [z, n] = seite === 'z' ? [i, j] : [j, i]
  karte.value = ''
  if (b.zaehler[z] !== b.nenner[n]) { tipp.value = 'Diese zwei Karten sind nicht gleich. Nur gleiche Karten fallen zusammen weg.'; return }
  if (b.zaehler[z] === '1') { tipp.value = 'Eine 1 musst du nicht streichen.'; return }
  wegZ.value = [...wegZ.value, z]; wegN.value = [...wegN.value, n]
}
const hatK = (a: { art: string }) => ['kleben', 'teiler', 'schnitt', 'franken', 'streichen'].includes(a.art)
const kText2 = computed(() => { const a = jetzt.value; return a.art === 'teiler' ? `Teile durch ${k.value}` : a.art === 'schnitt' ? (k.value === 1 ? 'Noch nicht neu geschnitten' : `Je ${k.value} Stücke`) : a.art === 'franken' ? (k.value === 1 ? '1 Kind' : `${k.value} Kinder`) : a.art === 'streichen' ? (k.value === 1 ? 'Nicht zerlegt' : `Zerlegt mit ${k.value}`) : k.value === 1 ? 'Nichts geklebt' : `Immer ${k.value} zusammen` })
/** «3n» in einem Feld eintippen */
function termEingeben(i: number, e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/[^0-9a-zA-Z]/g, '').slice(0, 4); const l = [...werte.value]; l[i] = el.value; werte.value = l; anders() }

/* ---------- Karten ziehen oder antippen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => spielt.value, fallen: (k, ziel) => lege(k, ziel === null ? null : Number(ziel)) })
function lege(k: number, ziel: number | null) {
  const p = { ...faecher.value }
  if (ziel === null) delete p[k]; else p[k] = ziel
  faecher.value = p; gewaehlt.value = null; anders()
}
const inHand = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
const imFach = (i: number) => { const a = jetzt.value; return a.art === 'felder' ? a.karten.map((x, k) => ({ ...x, k })).filter((x) => (gemacht.value ? x.fach : faecher.value[x.k]) === i) : [] }
function tippeFach(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(k: number) { if (!spielt.value) return; if (gewaehlt.value !== null && gewaehlt.value !== k) lege(gewaehlt.value, faecher.value[k]); else lege(k, null) }
const handText = computed(() => { const a = jetzt.value; return zug.value && a.art === 'felder' ? a.karten[zug.value.teil].text : '' })

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
function wertEingeben(k: number, e: Event) { const l = [...werte.value]; l[k] = nurZahl(e); werte.value = l; anders() }
const wegFelder = computed(() => { const a = jetzt.value; return a.art === 'wege' ? wegeWerte(a.t, a.n) : [] })
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'stellen' || a.art === 'teiler') return true
  if (a.art === 'wege') return wegFelder.value.every((_, k) => !!werte.value[k])
  if (a.art === 'werte') return a.karten.every((_, k) => !!werte.value[k])
  if (a.art === 'franken') return a.zahlen.every((_, i) => !!werte.value[i])
  if (a.art === 'luecken') return a.luecken.every((_, i) => !!werte.value[i])
  if (a.art === 'reihen') return getipptZahl.value !== null && a.s.teile.every((_, i) => !!werte.value[i])
  if (a.art === 'verboten') return getipptZahl.value !== null
  if (a.art === 'felder') return Object.keys(faecher.value).length === a.karten.length
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'schneiden') { n.value = a.n; stuecke.value = a.t.d; farbig.value = Array.from({ length: a.t.z ? 1 : a.t.a }, (_, i) => i); eingabe.value = String(bruchWert(a.t, a.n)) }
  else if (a.art === 'stellen') n.value = a.n
  else if (a.art === 'kleben' || a.art === 'teiler' || a.art === 'bruch') { k.value = groesste(a.t); eingabe.value = kText(gekuerzt(a.t)) }
  else if (a.art === 'schnitt' || a.art === 'summe') { k.value = nennerVon(a.s); eingabe.value = ergebnis(a.s) }
  else if (a.art === 'reihen') { const N = nennerVon(a.s); getipptZahl.value = N; werte.value = a.s.teile.map((t) => teilText(a.s.b, (t.c * N) / t.d, 1).split('/')[0]) }
  else if (a.art === 'luecken') werte.value = a.luecken.map((x) => x.richtig)
  else if (a.art === 'franken') { k.value = a.zahlen.at(-1)!; werte.value = a.zahlen.map((x) => String(a.geld / x)) }
  else if (a.art === 'verboten') getipptZahl.value = verboteneZahl(a.t)
  else if (a.art === 'streichen') { k.value = teilerVon(a.t); const b = streichBild(a.t, k.value), p = paareVon(b.zaehler, b.nenner); wegZ.value = p.wegZ; wegN.value = p.wegN; eingabe.value = nText(nGekuerzt(a.t)) }
  else if (a.art === 'nenner') eingabe.value = nText(nGekuerzt(a.t))
  else if (a.art === 'wege') werte.value = wegFelder.value.map(String)
  else if (a.art === 'werte') werte.value = a.karten.map((x) => String(x.richtig))
  else if (a.art === 'felder') faecher.value = Object.fromEntries(a.karten.map((x, k) => [k, x.fach]))
  else if (a.art === 'zahl' || a.art === 'wahl') eingabe.value = String(a.richtig)
}
const melde = (t: string | null) => { if (t) f.falsch(t, loesen); else f.richtig() }
/** «nurKurz»: ein Hinweis, der nicht als Fehler zählt */
const meldeKurz = (t: { text: string; nurKurz?: boolean } | null) => { if (t?.nurKurz) tipp.value = t.text; else melde(t?.text ?? null) }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'schneiden' && n.value !== a.n) tipp.value = schneidTipp(a, n.value, 1, 0, 0) ?? '' /* nur noch nicht eingestellt, kein Fehler */
  else if (a.art === 'schneiden') melde(schneidTipp(a, n.value, stuecke.value, farbig.value.length, Number(eingabe.value)))
  else if (a.art === 'kleben' && k.value === 1) tipp.value = klebTipp(a.t, 1, '') ?? '' /* noch nichts geklebt, kein Fehler */
  else if (a.art === 'kleben') melde(klebTipp(a.t, k.value, eingabe.value))
  else if (a.art === 'teiler') melde(teilerTipp(a.t, k.value))
  else if (a.art === 'bruch') melde(kuerzTipp(a.t, eingabe.value))
  else if (a.art === 'schnitt') meldeKurz(schnittTipp(a.s, k.value, eingabe.value))
  else if (a.art === 'summe') meldeKurz(summenTipp(a.s, eingabe.value))
  else if (a.art === 'reihen') melde(reihenTipp(a.s, getipptZahl.value ?? 0, werte.value))
  else if (a.art === 'luecken') { const i = a.luecken.findIndex((x, j) => normZ(werte.value[j], a.b) !== x.richtig); melde(i < 0 ? null : `«${werte.value[i]}» stimmt noch nicht. ${a.luecken[i].richtig.includes(a.b) && !werte.value[i].includes(a.b) ? `Im Zähler gehört der Buchstabe ${a.b} dazu.` : a.luecken[i].tipp}`) }
  else if (a.art === 'franken') melde(frankenTipp(a.geld, a.zahlen, werte.value.map(Number)))
  else if (a.art === 'verboten') melde(verbotTipp(a.t, getipptZahl.value ?? 0))
  else if (a.art === 'streichen') meldeKurz(streichTipp(a.t, k.value, wegZ.value, wegN.value, eingabe.value))
  else if (a.art === 'nenner') melde(nennerTipp(a.t, eingabe.value))
  else if (a.art === 'stellen') melde(stellTipp(a.t, a.ziel, n.value))
  else if (a.art === 'wege') melde(wegeTipp(a.t, a.n, werte.value.map(Number)))
  else if (a.art === 'wahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.antworten[w].tipp) }
  else if (a.art === 'zahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.fallen[w] ?? a.tipp) }
  else if (a.art === 'felder') { const k = a.karten.findIndex((x, i) => faecher.value[i] !== x.fach); melde(k < 0 ? null : `«${a.karten[k].text}» liegt noch falsch. ${a.karten[k].tipp}`) }
  else if (a.art === 'werte') { const k = a.karten.findIndex((x, i) => Number(werte.value[i]) !== x.richtig); melde(k < 0 ? null : `${a.karten[k].text} stimmt noch nicht. ${a.karten[k].fallen[Number(werte.value[k])] ?? 'Setze die Zahl ein und rechne Schritt für Schritt.'}`) }
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, n: n.value, k: k.value, stuecke: stuecke.value, farbig: farbig.value, werte: werte.value, faecher: faecher.value, getipptZahl: getipptZahl.value, wegZ: wegZ.value, wegN: wegN.value }), (s) => emit('stand', s))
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
  <div class="st br" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }"><TermText :text="t" /></p>
    </div>

    <section class="st-bild br__bild" :aria-label="daten.bildText">
      <div v-if="jetzt.art === 'felder'" class="br__faecher" :class="{ 'st-wackel': wackeln }">
        <div v-for="(name, i) in jetzt.faecher" :key="name" class="br__fach" :class="{ 'br__fach--ueber': zug?.aktiv && zug.ueber === String(i), 'br__fach--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Feld ${name}`" @click="getippt(() => tippeFach(i))" @keydown.enter.self="tippeFach(i)">
          <b class="br__name" :class="{ 'br__name--wort': !name.includes('/') }"><TermText :text="name" /></b>
          <button v-for="x in imFach(i)" :key="x.k" type="button" class="br__karte" :class="{ 'br__karte--fort': inHand(x.k) }" :disabled="!spielt" @pointerdown="greif($event, x.k)" @click.stop="getippt(() => tippeKarte(x.k))"><TermText :text="x.text" /></button>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'werte'" class="br__werte" :class="{ 'st-wackel': wackeln }">
        <label v-for="(x, k) in jetzt.karten" :key="x.text" class="br__wert"><b><TermText :text="x.text" /></b><span>=</span>
          <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Wert von ${x.text}`" :disabled="!spielt" :value="gemacht ? x.richtig : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></label>
      </div>
      <div v-else-if="jetzt.art === 'wege'" class="br__wege" :class="{ 'st-wackel': wackeln }">
        <div v-for="w in 2" :key="w" class="br__weg">
          <b class="br__wegname">{{ w === 1 ? 'Zuerst teilen' : 'Zuerst malnehmen' }}</b>
          <span class="br__zahl">{{ jetzt.n }}</span>
          <template v-for="s in 2" :key="s">
            <i>{{ (w === 1) === (s === 1) ? `: ${jetzt.t.d}` : `⋅ ${jetzt.t.a}` }}<em aria-hidden="true">↓</em></i>
            <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${w}. Weg, ${s}. Ergebnis`" :disabled="!spielt" :value="gemacht ? wegFelder[(w - 1) * 2 + s - 1] : werte[(w - 1) * 2 + s - 1] ?? ''" @input="wertEingeben((w - 1) * 2 + s - 1, $event)" @keydown.enter.prevent="pruefen" />
          </template>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'reihen' && !gemacht" class="br__reihen" :class="{ 'st-wackel': wackeln }">
        <div v-for="(t, i) in jetzt.s.teile" :key="i" class="br__reihe"><b><TermText :text="teilText(jetzt.s.b, t.c, t.d)" /></b>
          <button v-for="x in REIHE" :key="x" type="button" class="br__reihenzahl" :class="{ 'br__reihenzahl--an': getipptZahl === x * t.d }" :aria-pressed="getipptZahl === x * t.d" :disabled="!spielt" @click="tippeZahl(x * t.d)">{{ x * t.d }}</button></div>
      </div>
      <div v-else-if="jetzt.art === 'luecken'" class="br__luecken" :class="{ 'st-wackel': wackeln }">
        <div v-for="(zeile, i) in jetzt.zeilen" :key="i" class="br__rechnung"><template v-for="(g, j) in zeile" :key="j">
          <b v-if="typeof g === 'string'">{{ g }}</b>
          <span v-else class="br__stapel"><template v-for="(x, m) in [g.z, g.n]" :key="m"><i v-if="m" aria-hidden="true" />
            <b v-if="typeof x === 'string'">{{ x }}</b><input v-else class="st-eingabe" type="text" :inputmode="m ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" spellcheck="false" :aria-label="`${m ? 'Nenner' : 'Zähler'} in Zeile ${i + 1}`" :disabled="!spielt" :value="gemacht ? jetzt.luecken[x].richtig : werte[x] ?? ''" @input="termEingeben(x, $event)" @keydown.enter.prevent="pruefen" /></template></span>
        </template></div>
      </div>
      <div v-else-if="jetzt.art === 'franken'" class="br__franken">
        <NennerBild v-if="bild.art === 'franken'" :bild="bild" />
        <div class="br__tabelle" :class="{ 'st-wackel': wackeln }"><b>{{ jetzt.b }}</b><b v-for="x in jetzt.zahlen" :key="x">{{ x }}</b><b><TermText :text="`${jetzt.geld}/${jetzt.b}`" /></b><input v-for="(x, i) in jetzt.zahlen" :key="`e${x}`" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Franken bei ${x} Kindern`" :disabled="!spielt" :value="gemacht ? jetzt.geld / x : werte[i] ?? ''" @input="wertEingeben(i, $event)" @keydown.enter.prevent="pruefen" /></div>
      </div>
      <NennerBild v-else-if="(jetzt.art === 'verboten' || jetzt.art === 'streichen') && (bild.art === 'strahl' || bild.art === 'streichen')" :bild="bild" :greifbar="spielt" :gewaehlt="karte" :class="{ 'st-wackel': wackeln }" @zahl="tippeZahl" @karte="tippeStreich" />
      <BandBild v-else :bild="bild" :greifbar="jetzt.art === 'schneiden' && spielt && stuecke > 1" :class="{ 'st-wackel': wackeln && ['schneiden', 'stellen', 'kleben', 'teiler', 'schnitt'].includes(jetzt.art) }" @faerben="faerbe" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte"><TermText :text="a.text" /></p>
        <template v-if="a.art === 'satz'">
          <template v-if="i === nr && ausgang[i] === 'offen'">
            <textarea v-model="satz" class="st-textfeld" rows="3" maxlength="300" :disabled="muster" placeholder="Schreibe hier einen Satz." aria-label="Dein Satz" />
            <div v-if="!muster" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="satz.trim().length < 12" @click="muster = true">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> <TermText :text="a.muster" /></p>
              <p class="st-satz">Ist dein Satz ähnlich?</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="f.richtig">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="f.richtig">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz st-fest">{{ satz }}</p>
        </template>
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz"><TermText :text="a.danach" /></p>
        <template v-else-if="i === nr">
          <div v-if="a.art === 'schneiden' || a.art === 'stellen'" class="br__stellen">
            <b>n = {{ n }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="n kleiner" :disabled="n <= 1" @click="stelle(n - 1)">−</button>
            <input class="br__regler" type="range" min="1" :max="bis" step="1" :value="n" aria-label="Zahl für n" @input="stelle(Number(($event.target as HTMLInputElement).value))" />
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="n grösser" :disabled="n >= bis" @click="stelle(n + 1)">+</button>
          </div>
          <template v-if="a.art === 'schneiden'">
            <div class="br__stellen br__stellen--stuecke">
              <b>{{ stuecke === 1 ? '1 Stück' : `${stuecke} Stücke` }}</b>
              <button type="button" class="st-knopf st-knopf--zweit" aria-label="Weniger Stücke" :disabled="stuecke <= 1" @click="schneide(stuecke - 1)">−</button>
              <button type="button" class="st-knopf st-knopf--zweit" aria-label="Mehr Stücke" :disabled="stuecke >= MAX_STUECKE" @click="schneide(stuecke + 1)">+</button>
              <span>Zum Färben tippst du Stücke an.</span>
            </div>
            <p class="st-satz">Gefärbt: <input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Länge der gefärbten Stücke" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" /> cm</p>
          </template>
          <div v-if="hatK(a) && !(a.art === 'streichen' && a.k)" class="br__stellen br__stellen--k">
            <b>{{ kText2 }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Zahl kleiner" :disabled="k <= 1" @click="setzeK(k - 1)">−</button>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Zahl grösser" :disabled="k >= maxK" @click="setzeK(k + 1)">+</button>
          </div>
          <div v-if="a.art === 'kleben' || a.art === 'bruch'" class="br__bruch"><span>Gekürzter Bruch:</span><BruchEingabe :key="i" v-model="eingabe" :falsch="wackeln" @update:model-value="anders" @enter="pruefen" /></div>
          <div v-if="a.art === 'schnitt' || a.art === 'summe'" class="br__bruch"><span>Zusammengefasst:</span><BruchEingabe :key="i" v-model="eingabe" :falsch="wackeln" @update:model-value="anders" @enter="pruefen" /></div>
          <div v-if="a.art === 'streichen' || a.art === 'nenner'" class="br__bruch"><span>{{ a.art === 'streichen' ? 'Das bleibt:' : 'Gekürzter Bruch:' }}</span><BruchEingabe :key="i" v-model="eingabe" buchstabe-im-nenner :falsch="wackeln" @update:model-value="anders" @enter="pruefen" /></div>
          <div v-if="a.art === 'reihen'" class="br__neu"><span v-for="(t, j) in a.s.teile" :key="j"><TermText :text="teilText(a.s.b, t.c, t.d)" /> = <span class="br__stapel"><input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :aria-label="`Neuer Zähler vom ${j + 1}. Bruch`" :value="werte[j] ?? ''" @input="termEingeben(j, $event)" @keydown.enter.prevent="pruefen" /><i aria-hidden="true" /><b>{{ getipptZahl ?? '?' }}</b></span></span></div>
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <div v-if="a.art === 'wahl'" class="br__waehlen wahlgruppe" role="radiogroup" :aria-label="a.text"><button v-for="(x, k) in a.antworten" :key="k" type="button" class="wahlknopf wahlknopf--feld br__antwort" :class="[`wahlknopf--${BUCHSTABEN[k]}`, { 'wahlknopf--an': eingabe === String(k) }]" role="radio" :aria-checked="eingabe === String(k)" @click="eingabe = String(k); anders()"><small class="wahlknopf__nr">{{ a.nummern ? k + 1 : BUCHSTABEN[k].toUpperCase() }}</small><span><TermText :text="x.text" /></span></button></div>
          <div v-if="a.art === 'felder'" class="br__vorrat" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" v-show="faecher[k] === undefined" :key="k" type="button" class="br__karte" :class="{ 'br__karte--fort': inHand(k), 'br__karte--an': gewaehlt === k }" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })"><TermText :text="x.text" /></button>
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
    <Teleport to="body"><span v-if="zug?.aktiv" class="br__karte br__hand" :style="{ ...handStil(zug), width: `${zug.breite}px` }" aria-hidden="true"><TermText :text="handText" /></span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.br__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; justify-content: center; min-height: 320px; box-sizing: border-box; }
.br__stellen { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 21px; color: var(--aufg-frage-text); }
.br__stellen b { min-width: 92px; white-space: nowrap; }
.br__stellen .st-knopf { flex: none; min-width: 50px; height: 46px; padding: 0; }
.br__stellen span { font-size: 17px; line-height: 1.3; color: var(--aufg-text-klein); }
.br__stellen--k b { min-width: 192px; }
.br__bruch { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 14px; font-size: 21px; font-weight: 700; color: var(--aufg-frage-text); }
.br__regler { flex: 1 1 0; width: 0; min-width: 0; max-width: 340px; height: 40px; accent-color: var(--aufg-gold-1); cursor: pointer; touch-action: pan-y; }
.br__waehlen { display: grid; gap: 12px; margin-bottom: 16px; }
.br__antwort { min-height: 54px; padding: 6px 12px; font: inherit; font-weight: 800; font-size: 20px; line-height: 1.25; }
.br__faecher { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; }
.br__fach { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 308px; padding: 10px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.br__fach--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.br__fach--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.br__name { display: grid; place-items: center; min-height: 56px; font-size: 30px; line-height: 1.2; text-align: center; color: var(--aufg-gold-text); }
.br__name--wort { font-size: 21px; }
.br__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; min-height: 58px; margin-bottom: 14px; }
.br__karte { box-sizing: border-box; display: grid; place-items: center; min-width: 92px; min-height: 58px; padding: 4px 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 23px; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.br__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.br__karte--fort { opacity: 0.25; border-style: dashed; }
.br__hand { position: fixed; left: 0; top: 0; z-index: 1000; pointer-events: none; border-color: var(--aufg-gold-1); }
.br__werte { display: grid; justify-content: center; gap: 16px; }
.br__wert { display: grid; grid-template-columns: minmax(150px, auto) 24px auto; align-items: center; font-size: 27px; font-weight: 800; color: var(--aufg-frage-text); }
.br__wert b { text-align: right; padding-right: 10px; }
.br__wege { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: 100%; }
.br__weg { display: grid; justify-items: center; align-content: start; gap: 8px; padding: 12px 6px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; }
.br__wegname { font-size: 19px; line-height: 1.25; text-align: center; color: var(--aufg-gold-text); }
.br__zahl { font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); }
.br__weg i { display: flex; align-items: center; gap: 8px; font-style: normal; font-size: 23px; font-weight: 800; color: var(--aufg-frage-text); }
.br__weg em { font-style: normal; color: var(--aufg-text-klein); }
.br__reihen { display: grid; gap: 14px; width: 100%; }
.br__reihe { display: grid; grid-template-columns: 58px repeat(8, minmax(0, 1fr)); align-items: center; gap: 6px; }
.br__reihe b { font-size: 27px; color: var(--aufg-gold-text); }
.br__reihenzahl { height: 50px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 21px; font-weight: 800; cursor: pointer; }
.br__reihenzahl--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-1); color: var(--farbe-kopf); }
.br__neu { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 26px; margin-bottom: 14px; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); }
.br__neu > span { display: flex; align-items: center; gap: 8px; }
.br__stapel { display: inline-grid; justify-items: center; gap: 5px; min-width: 54px; }
.br__stapel i { justify-self: stretch; height: 3px; border-radius: var(--radius-rund); background: var(--aufg-frage-text); }
.br__stapel .st-eingabe { width: 72px; height: 44px; }
.br__luecken { display: grid; justify-content: center; gap: 16px; }
.br__rechnung { display: flex; align-items: center; justify-content: flex-start; gap: 12px; min-height: 84px; font-size: 27px; font-weight: 800; color: var(--aufg-frage-text); }
.br__rechnung:first-child { padding-left: 28px; }
.br__franken { display: grid; justify-items: center; gap: 8px; width: 100%; }
.br__tabelle { display: grid; grid-template-columns: auto repeat(4, 72px); align-items: center; justify-items: center; gap: 6px 10px; font-size: 23px; color: var(--aufg-frage-text); }
.br__tabelle .st-eingabe { width: 72px; height: 44px; }
@media (max-width: 760px) {
  .br__reihe { grid-template-columns: 34px repeat(4, minmax(0, 1fr)); gap: 5px; }
  .br__reihe b { grid-row: span 2; font-size: 21px; }
  .br__reihenzahl { height: 38px; border-radius: 8px; font-size: 18px; }
  .br__bruch { flex-wrap: wrap; gap: 6px 12px; }
  .br__rechnung { gap: 7px; min-height: 76px; font-size: 22px; }
  .br__rechnung:first-child { padding-left: 20px; }
  .br__stapel .st-eingabe { width: 58px; height: 40px; }
  .br__tabelle { grid-template-columns: auto repeat(4, minmax(0, 60px)); gap: 4px 6px; font-size: 19px; }
  .br__tabelle .st-eingabe { width: 100%; }
  .br__bild { min-height: 230px; }
  .br__fach { min-height: 270px; }
  .br__name { font-size: 25px; min-height: 46px; }
  .br__name--wort, .br__wegname { font-size: 17px; }
  .br__karte { min-width: 76px; padding: 4px 8px; font-size: 19px; }
  .br__wert { grid-template-columns: minmax(120px, auto) 22px auto; font-size: 23px; }
  .br__stellen { flex-wrap: wrap; gap: 8px; font-size: 19px; }
  .br__regler { order: 1; flex: 1 0 100%; width: 100%; max-width: none; }
  .br__stellen span { flex: 1 0 100%; }
  .br__stellen b { min-width: 78px; }
  .br__stellen--k b { flex: 1 0 100%; }
  .br__bruch { gap: 10px; font-size: 19px; }
  .br__stellen .st-knopf { min-width: 44px; }
}
</style>
