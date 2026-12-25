<script setup lang="ts">
/* Stationen der 3. Sek, Lektion «Potenzen in Termen». Schritt 1 (Hochzahlen verstehen): Runden einstellen, Ketten legen, Karten auf zwei Felder verteilen,
   Potenzen ausrechnen und der Grösse nach antippen.
   Schritt 2 (Potenzen malnehmen): ganze Ketten aneinanderhängen, eine Tabelle ausfüllen, Paare antippen, die falsche Zeile finden.
   Schritt 3 (Potenz einer Potenz): gleiche Päckchen hinlegen, eine Hochzahl einstellen, eigene Terme zu einem Ergebnis finden.
   Schritt 4 (Potenzen teilen): Paare aus Zähler und Nenner wegnehmen, mit Zahlen prüfen, einen Rechenweg ausfüllen, die fehlende Karte legen. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { bauenTipp, HOCHZAHL_TIPPEN, kettenLoesung, nachricht, pot, potenzTipp, potText, reiheTipp, type KettenTeil, type PotenzBilder, type PotenzStation, type Zeichen } from '../../api/lernenSek3L1'
import { ergebnis, kartenVon, malTipp, paareLoesung, paareTipp } from '../../api/lernenSek3L1Mal'
import { FELDER, hochTipp, packTipp, packWert, stellBild, stellTipp, wegeLoesung, wegeTipp, type Weg } from '../../api/lernenSek3L1Hoch'
import { bruch, kuerzTipp, lueckenTipp, teil, teilErgebnis, teilTipp, wegTeilTipp } from '../../api/lernenSek3L1Teilen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import KuerzFeld from './KuerzFeld.vue'
import PotenzBild from './PotenzBild.vue'
import { handStil, useZiehen } from './ziehen'
import StationFortschritt from './StationFortschritt.vue'

const props = defineProps<{ daten: PotenzStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben, LAENGE = 8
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
const runde = ref(f.z('runde', 1))
/** Gelegte Karten der Kette und ihr Zeichen */
const kette = ref<string[]>(f.z('kette', []))
const zeichen = ref<Zeichen | null>(f.z('zeichen', null))
/** Karte → Feld */
const faecher = ref<Record<number, number>>(f.z('faecher', {}))
const gewaehlt = ref<number | null>(null)
const werte = ref<string[]>(f.z('werte', []))
/** Angetippte Karten, die kleinste zuerst */
const folge = ref<number[]>(f.z('folge', []))
/** Aneinandergehängte Ketten, in dieser Reihenfolge */
const gelegt = ref<number[]>(f.z('gelegt', []))
/** Karten, die gleich viel wert sein sollen */
const paare = ref<[number, number][]>(f.z('paare', []))
/** Hingelegte Päckchen */
const gepackt = ref<KettenTeil[]>(f.z('gepackt', []))
/** Eigene Terme: die gewählte Form und ihre Hochzahlen */
const wege = ref<Weg[]>(f.z('wege', []))
/** Weggenommene Karten aus dem Zähler und dem Nenner */
const wegZ = ref<number[]>(f.z('wegZ', []))
const wegN = ref<number[]>(f.z('wegN', []))
const BUCHSTABEN = 'abcdef'
function leeren() { wegZ.value = []; wegN.value = []; gepackt.value = []; wege.value = []; gelegt.value = []; paare.value = []; eingabe.value = ''; runde.value = 1; kette.value = []; zeichen.value = null; faecher.value = {}; gewaehlt.value = null; werte.value = []; folge.value = [] }
function anders() { tipp.value = '' }
const bild = computed((): PotenzBilder => {
  const a = jetzt.value
  if (gemacht.value) return a.geloest ?? a.bild
  if (a.art === 'stellen') return stellBild(a.stellen, runde.value)
  return a.art === 'runde' && a.bild.art === 'nachricht' ? nachricht(a.bild.wer, a.bild.b, runde.value, { platz: a.bild.platz, hell: runde.value }) : a.bild
})

