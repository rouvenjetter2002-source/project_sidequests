<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Terme mit mehreren Buchstaben». Schritt 1: Säcke mit Murmeln füllen, Rechenschritte ordnen, den Fehler in einer Rechnung finden, Klammern setzen.
   Schritt 2: Waren in den Korb legen, Terme mit a und b schreiben, Preise einsetzen und passende Preise suchen.
   Schritt 3: Stäbe zusammenschieben, Teile in Felder sortieren, Behauptungen mit Zahlen prüfen, Zahlenmauer mit Termen.
   Schritt 4: Packungen öffnen, Zeichen nach einem Minus vor der Klammer drehen, Paare finden, Klammern Zeile für Zeile auflösen.
   Überall wird Zeile für Zeile gerechnet. Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { kettenTipp, klammerWert, VORRAT, type TermBilder, type TermStation } from '../../api/lernenSek2L3'
import { korbTerm, PREIS_MAX, preisLoesungen, preisTipp, termTipp } from '../../api/lernenSek2L3Zwei'
import { fasseTipp, istGeordnet, mauerTipp, stabTerm } from '../../api/lernenSek2L3Fassen'
import { klammerTipp } from '../../api/lernenSek2L3Klammer'
import { stuecke } from '../../api/rechenZeilen'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import StabStueck from './StabStueck.vue'
import StationFortschritt from './StationFortschritt.vue'
import TermBild from './TermBild.vue'
import WareBild from './WareBild.vue'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: TermStation; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const aufgaben = props.daten.aufgaben
const f = useAufgabenFolge({ start: props.start, anzahl: aufgaben.length, versuche: () => 2, hinweise: (i) => aufgaben[i]?.hinweise ?? [], fertig: (ok, h) => emit('fertig', ok, h), naechste: () => leeren() })
const { rede, nr, ausgang, tipp, hinweisNr, hinweisText, wackeln, alleFertig } = f
const jetzt = computed(() => aufgaben[Math.min(nr.value, aufgaben.length - 1)])
/** Die Sätze gelten so lange, bis eine Aufgabe neue bringt */
const redeText = computed(() => aufgaben.slice(0, nr.value + 1).reduce((t, a) => a.rede ?? t, props.daten.rede))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => redeText.value, rede)
const spielt = computed(() => rede.value >= 2 && !alleFertig.value && ausgang.value[nr.value] === 'offen')
const gemacht = computed(() => rede.value >= 2 && ausgang.value[Math.min(nr.value, aufgaben.length - 1)] !== 'offen')

const zahl = ref(f.z('zahl', ''))
const wahl = ref<number | null>(f.z<number | null>('wahl', null))
const satz = ref(f.z('satz', ''))
const muster = ref(f.z('muster', false))
/** Murmeln im Sack */
const drin = ref(f.z('drin', 0))
/** Kette: Feld → eingetippte Zahl */
const ein = ref<Record<number, string>>(f.z('ein', {}))
const falschesFeld = ref(-1)
/** Schritte ordnen: Platz → Karte, und die angetippte Karte */
const plaetze = ref<Record<number, number>>(f.z('plaetze', {}))
const gewaehlt = ref<number | null>(null)
/** Klammern: Plätze der gewählten Zeichen */
const klammern = ref<number[]>(f.z('klammern', []))
/** Korb: Nummern der Waren, die aus dem Regal genommen sind (Sorte ⋅ 10 + Platz) */
const raus = ref<number[]>(f.z('raus', []))
/** Eingestellte Preise und alle passenden, die das Kind schon hat */
const preise = ref<[number, number]>(f.z('preise', [1, 1]))
const gefunden = ref<[number, number][]>(f.z('gefunden', []))
const sorte = (s: number) => raus.value.filter((x) => Math.floor(x / 10) === s).length
const korb = computed((): [number, number] => (jetzt.value.bild.art === 'korb' ? jetzt.value.bild.korb : [0, 0]))
const summe = (p: number[]) => korb.value[0] * p[0] + korb.value[1] * p[1]
/** Stäbe schieben: Reihenfolge der Stäbe (leer: wie am Anfang) */
const folge = ref<number[]>(f.z('folge', []))
/** Karten in Feldern: Karte → Feld */
const feld = ref<Record<number, number>>(f.z('feld', {}))
/** Mauer: «Reihe-Platz» → Term */
const steine = ref<Record<string, string>>(f.z('steine', {}))
const falscheSteine = ref<string[]>([])
const reihe = computed(() => { const b = jetzt.value.bild; return b.art !== 'staebe' ? [] : folge.value.length ? folge.value : b.staebe.map((_, i) => i) })
const staebe = computed(() => { const b = jetzt.value.bild; return b.art === 'staebe' ? reihe.value.map((i) => b.staebe[i]) : [] })
/** Offene Packungen und eingestellte Zeichen */
const offen = ref<number[]>(f.z('offen', []))
const dreh = ref<Record<number, string>>(f.z('dreh', {}))
function leeren() { offen.value = []; dreh.value = {}; folge.value = []; feld.value = {}; steine.value = {}; falscheSteine.value = []; raus.value = []; preise.value = [1, 1]; zahl.value = ''; wahl.value = null; drin.value = 0; ein.value = {}; falschesFeld.value = -1; plaetze.value = {}; gewaehlt.value = null; klammern.value = [] }
function anders() { tipp.value = ''; falschesFeld.value = -1; falscheSteine.value = [] }
const bild = computed((): TermBilder => {
  const a = jetzt.value, b = gemacht.value && a.geloest ? a.geloest : a.bild
  if (a.art === 'schieben' && b.art === 'staebe' && !gemacht.value) return { ...b, term: stabTerm(staebe.value) }
  if (b.art !== 'korb') return b
  if (a.art === 'legen' && !gemacht.value) return { ...b, korb: [sorte(0), sorte(1)], term: a.live ? korbTerm(sorte(0), sorte(1)) : b.term }
  return a.art === 'preise' && gemacht.value ? { ...b, preise: gefunden.value.at(-1) } : b
})