/* ---------- Karten ziehen oder antippen. Aus dem Vorrat: «v0», «v1» …, aus der Kette: «k0», «k1» …, Feldkarten: «f0», «f1» … ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<string>({ darf: () => spielt.value, fallen: (t, ziel) => {
  const i = Number(t.slice(1)), a = jetzt.value
  if (t[0] === 'z' || t[0] === 'n') { if (ziel === 'weg') nimmWeg(t[0], i) }
  else if (t[0] === 'w') { if (ziel !== 'weg') legZurueck(t[1] === 'z' ? 'z' : 'n') }
  else if (t[0] === 'l') { if (ziel === null) lege(i, null); else inLuecke(i, Number(ziel)) }
  else if (t[0] === 'f') lege(i, ziel === null ? null : Number(ziel))
  else if (t[0] === 'h') haenge(i, ziel === 'kette')
  else if (t[0] === 'p') { if (ziel === 'kette' && a.art === 'packen') packe(a.vorrat[i]) }
  else if (t[0] === 'q') { if (ziel !== 'kette') packWeg(i) }
  else if (t[0] === 'k') { if (ziel !== 'kette') weg(i) }
  else if (ziel === 'kette' && a.art === 'bauen') dazu(a.vorrat[i])
} })
function dazu(t: string) { if (spielt.value && kette.value.length < LAENGE) { kette.value = [...kette.value, t]; anders() } }
function haenge(i: number, dran: boolean) { if (spielt.value) { const l = gelegt.value.filter((x) => x !== i); gelegt.value = dran ? [...l, i] : l; anders() } }
function packe(t: KettenTeil) { if (spielt.value && gepackt.value.length < 6) { gepackt.value = [...gepackt.value, t]; anders() } }
function packWeg(i: number) { if (spielt.value) { gepackt.value = gepackt.value.filter((_, k) => k !== i); anders() } }
function neuerWeg(form: Weg['form']) { if (spielt.value && wege.value.length < 3) { wege.value = [...wege.value, { form, z: Array.from({ length: FELDER[form] }, () => '') }]; anders() } }
function wegWeg(i: number) { if (spielt.value) { wege.value = wege.value.filter((_, k) => k !== i); anders() } }
function wegEingeben(i: number, k: number, e: Event) { const z = nurZahl(e).slice(0, 2); (e.target as HTMLInputElement).value = z; wege.value = wege.value.map((w, j) => (j === i ? { ...w, z: w.z.map((x, m) => (m === k ? z : x)) } : w)); anders() }
function nimmWeg(seite: 'z' | 'n', i: number) { const l = seite === 'z' ? wegZ : wegN; if (spielt.value && !l.value.includes(i)) { l.value = [...l.value, i]; anders() } }
function legZurueck(seite: 'z' | 'n') { const l = seite === 'z' ? wegZ : wegN; if (spielt.value) { l.value = l.value.slice(0, -1); anders() } }
const paarVon = (k: number) => paare.value.findIndex((p) => p.includes(k))
function tippePaar(k: number) {
  if (!spielt.value) return
  const nr = paarVon(k), g = gewaehlt.value
  if (nr >= 0) paare.value = paare.value.filter((_, i) => i !== nr)
  else if (g === null || g === k) gewaehlt.value = g === k ? null : k
  else { paare.value = [...paare.value, [g, k]]; gewaehlt.value = null }
  anders()
}
function weg(i: number) { if (spielt.value) { kette.value = kette.value.filter((_, k) => k !== i); anders() } }
function lege(k: number, ziel: number | null) {
  const p = { ...faecher.value }
  if (ziel === null) delete p[k]; else p[k] = ziel
  faecher.value = p; gewaehlt.value = null; anders()
}
/** In jeder Lücke liegt höchstens eine Karte. Liegt dort schon eine, geht sie zurück */
function inLuecke(k: number, zeile: number) {
  faecher.value = { ...Object.fromEntries(Object.entries(faecher.value).filter(([x, z]) => Number(x) !== k && z !== zeile)), [k]: zeile }
  gewaehlt.value = null; anders()
}
const karteIn = (zeile: number) => { const a = jetzt.value; if (a.art !== 'luecken') return null; if (gemacht.value) return a.zeilen[zeile].karte; const k = Object.keys(faecher.value).find((x) => faecher.value[Number(x)] === zeile); return k === undefined ? null : Number(k) }
function tippeLuecke(zeile: number) { const k = karteIn(zeile); if (!spielt.value) return; if (gewaehlt.value !== null) inLuecke(gewaehlt.value, zeile); else if (k !== null) lege(k, null) }
const inHand = (t: string) => !!zug.value?.aktiv && zug.value.teil === t
const imFach = (i: number) => { const a = jetzt.value; return a.art === 'felder' ? a.karten.map((x, k) => ({ ...x, k })).filter((x) => (gemacht.value ? x.fach : faecher.value[x.k]) === i) : [] }
function tippeFach(i: number) { if (spielt.value && gewaehlt.value !== null) lege(gewaehlt.value, i) }
function tippeKarte(k: number) { if (!spielt.value) return; if (gewaehlt.value !== null && gewaehlt.value !== k) lege(gewaehlt.value, faecher.value[k]); else lege(k, null) }
const handText = computed(() => { const t = zug.value?.teil, a = jetzt.value; if (!t) return ''; if (a.art === 'kuerzen') return a.b; if (a.art === 'luecken') return teil(a.b, a.karten[Number(t.slice(1))]); const i = Number(t.slice(1)); if (t[0] === 'p' || t[0] === 'q') return a.art === 'packen' ? kartenVon(a.b, t[0] === 'p' ? a.vorrat[i] : gepackt.value[i]).join(' ⋅ ') : ''; if (t[0] === 'h') return a.art === 'haengen' ? kartenVon(a.b, a.teile[i]).join(' ⋅ ') : ''; return t[0] === 'k' ? kette.value[i] : a.art === 'bauen' ? a.vorrat[i] : a.art === 'felder' ? a.karten[i].text : '' })
function tippeReihe(k: number) { if (spielt.value) { folge.value = folge.value.includes(k) ? folge.value.slice(0, folge.value.indexOf(k)) : [...folge.value, k]; anders() } }

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
function wertEingeben(k: number, e: Event) { const l = [...werte.value]; l[k] = nurZahl(e); werte.value = l; anders() }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'runde' || a.art === 'stellen') return true
  if (a.art === 'wege') return wege.value.length === 3 && wege.value.every((w) => w.z.every((x) => x !== ''))
  if (a.art === 'probe') return a.zeilen.every((x, i) => x.gegeben.every((g, k) => g || !!werte.value[i * a.spalten.length + k]))
  if (a.art === 'weg') return a.teile.every((x, k) => !x.offen || !!werte.value[k])
  if (a.art === 'luecken') return a.zeilen.every((_, i) => karteIn(i) !== null)
  if (a.art === 'kuerzen' && !wegZ.value.length && !wegN.value.length) return false
  if (a.art === 'packen' && !gepackt.value.length) return false
  if (a.art === 'bauen') return kette.value.length > 1 && zeichen.value !== null
  if (a.art === 'felder') return Object.keys(faecher.value).length === a.karten.length
  if (a.art === 'werte') return a.karten.every((_, k) => !!werte.value[k])
  if (a.art === 'tabelle') return a.zeilen.every((_, k) => !!werte.value[k])
  if (a.art === 'paare') return paare.value.length === (a.karten.length - 1) / 2
  if (a.art === 'haengen' && gelegt.value.length < a.teile.length) return false
  if (a.art === 'reihe') return folge.value.length === a.karten.length
  return eingabe.value.trim() !== ''
})
function loesen() {
  const a = jetzt.value
  tipp.value = ''
  if (a.art === 'runde') runde.value = a.ziel
  else if (a.art === 'stellen') runde.value = a.stellen.richtig
  else if (a.art === 'wege') wege.value = wegeLoesung(a.ziel)
  else if (a.art === 'packen') { gepackt.value = Array.from({ length: a.pack.n }, () => a.pack.teil); eingabe.value = potText(packWert(a.b, a.pack)) }
  else if (a.art === 'kuerzen') { const n = Math.min(a.teilung.z.e, a.teilung.n.e), l = Array.from({ length: n }, (_, k) => k); wegZ.value = l; wegN.value = l; eingabe.value = teilErgebnis(a.b, a.teilung) }
  else if (a.art === 'probe') werte.value = a.zeilen.flatMap((x) => x.werte.map(String))
  else if (a.art === 'weg') werte.value = a.teile.map((x) => String(x.e))
  else if (a.art === 'luecken') faecher.value = Object.fromEntries(a.zeilen.map((x, i) => [x.karte, i]))
  else if (a.art === 'potenz') eingabe.value = a.teilung ? teilErgebnis(a.p.b, a.teilung) : potText(a.p)
  else if (a.art === 'haengen') { gelegt.value = a.teile.map((_, k) => k); eingabe.value = potText(ergebnis(a.b, a.teile)) }
  else if (a.art === 'tabelle') werte.value = a.zeilen.map((x) => String(x.e))
  else if (a.art === 'paare') paare.value = paareLoesung(a.karten)
  else if (a.art === 'zahl' || a.art === 'wahl') eingabe.value = String(a.richtig)
  else if (a.art === 'bauen') { kette.value = kettenLoesung(a.p, a.ziel); zeichen.value = '⋅' }
  else if (a.art === 'felder') faecher.value = Object.fromEntries(a.karten.map((x, k) => [k, x.fach]))
  else if (a.art === 'werte') werte.value = a.karten.map((x) => String(x.richtig))
  else if (a.art === 'reihe') folge.value = a.karten.map((_, k) => k).sort((x, y) => a.karten[x].wert - a.karten[y].wert)
}
const melde = (t: string | null) => { if (t) f.falsch(t, loesen); else f.richtig() }
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'runde') melde(runde.value === a.ziel ? null : runde.value < a.ziel ? 'So viele Kinder sind es in dieser Runde noch nicht. Rechne die Kette aus.' : 'In dieser Runde sind es schon mehr Kinder. Rechne die Kette aus.')
  else if (a.art === 'potenz') { const t = a.teilung ? teilTipp(eingabe.value, a.p.b, a.teilung) : a.pack ? hochTipp(eingabe.value, a.p.b, a.pack) : a.teile ? malTipp(eingabe.value, a.p.b, a.teile) : potenzTipp(eingabe.value, a.p); if (t?.kurz) tipp.value = t.text; else melde(t?.text ?? null) }
  else if (a.art === 'haengen') { const t = malTipp(eingabe.value, a.b, a.teile); if (t?.kurz) tipp.value = t.text; else melde(t?.text ?? null) }
  else if (a.art === 'packen') { const p = packTipp(gepackt.value, a.b, a.pack), t = p ? { text: p, kurz: false } : hochTipp(eingabe.value, a.b, a.pack); if (t?.kurz) tipp.value = t.text; else melde(t?.text ?? null) }
  else if (a.art === 'kuerzen') { const p = kuerzTipp(wegZ.value.length, wegN.value.length, a.b, a.teilung), t = p ? { text: p, kurz: false } : teilTipp(eingabe.value, a.b, a.teilung); if (t?.kurz) tipp.value = t.text; else melde(t?.text ?? null) }
  else if (a.art === 'probe') melde(probeTipp())
  else if (a.art === 'weg') melde(wegTeilTipp(werte.value, a.b, a.teile))
  else if (a.art === 'luecken') melde(lueckenTipp(faecher.value, a.b, a.zeilen, a.karten))
  else if (a.art === 'stellen') melde(stellTipp(a.stellen, runde.value))
  else if (a.art === 'wege') melde(wegeTipp(wege.value, a.b, a.ziel))
  else if (a.art === 'wahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.antworten[w].tipp) }
  else if (a.art === 'tabelle') { const k = a.zeilen.findIndex((x, i) => Number(werte.value[i]) !== x.e); melde(k < 0 ? null : `${a.zeilen[k].rechnung} stimmt noch nicht. ${a.zeilen[k].tipp[Number(werte.value[k])] ?? (a.zeilen[k].rechnung.startsWith('(') ? 'Was liegt in einem Päckchen, und wie viele Päckchen sind es?' : `Zähle noch einmal, wie oft ${a.b} in der ganzen Kette steht.`)}`) }
  else if (a.art === 'paare') melde(paareTipp(paare.value, a.karten, a.b))
  else if (a.art === 'zahl') { const w = Number(eingabe.value); melde(w === a.richtig ? null : a.fallen[w] ?? a.tipp) }
  else if (a.art === 'bauen') melde(bauenTipp(kette.value, zeichen.value!, a.p, a.ziel))
  else if (a.art === 'felder') { const k = a.karten.findIndex((x, i) => faecher.value[i] !== x.fach); melde(k < 0 ? null : `«${a.karten[k].text}» liegt noch falsch. ${a.karten[k].tipp}`) }
  else if (a.art === 'werte') { const k = a.karten.findIndex((x, i) => Number(werte.value[i]) !== x.richtig); melde(k < 0 ? null : `${a.karten[k].text} stimmt noch nicht. ${a.karten[k].fallen[Number(werte.value[k])] ?? 'Schreibe zuerst die Kette auf.'}`) }
  else if (a.art === 'reihe') melde(reiheTipp(folge.value, a.karten))
}
/** Das erste falsche Feld der Tabelle */
function probeTipp(): string | null {
  const a = jetzt.value
  if (a.art !== 'probe') return null
  for (const [i, x] of a.zeilen.entries()) for (const [k, zahl] of a.spalten.entries()) {
    const w = Number(werte.value[i * a.spalten.length + k])
    if (!x.gegeben[k] && w !== x.werte[k]) return `${x.text} stimmt für ${a.b} = ${zahl} noch nicht. ${x.fallen[k][w] ?? x.sonst?.[k] ?? 'Schreibe die Potenz zuerst als Kette.'}`
  }
  return null
}
standMelden(() => ({ ...f.stand(), eingabe: eingabe.value, satz: satz.value, muster: muster.value, runde: runde.value, kette: kette.value, zeichen: zeichen.value, faecher: faecher.value, werte: werte.value, folge: folge.value, gelegt: gelegt.value, paare: paare.value, gepackt: gepackt.value, wege: wege.value, wegZ: wegZ.value, wegN: wegN.value }), (s) => emit('stand', s))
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
  <div class="st ps" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild ps__bild" :aria-label="daten.bildText">
      <div v-if="jetzt.art === 'felder'" class="ps__faecher" :class="{ 'st-wackel': wackeln }">
        <div v-for="(name, i) in jetzt.faecher" :key="name" class="ps__fach" :class="{ 'ps__fach--ueber': zug?.aktiv && zug.ueber === String(i), 'ps__fach--bereit': spielt && gewaehlt !== null }" :data-ziel="i" role="button" :tabindex="spielt ? 0 : -1" :aria-label="`Feld ${name}`" @click="getippt(() => tippeFach(i))" @keydown.enter.self="tippeFach(i)">
          <b class="ps__name" :class="{ 'ps__name--lang': name.length > 8 }">{{ name }}</b>
          <button v-for="x in imFach(i)" :key="x.k" type="button" class="ps__satzkarte" :class="{ 'ps__satzkarte--kurz': x.text.length < 14, 'ps__karte--fort': inHand(`f${x.k}`) }" :disabled="!spielt" @pointerdown="greif($event, `f${x.k}`)" @click.stop="getippt(() => tippeKarte(x.k))">{{ x.text }}</button>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'werte'" class="ps__werte" :class="{ 'st-wackel': wackeln }">
        <label v-for="(x, k) in jetzt.karten" :key="x.text" class="ps__wert"><b>{{ x.text }}</b><span>=</span>
          <input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Wert von ${x.text}`" :disabled="!spielt" :value="gemacht ? x.richtig : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></label>
      </div>
      <div v-else-if="jetzt.art === 'reihe'" class="ps__reihe" :class="{ 'st-wackel': wackeln }">
        <button v-for="(x, k) in jetzt.karten" :key="x.text" type="button" class="ps__rang" :class="{ 'ps__rang--an': folge.includes(k) }" :disabled="!spielt" @click="tippeReihe(k)"><i>{{ folge.includes(k) ? `${folge.indexOf(k) + 1}.` : '' }}</i><b>{{ x.text }}</b><span>= {{ x.wert }}</span></button>
      </div>
      <div v-else-if="jetzt.art === 'bauen' && !gemacht" class="ps__bauen">
        <b class="ps__titel">{{ jetzt.ziel }}</b>
        <div class="ps__kette" :class="{ 'ps__kette--ueber': zug?.aktiv && zug.ueber === 'kette', 'st-wackel': wackeln }" data-ziel="kette">
          <span v-if="!kette.length" class="ps__leer">Hier kommt die Kette hin.</span>
          <template v-for="(t, i) in kette" :key="i"><span v-if="i" class="ps__dazwischen">{{ zeichen ?? '?' }}</span><button type="button" class="ps__karte" :class="{ 'ps__karte--fort': inHand(`k${i}`) }" :aria-label="`Karte ${t} wegnehmen`" :disabled="!spielt" @pointerdown="greif($event, `k${i}`)" @click="getippt(() => weg(i))">{{ t }}</button></template>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'haengen' && !gemacht" class="ps__bauen">
        <b class="ps__titel">{{ jetzt.bild.art === 'titel' ? jetzt.bild.zeilen[0] : '' }}</b>
        <div class="ps__kette" :class="{ 'ps__kette--ueber': zug?.aktiv && zug.ueber === 'kette', 'st-wackel': wackeln }" data-ziel="kette">
          <span v-if="!gelegt.length" class="ps__leer">Hier hängen die Ketten zusammen.</span>
          <template v-for="(t, i) in gelegt" :key="t"><span v-if="i" class="ps__dazwischen">⋅</span><button type="button" class="ps__glied" :class="[`ps__glied--${t % 3}`, { 'ps__karte--fort': inHand(`h${t}`) }]" aria-label="Kette wegnehmen" :disabled="!spielt" @pointerdown="greif($event, `h${t}`)" @click="getippt(() => haenge(t, false))"><template v-for="(x, k) in kartenVon(jetzt.b, jetzt.teile[t])" :key="k"><span v-if="k">⋅</span><b>{{ x }}</b></template></button></template>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'packen' && !gemacht" class="ps__bauen">
        <b class="ps__titel">{{ jetzt.bild.art === 'titel' ? jetzt.bild.zeilen[0] : '' }}</b>
        <div class="ps__kette" :class="{ 'ps__kette--ueber': zug?.aktiv && zug.ueber === 'kette', 'st-wackel': wackeln }" data-ziel="kette">
          <span v-if="!gepackt.length" class="ps__leer">Hier kommen die Päckchen hin.</span>
          <span v-for="(t, i) in gepackt" :key="i" class="ps__mitpunkt"><span v-if="i" class="ps__dazwischen">⋅</span><button type="button" class="ps__glied ps__glied--pack" :class="{ 'ps__karte--fort': inHand(`q${i}`) }" aria-label="Päckchen wegnehmen" :disabled="!spielt" @pointerdown="greif($event, `q${i}`)" @click="getippt(() => packWeg(i))"><template v-for="(x, k) in kartenVon(jetzt.b, t)" :key="k"><span v-if="k">⋅</span><b>{{ x }}</b></template></button></span>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'wege'" class="ps__wege" :class="{ 'st-wackel': wackeln }">
        <b class="ps__titel">{{ pot(jetzt.b, jetzt.ziel) }}</b>
        <div v-for="i in 3" :key="i" class="ps__weg" :class="{ 'ps__weg--leer': !wege[i - 1] }">
          <template v-if="wege[i - 1]">
            <span class="ps__wegterm"><template v-for="(x, k) in wege[i - 1].z" :key="k"><template v-if="wege[i - 1].form !== 1 || k === 0"><i v-if="k">⋅</i><i v-if="wege[i - 1].form === 1">(</i><b>{{ jetzt.b }}</b></template><input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Term ${i}, Hochzahl ${k + 1}`" :disabled="!spielt" :value="x" @input="wegEingeben(i - 1, k, $event)" @keydown.enter.prevent="pruefen" /><i v-if="wege[i - 1].form === 1 && k === 0">)</i></template></span>
            <button v-if="spielt" type="button" class="ps__weggeben" :aria-label="`Term ${i} löschen`" @click="wegWeg(i - 1)">✕</button>
          </template>
          <span v-else class="ps__leer">Term {{ i }}</span>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'tabelle'" class="ps__tabelle" :class="{ 'ps__tabelle--kurz': !jetzt.zeilen[0].kette, 'st-wackel': wackeln }">
        <div class="ps__tkopf"><span>Rechnung</span><span v-if="jetzt.zeilen[0].kette" class="ps__tkette">Ganze Kette</span><span>Hochzahl</span></div>
        <label v-for="(x, k) in jetzt.zeilen" :key="x.rechnung" class="ps__treihe"><b>{{ x.rechnung }}</b><span v-if="x.kette" class="ps__tkette">{{ x.kette }}</span>
          <span class="ps__tfeld"><b>{{ jetzt.b }}</b><input class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Hochzahl von ${x.rechnung}`" :disabled="!spielt" :value="gemacht ? x.e : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></span></label>
      </div>
      <div v-else-if="jetzt.art === 'paare'" class="ps__paare" :class="{ 'st-wackel': wackeln }">
        <button v-for="(x, k) in jetzt.karten" :key="k" type="button" class="ps__paar" :class="[paarVon(k) >= 0 ? `ps__paar--${paarVon(k)}` : '', { 'ps__karte--an': gewaehlt === k }]" :disabled="!spielt" :aria-pressed="gewaehlt === k || paarVon(k) >= 0" @click="tippePaar(k)"><b>{{ x.text }}</b><small>{{ gemacht && paarVon(k) >= 0 ? `= ${pot(jetzt.b, x.e)}` : paarVon(k) >= 0 ? `Paar ${paarVon(k) + 1}` : gemacht ? 'übrig' : '' }}</small></button>
      </div>
      <div v-else-if="jetzt.art === 'kuerzen' && !gemacht" class="ps__kuerzen" :class="{ 'st-wackel': wackeln }">
        <KuerzFeld :bild="bruch(jetzt.b, jetzt.teilung.z, jetzt.teilung.n, { wegZ, wegN, titel: jetzt.danach.split(' = ')[0] })" greifbar :gesperrt="!spielt" :hand="zug?.aktiv ? zug.teil : ''" @greif="greif" @tippe="(s, i) => getippt(() => nimmWeg(s, i))" />
        <div class="ps__weggelegt" :class="{ 'ps__kette--ueber': zug?.aktiv && zug.ueber === 'weg' }" data-ziel="weg">
          <span v-if="!wegZ.length && !wegN.length" class="ps__leer">Hier kommen die Paare hin.</span>
          <span v-for="i in Math.max(wegZ.length, wegN.length)" :key="i" class="ps__zweier" :class="{ 'ps__zweier--ganz': i <= wegZ.length && i <= wegN.length }">
            <button v-if="i <= wegZ.length" type="button" :disabled="!spielt" aria-label="In den Zähler zurücklegen" @pointerdown="greif($event, `wz${i}`)" @click="getippt(() => legZurueck('z'))">{{ jetzt.b }}</button><span v-else />
            <i />
            <button v-if="i <= wegN.length" type="button" :disabled="!spielt" aria-label="In den Nenner zurücklegen" @pointerdown="greif($event, `wn${i}`)" @click="getippt(() => legZurueck('n'))">{{ jetzt.b }}</button><span v-else />
          </span>
        </div>
      </div>
      <div v-else-if="jetzt.art === 'probe'" class="ps__probe" :class="{ 'st-wackel': wackeln }" :style="{ '--spalten': jetzt.spalten.length }">
        <div class="ps__pkopf"><span>Term</span><b v-for="x in jetzt.spalten" :key="x">{{ jetzt.b }} = {{ x }}</b></div>
        <div v-for="(x, i) in jetzt.zeilen" :key="i" class="ps__preihe"><b>{{ x.text }}</b>
          <template v-for="(zahl, k) in jetzt.spalten" :key="zahl"><b v-if="x.gegeben[k]" class="ps__pfest">{{ x.werte[k] }}</b><input v-else class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${x.text} für ${jetzt.b} = ${zahl}`" :disabled="!spielt" :value="gemacht ? x.werte[k] : werte[i * jetzt.spalten.length + k] ?? ''" @input="wertEingeben(i * jetzt!.spalten.length + k, $event)" @keydown.enter.prevent="pruefen" /></template></div>
      </div>
      <div v-else-if="jetzt.art === 'weg'" class="ps__rechenweg" :class="{ 'st-wackel': wackeln }">
        <div v-for="(x, k) in jetzt.teile" :key="k" :class="x.z ? 'ps__schritt' : 'ps__stand'"><span v-if="x.z" class="ps__pfeil" aria-hidden="true">↓</span><i v-if="x.z">{{ x.z }}</i><b>{{ x.offen ? jetzt.b : pot(jetzt.b, x.e) }}</b><input v-if="x.offen" class="st-eingabe" type="text" inputmode="numeric" autocomplete="off" :aria-label="x.z ? `Hochzahl beim Schritt mit ${x.z}` : 'Hochzahl vom Zwischenstand'" :disabled="!spielt" :value="gemacht ? x.e : werte[k] ?? ''" @input="wertEingeben(k, $event)" @keydown.enter.prevent="pruefen" /></div>
      </div>
      <div v-else-if="jetzt.art === 'luecken'" class="ps__luecken" :class="{ 'st-wackel': wackeln }">
        <div v-for="(x, i) in jetzt.zeilen" :key="i" class="ps__lzeile">
          <template v-for="(t, k) in [x.vorn, x.hinten]" :key="k"><i v-if="k">{{ x.z }}</i>
            <b v-if="t">{{ k && x.z === ':' && (t.k ?? 1) > 1 ? `(${teil(jetzt.b, t)})` : teil(jetzt.b, t) }}</b>
            <button v-else type="button" class="ps__luecke" :class="{ 'ps__luecke--voll': karteIn(i) !== null, 'ps__luecke--bereit': spielt && gewaehlt !== null, 'ps__kette--ueber': zug?.aktiv && zug.ueber === String(i), 'ps__karte--fort': karteIn(i) !== null && inHand(`l${karteIn(i)}`) }" :data-ziel="i" :disabled="!spielt" :aria-label="karteIn(i) === null ? `Lücke ${i + 1}` : `Karte ${teil(jetzt.b, jetzt.karten[karteIn(i)!])} in Lücke ${i + 1}`" @pointerdown="karteIn(i) !== null && greif($event, `l${karteIn(i)}`)" @click="getippt(() => tippeLuecke(i))">{{ karteIn(i) === null ? '' : teil(jetzt.b, jetzt.karten[karteIn(i)!]) }}</button></template>
          <i>=</i><b>{{ teil(jetzt.b, x.erg) }}</b>
        </div>
      </div>
      <PotenzBild v-else :bild="bild" :class="{ 'st-wackel': wackeln && jetzt.art === 'runde' }" />
    </section>
    <button v-if="rede < 2" type="button" class="st-knopf" @click="weiterSatz">Weiter</button>

    <template v-else>
      <section v-for="(a, i) in aufgaben" v-show="i <= nr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv': i === nr, 'st-aufgabe--fertig': i !== nr, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === nr" class="st-auftrag st-auftrag--karte">{{ a.text }}</p>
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
          <div v-if="a.art === 'runde'" class="ps__stellen">
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Eine Runde weniger" :disabled="runde <= 1" @click="runde--; anders()">−</button>
            <b>Runde {{ runde }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Eine Runde mehr" :disabled="runde >= a.max" @click="runde++; anders()">+</button>
          </div>
          <div v-if="a.art === 'stellen'" class="ps__stellen">
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Hochzahl kleiner" :disabled="runde <= 1" @click="runde--; anders()">−</button>
            <b>Hochzahl {{ runde }}</b>
            <button type="button" class="st-knopf st-knopf--zweit" aria-label="Hochzahl grösser" :disabled="runde >= a.stellen.max" @click="runde++; anders()">+</button>
          </div>
          <template v-if="a.art === 'wege'">
            <p class="ps__klein">Wähle für jeden Term eine Form und schreibe die Hochzahlen hinein.</p>
            <div class="ps__vorrat" role="group" aria-label="Formen"><button v-for="x in a.formen" :key="x" type="button" class="ps__karte ps__form" :disabled="wege.length >= 3" :aria-label="['Zwei Potenzen mit ⋅', 'Potenz in der Klammer', 'Drei Potenzen mit ⋅'][x]" @click="neuerWeg(x)"><span v-if="x === 1">({{ a.b }}<sup>□</sup>)<sup>□</sup></span><span v-else>{{ a.b }}<sup>□</sup> ⋅ {{ a.b }}<sup>□</sup><template v-if="x === 2"> ⋅ {{ a.b }}<sup>□</sup></template></span></button></div>
          </template>
          <div v-if="a.art === 'luecken'" class="ps__vorrat" role="group" aria-label="Karten"><button v-for="(t, k) in a.karten" :key="k" type="button" class="ps__karte" :class="{ 'ps__glied--weg': faecher[k] !== undefined, 'ps__karte--fort': inHand(`l${k}`), 'ps__karte--an': gewaehlt === k }" :disabled="faecher[k] !== undefined" @pointerdown="greif($event, `l${k}`)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ teil(a.b, t) }}</button></div>
          <div v-if="a.art === 'packen'" class="ps__vorrat" role="group" aria-label="Päckchen"><button v-for="(t, k) in a.vorrat" :key="k" type="button" class="ps__glied ps__glied--pack" :disabled="gepackt.length >= 6" @pointerdown="greif($event, `p${k}`)" @click="getippt(() => packe(t))"><template v-for="(x, m) in kartenVon(a.b, t)" :key="m"><span v-if="m">⋅</span><b>{{ x }}</b></template></button></div>
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="eingabe" @input="eingabe = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <div v-if="a.art === 'haengen'" class="ps__vorrat" role="group" aria-label="Ketten"><button v-for="(t, k) in a.teile" :key="k" type="button" class="ps__glied" :class="[`ps__glied--${k % 3}`, { 'ps__glied--weg': gelegt.includes(k), 'ps__karte--fort': inHand(`h${k}`) }]" :disabled="gelegt.includes(k)" @pointerdown="greif($event, `h${k}`)" @click="getippt(() => haenge(k, true))"><template v-for="(x, m) in kartenVon(a.b, t)" :key="m"><span v-if="m">⋅</span><b>{{ x }}</b></template></button></div>
          <div v-if="a.art === 'wahl'" class="ps__waehlen wahlgruppe" role="radiogroup" :aria-label="a.text"><button v-for="(x, k) in a.antworten" :key="k" type="button" class="wahlknopf wahlknopf--feld ps__antwort" :class="[`wahlknopf--${BUCHSTABEN[k]}`, { 'wahlknopf--an': eingabe === String(k) }]" role="radio" :aria-checked="eingabe === String(k)" @click="eingabe = String(k); anders()"><small class="wahlknopf__nr">{{ a.nummern ? k + 1 : BUCHSTABEN[k].toUpperCase() }}</small><span>{{ x.text }}</span></button></div>
          <template v-if="a.art === 'potenz' || a.art === 'haengen' || a.art === 'packen' || a.art === 'kuerzen'">
            <p class="st-satz">Kurz: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Potenz" :disabled="(a.art === 'haengen' && gelegt.length < a.teile.length) || (a.art === 'packen' && !gepackt.length) || (a.art === 'kuerzen' && !wegZ.length && !wegN.length)" :value="eingabe" @input="eingabe = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
            <p class="ps__klein">{{ HOCHZAHL_TIPPEN }}</p>
          </template>
          <template v-if="a.art === 'bauen'">
            <div class="ps__vorrat" role="group" aria-label="Karten"><button v-for="(t, k) in a.vorrat" :key="t" type="button" class="ps__karte" :disabled="kette.length >= LAENGE" @pointerdown="greif($event, `v${k}`)" @click="getippt(() => dazu(t))">{{ t }}</button></div>
            <div class="ps__wahl" role="group" aria-label="Zeichen zwischen den Karten"><span>Zeichen dazwischen:</span><button v-for="z in (['+', '⋅'] as const)" :key="z" type="button" class="ps__karte ps__karte--zeichen" :class="{ 'ps__karte--an': zeichen === z }" :aria-pressed="zeichen === z" @click="zeichen = z; anders()">{{ z }}</button></div>
          </template>
          <div v-if="a.art === 'felder'" class="ps__satzkarten" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" v-show="faecher[k] === undefined" :key="k" type="button" class="ps__satzkarte" :class="{ 'ps__satzkarte--kurz': x.text.length < 14, 'ps__karte--fort': inHand(`f${k}`), 'ps__karte--an': gewaehlt === k }" @pointerdown="greif($event, `f${k}`)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ x.text }}</button>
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
    <Teleport to="body"><span v-if="zug?.aktiv" class="ps__hand" :class="zug.teil[0] === 'f' ? 'ps__satzkarte' : 'pq'.includes(zug.teil[0]) ? 'ps__glied ps__glied--pack' : zug.teil[0] === 'h' ? `ps__glied ps__glied--${Number(zug.teil.slice(1)) % 3}` : 'ps__karte'" :style="{ ...handStil(zug), width: `${zug.breite}px` }" aria-hidden="true">{{ handText }}</span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.ps__bild { user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; justify-content: center; min-height: 340px; box-sizing: border-box; }