/* ---------- Ziehen, Wischen, Tippen ---------- */
/** Diese Murmeln hat der Finger beim Wischen berührt. Schon die zweite zeigt: Das Kind wischt */
const beruehrt = ref<string[]>([])
type Teil = { art: 'murmel' | 'ware' | 'karte' | 'platz' | 'klammer' | 'stab' | 'teil'; i: number }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<Teil>({
  darf: () => spielt.value,
  fallen: (t, ziel) => {
    if (t.art === 'murmel') { if (beruehrt.value.length < 2 && ziel === 'sack') lege(1) }
    else if (t.art === 'ware') legeWaren(ziel)
    else if (t.art === 'klammer') { if (ziel !== null) klammereBis(t.i, Number(ziel)) }
    else if (t.art === 'stab') { if (ziel !== null) schiebeStab(t.i, Number(ziel)) }
    else if (t.art === 'teil' || jetzt.value.art === 'sortieren') legeTeil(t.i, ziel === null ? null : Number(ziel))
    else if (t.art === 'karte') legeKarte(t.i, ziel === null ? null : Number(ziel))
    else { const k = plaetze.value[t.i]; if (k !== undefined && ziel !== String(t.i)) legeKarte(k, ziel === null ? null : Number(ziel)) }
  },
})
function schiebe(e: PointerEvent) {
  schieb(e)
  const z = zug.value
  if (z?.aktiv && z.teil.art === 'ware') {
    const i = z.ueber?.startsWith('w') ? Number(z.ueber.slice(1)) : -1
    if (i < 0 || raus.value.includes(i) || beruehrt.value.includes(`w${i}`)) return
    beruehrt.value = [...beruehrt.value, `w${i}`]
    return
  }
  if (!z?.aktiv || z.teil.art !== 'murmel') return
  const m = z.ueber?.startsWith('m') ? z.ueber : null
  if (!m || beruehrt.value.includes(m) || Number(m.slice(1)) > VORRAT - drin.value) return
  beruehrt.value = [...beruehrt.value, m]
  /* Ab der zweiten Murmel rollen alle berührten in den Sack */
  if (beruehrt.value.length >= 2) lege(beruehrt.value.length === 2 ? 2 : 1)
}
/** Beim Ziehen zum Korb streift der Finger oft noch das Stück daneben: Das zählt nicht. Wer wischt, legt alle berührten hinein */
function legeWaren(ziel: string | null) {
  const l = beruehrt.value.map((x) => Number(x.slice(1)))
  if (ziel === 'korb') nimm(l.length > 2 ? l : l.slice(0, 1))
  else if (l.length > 1) nimm(l)
}
const imRegal = computed(() => (zug.value?.aktiv && zug.value.teil.art === 'ware' ? [...raus.value, ...beruehrt.value.map((x) => Number(x.slice(1)))] : raus.value))
function greifTeil(e: PointerEvent, i: number) {
  const art = jetzt.value.art
  if (art === 'fuellen') { beruehrt.value = [`m${i}`]; greif(e, { art: 'murmel', i }) }
  else if (art === 'legen') { if (!raus.value.includes(i)) { beruehrt.value = [`w${i}`]; greif(e, { art: 'ware', i }) } }
  else if (art === 'schieben') greif(e, { art: 'stab', i })
  else if (art === 'sortieren') greif(e, { art: 'teil', i })
  else if (art === 'klammern') greif(e, { art: 'klammer', i })
  else if (art === 'ordnen' && plaetze.value[i] !== undefined) greif(e, { art: 'platz', i })
}
function tippe(i: number) {
  if (!spielt.value) return
  const a = jetzt.value
  if (a.bild.art === 'packungen') offen.value = offen.value.includes(i) ? offen.value.filter((x) => x !== i) : [...offen.value, i]
  else if (a.art === 'dreher') { dreh.value = { ...dreh.value, [i]: dreh.value[i] === '−' ? '+' : '−' }; anders() }
  else if (a.art === 'fuellen') lege(1)
  else if (a.art === 'schieben') { if (gewaehlt.value === null) gewaehlt.value = i; else { if (gewaehlt.value !== i) schiebeStab(gewaehlt.value, i); gewaehlt.value = null } }
  else if (a.art === 'sortieren') { if (gewaehlt.value !== null) legeTeil(gewaehlt.value, i) }
  else if (a.art === 'legen') nimm([i])
  else if (a.art === 'finde') { wahl.value = i; anders() }
  else if (a.art === 'klammern') { if (i % 2) { klammern.value = klammern.value.includes(i) ? klammern.value.filter((x) => x !== i) : [...klammern.value, i].sort((x, y) => x - y); anders() } }
  else if (a.art === 'ordnen') { if (gewaehlt.value !== null) legeKarte(gewaehlt.value, i); else if (plaetze.value[i] !== undefined) legeKarte(plaetze.value[i], null) }
}
function lege(d: number) { if (!spielt.value) return; drin.value = Math.min(VORRAT, Math.max(0, drin.value + d)); anders() }
function nimm(l: number[]) { if (spielt.value) { raus.value = [...new Set([...raus.value, ...l])]; anders() } }
/** Ein Stück zurück: aus dem Korb ins Regal, oder eine Murmel aus dem Sack */
function zurueck(s: number) {
  if (jetzt.value.art !== 'legen') { lege(-1); return }
  const letzte = raus.value.filter((x) => Math.floor(x / 10) === s).at(-1)
  if (spielt.value && letzte !== undefined) { raus.value = raus.value.filter((x) => x !== letzte); anders() }
}
function stelle(s: number, d: number) {
  if (!spielt.value) return
  const n: [number, number] = [...preise.value]
  n[s] = Math.min(PREIS_MAX, Math.max(1, n[s] + d)); preise.value = n; anders()
}
/** Über Zahlen gezogen: Alle Zeichen dazwischen kommen in eine Klammer */
function klammereBis(von: number, bis: number) {
  const [a, b] = von < bis ? [von, bis] : [bis, von], neu = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((i) => i % 2)
  if (neu.length) { klammern.value = [...new Set([...klammern.value, ...neu])].sort((x, y) => x - y); anders() }
}
function legeKarte(k: number, q: number | null) {
  if (!spielt.value) return
  const n = Object.fromEntries(Object.entries(plaetze.value).filter(([p, x]) => x !== k && Number(p) !== q)) as Record<number, number>
  if (q !== null) n[q] = k
  plaetze.value = n; gewaehlt.value = null; anders()
}
/** Ein Stab kommt an den Platz eines anderen, die übrigen rutschen nach */
function schiebeStab(stab: number, ziel: number) {
  if (!spielt.value || stab === ziel) return
  const l = [...reihe.value], nach = l.indexOf(ziel)
  l.splice(l.indexOf(stab), 1); l.splice(nach, 0, stab)
  folge.value = l; anders()
}
function legeTeil(k: number, q: number | null) {
  if (!spielt.value) return
  const n = { ...feld.value }
  if (q === null) delete n[k]; else n[k] = q
  feld.value = n; gewaehlt.value = null; anders()
}
const inFeld = computed(() => { const a = jetzt.value, z = zug.value; return a.art === 'sortieren' && !gemacht.value && a.bild.art === 'felder' ? a.bild.felder.map((_, q) => a.karten.map((t, k): [number, string] => [k, t]).filter(([k]) => feld.value[k] === q && !(z?.aktiv && z.teil.art === 'teil' && z.teil.i === k))) : undefined })
function schreibeStein(p: string, t: string) { if (spielt.value) { steine.value = { ...steine.value, [p]: bereinigeTermFeld(t) }; anders() } }
function tippeKarte(k: number) { if (spielt.value) gewaehlt.value = gewaehlt.value === k ? null : k }
const liegt = (k: number) => feld.value[k] !== undefined || Object.values(plaetze.value).includes(k) || (!!zug.value?.aktiv && zug.value.teil.art === 'karte' && zug.value.teil.i === k)
const gelegt = computed(() => { const a = jetzt.value; return a.art === 'ordnen' && spielt.value ? a.richtig.map((_, i) => (plaetze.value[i] === undefined || (zug.value?.aktiv && zug.value.teil.art === 'platz' && zug.value.teil.i === i) ? undefined : a.karten[plaetze.value[i]])) : undefined })
const inHand = computed(() => { const z = zug.value, a = jetzt.value; return z?.aktiv && a.art === 'sortieren' ? a.karten[z.teil.i] : !z?.aktiv || a.art !== 'ordnen' ? '' : z.teil.art === 'karte' ? a.karten[z.teil.i] : a.karten[plaetze.value[z.teil.i]] ?? '' })
const wareInHand = computed(() => { const z = zug.value, b = jetzt.value.bild; return z?.aktiv && z.teil.art === 'ware' && b.art === 'korb' ? b.waren[Math.floor(z.teil.i / 10)].bild : null })
const stabInHand = computed(() => { const z = zug.value, b = jetzt.value.bild; return z?.aktiv && z.teil.art === 'stab' && b.art === 'staebe' ? { s: b.staebe[z.teil.i], breite: z.breite } : null })
const murmelInHand = computed(() => !!zug.value?.aktiv && zug.value.teil.art === 'murmel' && beruehrt.value.length < 2)

/* ---------- Kette ---------- */
/** Die Zeilen in Stücke zerlegt; Felder sind über alle Zeilen nummeriert */
const kette = computed(() => {
  const a = jetzt.value
  if (a.art !== 'kette') return []
  let k = 0
  return a.zeilen.map((z) => ({ z, teile: stuecke(z.text).map((s) => ({ ...s, feld: s.neu ? k++ : -1 })) }))
})
const felder = computed(() => kette.value.flatMap((z) => z.teile.filter((t) => t.neu).map((t) => ({ soll: Number(t.text), zeile: z.z }))))

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const termFeld = (e: Event) => { const el = e.target as HTMLInputElement; el.value = bereinigeTermFeld(el.value); return el.value }
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'fuellen') return drin.value > 0
  if (a.art === 'kette') return felder.value.every((_, i) => !!ein.value[i])
  if (a.art === 'ordnen') return a.richtig.every((_, i) => plaetze.value[i] !== undefined)
  if (a.art === 'klammern' || a.art === 'preise') return true
  if (a.art === 'legen') return raus.value.length > 0
  if (a.art === 'schieben') return folge.value.length > 0
  if (a.art === 'sortieren') return a.karten.every((_, k) => feld.value[k] !== undefined)
  if (a.art === 'dreher') return a.richtig.every((_, i) => !!dreh.value[i])
  if (a.art === 'seiten') return !!ein.value[0] && !!ein.value[1]
  if (a.art === 'mauer' && a.bild.art === 'mauer') return a.bild.fehlt.every((p) => !!steine.value[p.join('-')]?.trim())
  return a.art === 'zahl' || a.art === 'term' ? zahl.value !== '' : wahl.value !== null
})
const schonDa = (p: number[]) => gefunden.value.some((x) => x[0] === p[0] && x[1] === p[1])
function merkePreise() { gefunden.value = [...gefunden.value, preise.value] }
function loesen() {
  const a = jetzt.value
  tipp.value = ''; falschesFeld.value = -1
  if (a.art === 'fuellen') drin.value = a.richtig
  else if (a.art === 'zahl') zahl.value = String(a.richtig)
  else if (a.art === 'term') zahl.value = a.frage.richtig
  else if (a.art === 'legen') raus.value = a.ziel.flatMap((n, k) => Array.from({ length: n }, (_, i) => k * 10 + i))
  else if (a.art === 'preise') preise.value = [...preisLoesungen(korb.value[0], korb.value[1], a.betrag).find((x) => !schonDa(x))!]
  else if (a.art === 'schieben' && a.bild.art === 'staebe') { const b = a.bild.staebe; folge.value = [...b.keys()].sort((x, y) => b[x].localeCompare(b[y]) || x - y) }
  else if (a.art === 'sortieren') feld.value = Object.fromEntries(a.soll.map((q, k) => [k, q]))
  else if (a.art === 'dreher') dreh.value = Object.fromEntries(a.richtig.map((z, i) => [i, z]))
  else if (a.art === 'seiten') ein.value = { 0: String(a.richtig[0]), 1: String(a.richtig[1]) }
  else if (a.art === 'mauer' && a.bild.art === 'mauer') { const b = a.bild; falscheSteine.value = []; steine.value = Object.fromEntries(b.fehlt.map(([y, x]) => [`${y}-${x}`, b.reihen[y][x]])) }
  else if (a.art === 'kette') ein.value = Object.fromEntries(felder.value.map((x, i) => [i, String(x.soll)]))
  else if (a.art === 'ordnen') plaetze.value = Object.fromEntries(a.richtig.map((k, i) => [i, k]))
  else if (a.art === 'finde') wahl.value = a.falsch
  else if (a.art === 'klammern') klammern.value = [...a.loesung]
  else if (a.art === 'wahl') wahl.value = a.richtig
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'fuellen') { if (drin.value === a.richtig) f.richtig(); else f.falsch(a.fallen[drin.value] ?? a.tipp, loesen) }
  else if (a.art === 'zahl') { const w = Number(zahl.value); if (w === a.richtig) f.richtig(); else f.falsch(a.fallen[w] ?? a.tipp, loesen) }
  else if (a.art === 'dreher') { const i = a.richtig.findIndex((z, k) => dreh.value[k] !== z); if (i < 0) f.richtig(); else f.falsch(a.tipps[i], loesen) }
  else if (a.art === 'term' && !('waren' in a.frage)) {
    const t = 'lang' in a.frage ? fasseTipp(a.frage, zahl.value) : klammerTipp(a.frage, zahl.value)
    if (!t) f.richtig(); else if (t.kurz) tipp.value = t.text; else f.falsch(t.text, loesen)
  }
  else if (a.art === 'schieben') { if (istGeordnet(staebe.value)) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'sortieren') {
    const falsch = a.soll.map((_, k) => k).filter((k) => feld.value[k] !== a.soll[k])
    if (!falsch.length) { f.richtig(); return }
    feld.value = Object.fromEntries(Object.entries(feld.value).filter(([k]) => !falsch.includes(Number(k))))
    f.falsch(a.tipp, loesen)
  }
  else if (a.art === 'seiten') {
    const i = a.richtig.findIndex((w, k) => Number(ein.value[k]) !== w)
    if (i < 0) f.richtig(); else { f.falsch(`${a.seiten[i]} stimmt noch nicht. ${a.tipp}`, loesen); if (spielt.value) falschesFeld.value = i }
  }
  else if (a.art === 'mauer' && a.bild.art === 'mauer') {
    const b = a.bild, l = b.fehlt.map((p) => ({ p: p.join('-'), t: mauerTipp(b, p, steine.value[p.join('-')] ?? '') })).filter((x) => x.t), echt = l.find((x) => !x.t!.kurz)
    if (!l.length) f.richtig()
    else { if (echt) f.falsch(echt.t!.text, loesen); else tipp.value = l[0].t!.text; if (spielt.value) falscheSteine.value = l.map((x) => x.p) }
  }
  else if (a.art === 'term' && 'waren' in a.frage) {
    if (termStimmt(zahl.value, a.frage.richtig)) { f.richtig(); return }
    const t = termTipp(a.frage, zahl.value)
    if (t.kurz) tipp.value = t.text; else f.falsch(t.text, loesen)
  }
  else if (a.art === 'legen') {
    const s = a.ziel.findIndex((n, k) => n !== sorte(k))
    if (s < 0) f.richtig(); else f.falsch(`${a.bild.art === 'korb' ? a.bild.waren[s].viele : ''}: Hier ${sorte(s) < a.ziel[s] ? 'fehlt noch etwas' : 'liegt zu viel'} im Korb.`, loesen)
  }
  else if (a.art === 'preise') {
    if (summe(preise.value) !== a.betrag) f.falsch(preisTipp(korb.value[0], korb.value[1], a.betrag, preise.value), () => { loesen(); merkePreise() })
    else if (a.anders && schonDa(preise.value)) tipp.value = 'Diese Preise hattest du schon. Finde andere.'
    else { merkePreise(); f.richtig() }
  }
  else if (a.art === 'wahl') { if (wahl.value === a.richtig) f.richtig(); else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
  else if (a.art === 'finde') { if (wahl.value === a.falsch) f.richtig(); else f.falsch(wahl.value! > a.falsch ? 'Der Fehler ist schon vorher passiert. Prüfe die Zeilen davor.' : a.tipp, loesen) }
  else if (a.art === 'kette') {
    const i = felder.value.findIndex((x, k) => Number(ein.value[k]) !== x.soll)
    if (i < 0) f.richtig(); else { f.falsch(kettenTipp(felder.value[i].zeile), loesen); if (spielt.value) falschesFeld.value = i }
  }
  else if (a.art === 'ordnen') {
    const falsch = a.richtig.map((_, i) => i).filter((i) => plaetze.value[i] !== a.richtig[i])
    if (!falsch.length) { f.richtig(); return }
    const text = a.tipps[plaetze.value[falsch[0]]]
    /* Was falsch liegt, kommt zurück, der Rest bleibt */
    plaetze.value = Object.fromEntries(Object.entries(plaetze.value).filter(([p]) => !falsch.includes(Number(p))))
    f.falsch(text, loesen)
  }
  else if (a.art === 'klammern' && a.bild.art === 'klammern') {
    const w = klammerWert(a.bild, klammern.value)
    if (w === a.bild.ziel) f.richtig(); else f.falsch(`So gibt die Rechnung ${String(w).replace('-', '−')}. Es soll ${a.bild.ziel} sein.`, loesen)
  }
}
standMelden(() => ({ ...f.stand(), zahl: zahl.value, wahl: wahl.value, satz: satz.value, muster: muster.value, drin: drin.value, ein: ein.value, plaetze: plaetze.value, klammern: klammern.value, raus: raus.value, preise: preise.value, gefunden: gefunden.value, folge: folge.value, feld: feld.value, steine: steine.value, offen: offen.value, dreh: dreh.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true } else loesen()
}
defineExpose({ richtigEinsetzen })
/** Bei den Preisen steht, was das Kind gefunden hat */
const danach = (i: number) => {
  const a = aufgaben[i]
  if (a.art !== 'preise') return a.danach
  const p = gefunden.value[aufgaben.slice(0, i).filter((x) => x.art === 'preise').length]
  return p ? `a = ${p[0]} und b = ${p[1]} passen: ${korb.value[0]} ⋅ ${p[0]} + ${korb.value[1]} ⋅ ${p[1]} = ${a.betrag}` : ''
}
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st tm" @pointermove="schiebe" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild tm__bild" :aria-label="daten.bildText">
      <TermBild
        :class="{ 'st-wackel': wackeln && !['zahl', 'term', 'kette', 'wahl', 'seiten', 'mauer'].includes(jetzt.art) }" :bild="bild" :aktiv="spielt" :ueber="zug?.aktiv ? zug.ueber : null"
        :drin="jetzt.art === 'fuellen' && !gemacht ? drin : undefined" :tippbar="jetzt.art === 'finde' && spielt" :gewaehlt="jetzt.art === 'schieben' ? gewaehlt : wahl" :klammern="jetzt.art === 'klammern' && !gemacht ? klammern : undefined" :gelegt="gelegt"
        @greif="greifTeil" @tippe="(i) => getippt(() => tippe(i))" @weg="(k) => (jetzt.art === 'sortieren' ? getippt(() => (gewaehlt === null ? legeTeil(k, null) : legeTeil(gewaehlt, feld[k]))) : zurueck(k))" @preis="stelle"
        :offen="bild.art === 'packungen' && bild.zu ? offen : undefined" :dreh="jetzt.art === 'dreher' && !gemacht ? dreh : undefined" :reihe="jetzt.art === 'schieben' && !gemacht ? reihe : undefined" :in-feld="inFeld" :steine="jetzt.art === 'mauer' && !gemacht ? steine : undefined" :falsche-steine="falscheSteine" @stein="schreibeStein" @enter="pruefen"
        :raus="jetzt.art === 'legen' && !gemacht ? imRegal : undefined" :preise="jetzt.art === 'preise' && !gemacht ? preise : undefined" :betrag="jetzt.art === 'preise' && jetzt.live && !gemacht ? `${summe(preise)} Franken` : undefined"
      />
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
        <p v-else-if="ausgang[i] !== 'offen'" class="st-satz">{{ danach(i) }}</p>
        <template v-else-if="i === nr">
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="zahl" @input="zahl = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'term'" class="st-satz">Term: <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term" :value="zahl" @input="zahl = termFeld($event); anders()" @keydown.enter.prevent="pruefen" /></p>
          <div v-if="a.art === 'kette'" class="tm__kette">
            <p>{{ a.start }}</p>
            <p v-for="(z, q) in kette" :key="q">= <template v-for="(t, k) in z.teile" :key="k"><input v-if="t.neu" class="st-eingabe" :class="{ 'st-eingabe--falsch': falschesFeld === t.feld }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Zeile ${q + 2}, neue Zahl`" :value="ein[t.feld] ?? ''" @input="ein = { ...ein, [t.feld]: nurZahl($event) }; anders()" @keydown.enter.prevent="pruefen" /><template v-else>{{ t.text }}</template></template></p>
          </div>
          <div v-if="a.art === 'seiten'" class="tm__seiten">
            <label v-for="(t, k) in a.seiten" :key="t"><span>{{ a.zaehlen ? `${t}:` : `${t} gibt` }}</span><input class="st-eingabe" :class="{ 'st-eingabe--falsch': falschesFeld === k }" type="text" inputmode="numeric" autocomplete="off" :value="ein[k] ?? ''" @input="ein = { ...ein, [k]: nurZahl($event) }; anders()" @keydown.enter.prevent="pruefen" /></label>
          </div>
          <div v-if="a.art === 'ordnen' || a.art === 'sortieren'" class="tm__karten" :class="{ 'tm__karten--teile': a.art === 'sortieren' }" role="group" aria-label="Karten">
            <button v-for="(x, k) in a.karten" :key="k" type="button" class="tm__karte" :class="{ 'tm__karte--fort': liegt(k), 'tm__karte--an': gewaehlt === k }" :disabled="a.art === 'sortieren' ? feld[k] !== undefined : Object.values(plaetze).includes(k)" @pointerdown="greif($event, { art: 'karte', i: k })" @click="getippt(() => tippeKarte(k))">{{ x }}</button>
          </div>
          <div v-if="a.art === 'wahl'" class="tm__wahl wahlgruppe" role="radiogroup">
            <button v-for="(t, k) in a.antworten" :key="k" type="button" class="wahlknopf tm__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" @click="wahl = k; anders()">{{ t }}</button>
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
    <Teleport to="body">
      <span v-if="inHand && zug" class="tm__karte tm__hand" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ inHand }}</span>
      <span v-if="stabInHand && zug" class="tm__hand" :style="{ width: `${stabInHand.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -50%)` }" aria-hidden="true"><StabStueck :sorte="stabInHand.s" /></span>
      <span v-if="wareInHand && zug" class="tm__hand tm__ware" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -50%)` }" aria-hidden="true"><WareBild :bild="wareInHand" /></span>
      <span v-if="murmelInHand && zug" class="tm__hand tm__murmel" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -50%)` }" aria-hidden="true" />
    </Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.tm__bild { display: flex; flex-direction: column; justify-content: center; min-height: 270px; box-sizing: border-box; }