.ps__stellen { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 4px 0 14px; font-size: 22px; color: var(--aufg-frage-text); }
.ps__stellen b { min-width: 104px; text-align: center; }
.ps__stellen .st-knopf { min-width: 52px; }
.ps__klein { margin: 0 0 12px; font-size: 16px; line-height: 1.35; color: var(--aufg-text-klein); }
.ps__bauen { display: grid; justify-items: center; gap: 18px; width: 100%; }
.ps__titel { font-size: 36px; line-height: 1.2; color: var(--aufg-gold-text); }
.ps__kette { box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 0; width: 100%; min-height: 156px; padding: 12px 8px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.ps__kette--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__leer { font-size: 18px; text-align: center; color: var(--aufg-text-klein); }
.ps__dazwischen { width: 26px; font-size: 27px; font-weight: 800; text-align: center; color: var(--aufg-gold-text); }
.ps__vorrat, .ps__wahl { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin-bottom: 14px; }
.ps__wahl span { font-size: 18px; font-weight: 700; color: var(--aufg-frage-text); }
.ps__karte, .ps__satzkarte { box-sizing: border-box; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ps__karte { display: grid; place-items: center; min-width: 56px; height: 58px; padding: 0 10px; font-size: 27px; }
.ps__karte--zeichen { cursor: pointer; height: 50px; }
.ps__satzkarte { min-height: 44px; padding: 7px 10px; font-size: 16px; line-height: 1.25; text-align: center; }
.ps__satzkarte--kurz { font-size: 22px; }
.ps__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__karte--fort { opacity: 0.25; border-style: dashed; }
.ps__glied { box-sizing: border-box; display: inline-flex; align-items: center; min-height: 58px; padding: 6px 12px; border: 3px solid var(--teil); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 800; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.ps__glied span { width: 24px; text-align: center; color: var(--aufg-text-klein); }
.ps__glied--0 { --teil: var(--aufg-antwort-a-1); }
.ps__glied--1 { --teil: var(--aufg-antwort-b-1); }
.ps__glied--2 { --teil: var(--aufg-antwort-d-1); }
.ps__glied--pack { --teil: var(--aufg-gold-1); }
.ps__mitpunkt { display: inline-flex; align-items: center; }
.ps__name--lang { font-size: 23px; line-height: 1.6; }
.ps__form { cursor: pointer; font-size: 23px; }
.ps__form sup { font-size: 0.62em; line-height: 0; vertical-align: 0.6em; }
.ps__wege { display: grid; justify-items: center; gap: 10px; width: 100%; }
.ps__weg { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 12px; width: min(100%, 460px); height: 70px; padding: 0 10px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); }
.ps__weg--leer { border-style: dashed; background: none; }
.ps__wegterm { display: flex; align-items: center; flex: 1; justify-content: center; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__wegterm i { padding: 0 4px; font-style: normal; }
.ps__wegterm .st-eingabe { position: relative; top: -8px; width: 52px; min-width: 0; height: 40px; margin: 0 0 0 3px; padding: 0 4px; font-size: 20px; }
.ps__weggeben { width: 44px; height: 44px; border: 0; border-radius: 8px; background: none; color: var(--aufg-text-klein); font: inherit; font-size: 20px; cursor: pointer; }
.ps__glied--weg { visibility: hidden; }
.ps__waehlen { display: grid; gap: 12px; margin-bottom: 16px; }
.ps__antwort { min-height: 50px; padding: 6px 12px; font: inherit; font-weight: 800; font-size: 18px; line-height: 1.25; }
.ps__tabelle { display: grid; gap: 10px; width: 100%; }
.ps__tkopf, .ps__treihe { display: grid; grid-template-columns: 150px minmax(0, 1fr) 128px; align-items: center; gap: 10px; }
.ps__tkopf { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
.ps__treihe { padding: 6px 0; border-top: 2px solid var(--aufg-gold-rand); font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__treihe .ps__tkette { font-size: 21px; white-space: nowrap; }
.ps__tabelle--kurz .ps__tkopf, .ps__tabelle--kurz .ps__treihe { grid-template-columns: minmax(0, 1fr) 128px; }
.ps__tfeld { display: flex; align-items: center; gap: 4px; }
.ps__tfeld .st-eingabe { width: 64px; min-width: 0; margin: 0; position: relative; top: -5px; height: 44px; font-size: 20px; }
.ps__paare { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.ps__paar { box-sizing: border-box; display: grid; grid-template-rows: 20px auto 20px; align-content: center; justify-items: center; width: 172px; height: 88px; padding: 6px; border: 3px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; cursor: pointer; }
.ps__paar b { grid-row: 2; font-size: 25px; line-height: 1.25; white-space: nowrap; }
.ps__paar small { grid-row: 3; font-size: 16px; line-height: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.ps__paar--0 { border-color: var(--aufg-antwort-a-1); }
.ps__paar--1 { border-color: var(--aufg-antwort-b-1); }
.ps__paar--2 { border-color: var(--aufg-antwort-d-1); }
.ps__kuerzen { display: grid; gap: 14px; width: 100%; }
.ps__weggelegt { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; height: 112px; padding: 6px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; }
.ps__zweier { display: grid; grid-template-rows: 38px 3px 38px; justify-items: center; align-items: center; gap: 4px; width: 40px; }
.ps__zweier i { width: 100%; height: 3px; border-radius: 2px; background: var(--aufg-gold-rand); }
.ps__zweier--ganz i { background: var(--aufg-gold-1); }
.ps__zweier button { width: 36px; height: 38px; padding: 0; border: 2px solid var(--aufg-antwort-a-1); border-radius: 8px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 21px; font-weight: 800; cursor: grab; touch-action: none; }
.ps__zweier button:last-child { border-color: var(--aufg-antwort-b-1); }
.ps__probe { display: grid; gap: 8px; justify-content: center; }
.ps__pkopf, .ps__preihe { display: grid; grid-template-columns: 124px repeat(var(--spalten), 116px); align-items: center; gap: 10px; }
.ps__pkopf { font-size: 18px; text-align: center; color: var(--aufg-gold-text); }
.ps__pkopf span { text-align: left; color: var(--aufg-text-klein); }
.ps__preihe { padding-top: 8px; border-top: 2px solid var(--aufg-gold-rand); font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__preihe .st-eingabe { box-sizing: border-box; width: 100%; min-width: 0; margin: 0; }
.ps__pfest { text-align: center; }
.ps__rechenweg { display: grid; justify-items: center; gap: 5px; }
.ps__stand, .ps__schritt { box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--aufg-frage-text); }
.ps__stand { width: 168px; height: 58px; border: 2px solid var(--aufg-antwort-a-1); border-radius: 12px; background: var(--st-tafel); font-size: 30px; }
.ps__schritt { position: relative; gap: 7px; width: 168px; height: 42px; font-size: 24px; color: var(--aufg-gold-text); }
.ps__schritt i { font-style: normal; }
.ps__pfeil { position: absolute; left: 18px; }
.ps__stand .st-eingabe, .ps__schritt .st-eingabe { position: relative; top: -6px; width: 54px; min-width: 0; height: 40px; margin: 0 0 0 3px; padding: 0 4px; font-size: 20px; }
.ps__schritt .st-eingabe { top: -2px; height: 36px; margin-left: -4px; }
.ps__luecken { display: grid; gap: 14px; justify-content: center; }
.ps__lzeile { display: grid; grid-template-columns: 104px 18px 104px 18px 72px; align-items: center; justify-items: center; gap: 8px; min-height: 72px; font-size: 28px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__lzeile i { font-style: normal; color: var(--aufg-gold-text); }
.ps__lzeile b { white-space: nowrap; }
.ps__luecke { box-sizing: border-box; width: 100%; height: 62px; padding: 0; border: 2px dashed var(--aufg-gold-1); border-radius: 10px; background: none; color: var(--aufg-frage-text); font: inherit; font-size: 27px; cursor: pointer; touch-action: none; }
.ps__luecke--voll { border-style: solid; background: var(--st-tafel); }
.ps__luecke--bereit { background: var(--aufg-gold-hinter); }
.ps__satzkarten { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
.ps__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; border-color: var(--aufg-gold-1); }
.ps__faecher { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; width: 100%; }
.ps__fach { box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 306px; padding: 10px; border: 2px dashed var(--aufg-gold-rand); border-radius: 12px; outline-offset: 2px; }
.ps__fach--bereit { cursor: pointer; border-color: var(--aufg-gold-1); }
.ps__fach--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__name { font-size: 30px; line-height: 1.2; text-align: center; color: var(--aufg-gold-text); }
.ps__werte { display: grid; gap: 14px; justify-content: center; }
.ps__wert { display: grid; grid-template-columns: 96px 20px auto; align-items: center; gap: 10px; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); }
.ps__wert b { text-align: right; }
.ps__reihe { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.ps__rang { box-sizing: border-box; display: grid; justify-items: center; align-content: center; gap: 6px; width: 122px; height: 158px; padding: 8px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; cursor: pointer; }
.ps__rang--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.ps__rang i { min-height: 28px; font-size: 22px; font-style: normal; font-weight: 800; color: var(--aufg-gold-text); }
.ps__rang b { font-size: 32px; line-height: 1.2; }
.ps__rang span { font-size: 21px; font-weight: 700; }
@media (max-width: 760px) {
  .ps__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .ps__bauen { gap: 6px; }
  .ps__titel { font-size: 26px; }
  .ps__kette { min-height: 76px; padding: 8px 2px; }
  .ps__kette .ps__karte { min-width: 34px; height: 48px; padding: 0 4px; font-size: 21px; }
  .ps__dazwischen { width: 15px; font-size: 20px; }
  .ps__fach { min-height: 120px; padding: 6px; gap: 5px; }
  .ps__name { font-size: 22px; }
  .ps__satzkarte { padding: 5px 6px; font-size: 14px; }
  .ps__fach .ps__satzkarte { min-height: 34px; padding: 3px 4px; font-size: 13px; line-height: 1.15; }
  .ps__satzkarten .ps__satzkarte--kurz, .ps__fach .ps__satzkarte--kurz { font-size: 17px; }
  .ps__stellen { gap: 6px; font-size: 18px; }
  .ps__stellen b { white-space: nowrap; }
  .ps__werte { gap: 6px; }
  .ps__wert { grid-template-columns: 76px 16px auto; font-size: 24px; }
  .ps__reihe { gap: 6px; }
  .ps__glied { min-height: 40px; padding: 3px 7px; font-size: 19px; border-width: 2px; }
  .ps__glied span { width: 13px; }
  .ps__antwort { font-size: 16px; }
  .ps__name--lang { font-size: 15px; }
  .ps__form { height: 44px; font-size: 19px; }
  .ps__wege { gap: 5px; }
  .ps__weg { height: 50px; gap: 2px; padding: 0 4px; }
  .ps__wegterm { font-size: 22px; }
  .ps__wegterm i { padding: 0 2px; }
  .ps__wegterm .st-eingabe { top: -4px; width: 40px; height: 34px; font-size: 17px; }
  .ps__tabelle { gap: 4px; }
  .ps__tkopf, .ps__treihe { grid-template-columns: minmax(0, 1fr) 84px; gap: 0 6px; }
  .ps__tkopf .ps__tkette { display: none; }
  .ps__treihe { padding: 3px 0; font-size: 20px; }
  .ps__treihe .ps__tkette { grid-column: 1; grid-row: 2; font-size: 14px; }
  .ps__tfeld { grid-column: 2; grid-row: 1 / span 2; }
  .ps__tabelle--kurz .ps__tfeld { grid-row: 1; }
  .ps__tfeld .st-eingabe { width: 52px; height: 38px; }
  .ps__paare { gap: 6px; }
  .ps__kuerzen { gap: 6px; }
  .ps__weggelegt { height: 74px; gap: 6px; padding: 3px; }
  .ps__zweier { grid-template-rows: 28px 2px 28px; gap: 2px; width: 32px; }
  .ps__zweier button { width: 32px; height: 28px; font-size: 17px; }
  .ps__probe { gap: 4px; }
  .ps__pkopf, .ps__preihe { grid-template-columns: 74px repeat(var(--spalten), 78px); gap: 6px; }
  .ps__preihe { padding-top: 4px; font-size: 21px; }
  .ps__preihe .st-eingabe { height: 38px; font-size: 19px; }
  .ps__rechenweg { gap: 2px; }
  .ps__stand { width: 130px; height: 42px; font-size: 23px; }
  .ps__schritt { width: 130px; height: 32px; font-size: 19px; }
  .ps__pfeil { left: 6px; }
  .ps__stand .st-eingabe, .ps__schritt .st-eingabe { top: -3px; width: 42px; height: 32px; font-size: 17px; }
  .ps__schritt .st-eingabe { top: 0; height: 28px; }
  .ps__luecken { gap: 4px; }
  .ps__lzeile { grid-template-columns: 80px 12px 80px 12px 56px; gap: 4px; min-height: 50px; font-size: 21px; }
  .ps__luecke { height: 46px; font-size: 21px; }
  .ps__paar { width: 104px; height: 58px; padding: 0; grid-template-rows: 15px auto 15px; border-width: 2px; }
  .ps__paar b { font-size: 18px; }
  .ps__paar small { font-size: 12px; line-height: 15px; }
  .ps__rang { width: 72px; height: 116px; padding: 4px; }
  .ps__rang b { font-size: 23px; }
  .ps__rang span { font-size: 17px; }
}
</style>