.tm__kette { display: grid; gap: 8px; font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.tm__kette p { margin: 0; white-space: nowrap; }
.tm__kette p:first-child { padding-left: 19px; }
.tm__kette .st-eingabe { width: 72px; height: 44px; }
.tm__karten { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.tm__karte { box-sizing: border-box; display: grid; place-items: center; min-height: 48px; padding: 4px 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.tm__karten--teile { grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); }
.tm__seiten { display: grid; gap: 10px; justify-items: start; }
.tm__seiten label { display: grid; grid-template-columns: minmax(130px, auto) auto; align-items: center; gap: 12px; font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.tm__karte--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.tm__karte--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.tm__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; }
.tm__murmel { width: 28px; height: 28px; border-radius: 50%; background: var(--aufg-antwort-a-1); }
.tm__ware { width: 52px; height: 52px; }
.tm__wahl { display: grid; gap: 12px; }
.tm__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
@media (max-width: 760px) {
  .tm__bild { position: sticky; top: 6px; z-index: 2; min-height: 0; padding: 8px 6px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .tm__kette { font-size: 19px; }
  .tm__kette p:first-child { padding-left: 16px; }
  .tm__kette .st-eingabe { width: 60px; margin: 0 2px; }
  .tm__karten { gap: 8px; }
  .tm__karten--teile { grid-template-columns: repeat(auto-fit, minmax(54px, 1fr)); }
  .tm__seiten label { font-size: 19px; }
  .tm__karte { padding: 4px 6px; font-size: 16px; }
  .tm__antwort { font-size: 17px; }
}
</style>
