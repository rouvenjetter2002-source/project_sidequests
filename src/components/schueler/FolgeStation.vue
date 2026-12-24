<script setup lang="ts">
/* Stationen der 2. Sek, Lektion «Besondere Folgen». Schritt 1: Türme stapeln, Lücken füllen, eigene Folge einstellen, Wege über eine Treppe finden.
   Schritt 2: Reihen einer Treppe legen, zwei Treppen zum Rechteck zusammensetzen, Terme schreiben, eine Treppe grösser ziehen.
   Schritt 3: Zuwachs über die Bögen schreiben, Folgen nach ihrer Regel sortieren, eine falsche Zahl finden, zwei Folgen um die Wette laufen lassen.
   Schritt 4: Schichten zu einem Würfel stapeln, Terme zu Bildern legen, aus einem Vorrat den grössten Würfel bauen.
   Auf schwer schreibt das Kind auch einen eigenen Satz (keine Note). */
import { computed, ref } from 'vue'
import { fibo, lueckenTipp, START_MAX, startPaare, wegeUeber, type Folge, type FolgeAufgabe, type FolgeBilder } from '../../api/lernenSek2L2'
import { dreieck, passtGedreht, treppenTermGleich } from '../../api/lernenSek2L2Treppe'
import { REGELN, regelTipp } from '../../api/lernenSek2L2Regeln'
import { standMelden, type StandDaten } from '../../composables/stationStand'
import FolgeBild from './FolgeBild.vue'
import KaestchenTurm from './KaestchenTurm.vue'
import RegelFelder from './RegelFelder.vue'
import KleinWuerfel from './KleinWuerfel.vue'
import StationFortschritt from './StationFortschritt.vue'
import TreppenFigur from './TreppenFigur.vue'
import WuerfelFelder from './WuerfelFelder.vue'
import { useAufgabenFolge } from './aufgabenFolge'
import { useEinstieg } from './einstieg'
import { useZiehen } from './ziehen'

const props = defineProps<{ daten: Folge; start?: StandDaten }>()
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
/** Türme auf dem leeren Platz, zuerst der untere */
const gelegt = ref<number[]>(f.z('gelegt', []))
/** Lücken: Platz → eingetippte Zahl */
const ein = ref<Record<number, string>>(f.z('ein', {}))
/** Eigene Folge: die zwei Startzahlen. vorher: das zuletzt gefundene Paar */
const erste = aufgaben.find((a) => a.art === 'start')
const paar = ref<[number, number]>(f.z('paar', erste?.art === 'start' ? [...erste.von] : [1, 1]))
const vorher = ref<[number, number] | null>(f.z<[number, number] | null>('vorher', null))
/** Treppe: Schritte des jetzigen Wegs und alle gefundenen Wege */
const schritte = ref<number[]>([])
const gefunden = ref<string[]>(f.z('gefunden', []))
const doppelt = ref('')
/** Treppe aus Kästchen: so viele liegen in der leeren Reihe, so ist die zweite Treppe gedreht, liegt sie an der ersten, so viele Reihen sind gebaut */
const inReihe = ref(f.z('inReihe', 0))
const viertel = ref(f.z('viertel', 0))
const angelegt = ref(f.z('angelegt', false))
const startReihen = (() => { const a = aufgaben.find((x) => x.art === 'bauen'); return a?.bild.art === 'stufen' ? a.bild.reihen : 1 })()
const gebaut = ref(f.z('gebaut', startReihen))
/** Sortieren: Karte → Feld, und die angetippte Karte. Wettlauf: So weit ist das Kind gegangen */
const korb = ref<Record<number, number>>(f.z('korb', {}))
const gewaehlt = ref<number | null>(null)
const lauf = ref(f.z('lauf', 1))
function leeren() {
  korb.value = {}; gewaehlt.value = null; lauf.value = 1
  zahl.value = ''; wahl.value = null; gelegt.value = []; ein.value = {}; schritte.value = []; gefunden.value = []; doppelt.value = ''
  inReihe.value = 0; viertel.value = 0; angelegt.value = false
  const a = jetzt.value
  if (a.art === 'start' && a.fest !== undefined) paar.value = [...a.von]
}
function anders() { tipp.value = '' }

/* ---------- Bild ---------- */
const folge = computed(() => { const a = jetzt.value; return a.art === 'start' ? fibo(paar.value[0], paar.value[1], a.stelle) : a.art === 'zahl' && a.probieren ? fibo(paar.value[0], paar.value[1], a.probieren) : null })
const bild = computed((): FolgeBilder => {
  const a = jetzt.value
  if (folge.value && a.bild.art === 'karten') return { ...a.bild, zahlen: folge.value }
  if (a.art === 'bauen' && a.bild.art === 'stufen') return { ...a.bild, reihen: gebaut.value }
  if (a.art === 'rennen' && a.bild.art === 'wettlauf') return { ...a.bild, stelle: lauf.value }
  if (a.art === 'vorrat' && a.bild.art === 'wuerfel') return { ...a.bild, figuren: [{ k: lauf.value, seite: lauf.value }] }
  return gemacht.value && a.geloest ? a.geloest : a.bild
})
const feld = (i: number) => { const a = jetzt.value; return a.art === 'luecken' && !gemacht.value && a.offen.includes(i) }

const anfassbar = computed(() => ['stapeln', 'wege', 'legen', 'anlegen', 'bauen', 'sortieren', 'schichten', 'zuordnen'].includes(jetzt.value.art))
/* ---------- Türme ziehen, Figur ziehen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({
  darf: () => spielt.value && anfassbar.value,
  fallen: (i, ziel) => { if (jetzt.value.art === 'schichten') { if (ziel === 'turm') schichte(1) } else if (mitKarten.value) legeKarte(i, ziel === null ? null : Number(ziel)); else if (jetzt.value.art === 'anlegen') { angelegt.value = ziel === 'platz'; anders() } else if (jetzt.value.art === 'wege') { if (ziel !== null) geh(Number(ziel)) } else if (ziel === 'neu') lege(i) },
})
function lege(i: number) { if (!spielt.value || gelegt.value.includes(i)) return; gelegt.value = [...gelegt.value, i].slice(-2); anders() }
function tippeTurm(i: number) { if (gelegt.value.includes(i)) { gelegt.value = gelegt.value.filter((x) => x !== i); anders() } else lege(i) }
const turm = computed(() => { const b = jetzt.value.bild; return b.art === 'tuerme' && zug.value?.aktiv ? { n: b.hoehen[zug.value.teil], max: b.max } : null })

/* ---------- Treppe aus Kästchen ---------- */
/** So gross ist ein Kästchen gerade auf dem Bildschirm: Die Treppe unter dem Finger ist gleich gross */
const kasten = ref(20)
function greifTeil(e: PointerEvent, i: number) {
  const svg = (e.currentTarget as SVGElement).ownerSVGElement
  if (svg) kasten.value = 20 * (svg.getScreenCTM()?.a ?? 1)
  greif(e, i)
}
function tippe(i: number) {
  if (jetzt.value.art === 'schichten') schichte(1)
  else if (jetzt.value.art === 'anlegen') { if (spielt.value) { angelegt.value = !angelegt.value; anders() } }
  else if (jetzt.value.art === 'wege') geh(i)
  else tippeTurm(i)
}
const stufen = computed(() => { const a = jetzt.value, s = spielt.value; return { gelegt: s && a.art === 'legen' ? inReihe.value : 0, viertel: a.art === 'anlegen' ? viertel.value : 0, daran: a.art === 'anlegen' && angelegt.value, fort: a.art === 'anlegen' && !!zug.value?.aktiv, max: a.art === 'bauen' ? a.max : undefined } })
const treppeInHand = computed(() => { const a = jetzt.value; return a.art === 'anlegen' && zug.value?.aktiv && a.bild.art === 'stufen' ? a.bild.reihen : 0 })
function baue(n: number) { const a = jetzt.value; if (!spielt.value || a.art !== 'bauen' || n < 1 || n > a.max) return; gebaut.value = n; anders() }

/* ---------- Schichten ---------- */
function schichte(d: 1 | -1) { const a = jetzt.value, n = inReihe.value + d; if (!spielt.value || a.art !== 'schichten' || n < 0 || n > a.kante + 2) return; inReihe.value = n; anders() }
const schichtInHand = computed(() => { const a = jetzt.value; return a.art === 'schichten' && zug.value?.aktiv ? a.kante : 0 })

/** Das Bild wackelt selbst, nicht sein Rahmen: Der würde danach neu eingeblendet */
const wackelt = computed(() => wackeln.value && ['stapeln', 'luecken', 'eintragen', 'sortieren', 'finde', 'schichten', 'zuordnen'].includes(jetzt.value.art))

/* ---------- Bögen, Sortieren, Wettlauf ---------- */
const bogen = computed(() => { const a = jetzt.value; return !spielt.value ? undefined : a.art === 'eintragen' ? { felder: a.felder, ein: ein.value } : a.art === 'finde' ? { tippbar: true, gewaehlt: wahl.value } : undefined })
const mitKarten = computed(() => jetzt.value.art === 'sortieren' || jetzt.value.art === 'zuordnen')
/** Was auf den Karten steht */
const aufKarten = (a: FolgeAufgabe): string[] => (a.art === 'sortieren' ? a.folgen.map((x) => x.zahlen.join(', ')) : a.art === 'zuordnen' ? a.karten : [])
function legeKarte(k: number, q: number | null) { if (!spielt.value) return; const n = { ...korb.value }; /* Unter ein Bild passt nur eine Karte */ if (jetzt.value.art === 'zuordnen') for (const x of Object.keys(n).map(Number)) if (n[x] === q) delete n[x]; if (q === null) delete n[k]; else n[k] = q; korb.value = n; gewaehlt.value = null; anders() }
function tippeKarte(k: number) { if (!spielt.value) return; if (korb.value[k] !== undefined) legeKarte(k, null); else gewaehlt.value = gewaehlt.value === k ? null : k }
function tippeFeld(q: number) { if (gewaehlt.value !== null) legeKarte(gewaehlt.value, q) }
const zieht = (k: number) => !!zug.value?.aktiv && zug.value.teil === k
const laufMax = computed(() => { const a = jetzt.value; return a.art === 'vorrat' ? a.max : a.art === 'rennen' && a.bild.art === 'wettlauf' ? a.bild.bis : 1 })
function laufe(d: 1 | -1) { const n = lauf.value + d; if (!spielt.value || n < 1 || n > laufMax.value) return; lauf.value = n; anders() }

/* ---------- Eigene Folge einstellen ---------- */
const festErste = computed(() => { const a = jetzt.value; return a.art === 'start' && a.fest !== undefined })
const verstellbar = computed(() => { const a = jetzt.value; return a.art === 'start' || (a.art === 'zahl' && !!a.probieren) })
function stelle(k: 0 | 1, d: 1 | -1) {
  const w = paar.value[k] + d
  if (!spielt.value || w < 1 || w > START_MAX) return
  paar.value = k ? [paar.value[0], w] : [w, paar.value[1]]; anders()
}

/* ---------- Treppe ---------- */
const steht = computed(() => schritte.value.reduce((a, b) => a + b, 0))
const betreten = computed(() => schritte.value.map((_, i) => schritte.value.slice(0, i + 1).reduce((a, b) => a + b, 0)))
const wegText = computed(() => schritte.value.join(' + '))
function geh(ziel: number) {
  const a = jetzt.value
  if (!spielt.value || a.art !== 'wege' || steht.value === a.stufen || ziel === steht.value) return
  const weit = ziel - steht.value
  if (weit !== 1 && weit !== 2) { doppelt.value = weit < 0 ? 'Die Figur geht nur hinauf.' : 'Ein Schritt ist höchstens 2 Stufen gross.'; return }
  schritte.value = [...schritte.value, weit]; doppelt.value = ''; anders()
  if (steht.value !== a.stufen) return
  /* Der fertige Weg kommt in die Liste, die Figur beginnt wieder am Boden */
  const w = wegText.value
  f.spaeter(() => { if (gefunden.value.includes(w)) doppelt.value = `Den Weg ${w} hast du schon.`; else gefunden.value = [...gefunden.value, w]; schritte.value = [] }, 450)
}

/* ---------- Prüfen ---------- */
const nurZahl = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); return el.value }
const nurTerm = (e: Event) => { const el = e.target as HTMLInputElement; el.value = el.value.replace(/[^\dnN+\-−*⋅·:÷/()²³^\s]/g, '').slice(0, 24); return el.value }
const HOCHZAHL = 'Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².'
const kannPruefen = computed(() => {
  const a = jetzt.value
  if (!spielt.value) return false
  if (a.art === 'stapeln') return gelegt.value.length === 2
  if (a.art === 'luecken') return a.offen.every((i) => !!ein.value[i])
  if (a.art === 'start') return true
  if (a.art === 'wege') return gefunden.value.length > 0 && !schritte.value.length
  if (a.art === 'legen') return inReihe.value > 0
  if (a.art === 'anlegen') return angelegt.value
  if (a.art === 'bauen') return true
  if (a.art === 'eintragen') return a.felder.every((_, i) => !!ein.value[i])
  if (a.art === 'sortieren') return a.folgen.every((_, k) => korb.value[k] !== undefined)
  if (a.art === 'rennen' || a.art === 'vorrat') return lauf.value > 1
  if (a.art === 'schichten') return inReihe.value > 0
  if (a.art === 'zuordnen') return Object.keys(korb.value).length === a.figuren.length
  if (a.art === 'zahlen') return a.richtig.every((_, i) => !!ein.value[i])
  return a.art === 'zahl' || a.art === 'term' ? zahl.value !== '' : wahl.value !== null
})
const gleich = (p: [number, number], q: [number, number] | null) => !!q && p[0] === q[0] && p[1] === q[1]
function loesen() {
  const a = jetzt.value
  if (a.art === 'stapeln' && a.bild.art === 'tuerme') { const n = a.bild.hoehen.length; gelegt.value = [n - 2, n - 1] }
  else if (a.art === 'zahl') zahl.value = String(a.richtig)
  else if (a.art === 'wahl') wahl.value = a.richtig
  else if (a.art === 'luecken') ein.value = Object.fromEntries(a.offen.map((i) => [i, String(a.zahlen[i])]))
  else if (a.art === 'wege') { schritte.value = []; gefunden.value = wegeUeber(a.stufen) }
  else if (a.art === 'term') zahl.value = a.richtig
  else if (a.art === 'zahlen') ein.value = Object.fromEntries(a.richtig.map((w, i) => [i, String(w)]))
  else if (a.art === 'eintragen') ein.value = Object.fromEntries(a.felder.map((x, i) => [i, String(x.richtig)]))
  else if (a.art === 'sortieren') korb.value = Object.fromEntries(a.folgen.map((x, k) => [k, REGELN.indexOf(x.regel)]))
  else if (a.art === 'finde') wahl.value = a.falsch
  else if (a.art === 'rennen') lauf.value = a.ziel
  else if (a.art === 'vorrat') lauf.value = a.richtig
  else if (a.art === 'schichten') inReihe.value = a.kante
  else if (a.art === 'zuordnen') korb.value = Object.fromEntries(a.richtig.map((k, q) => [k, q]))
  else if (a.art === 'legen') inReihe.value = a.richtig
  else if (a.art === 'anlegen') { viertel.value = 2; angelegt.value = true }
  else if (a.art === 'bauen') { while (dreieck(gebaut.value) !== a.vorrat) gebaut.value += dreieck(gebaut.value) < a.vorrat ? 1 : -1 }
  else if (a.art === 'start') {
    paar.value = startPaare(a.stelle, a.ziel).find((p) => (a.fest === undefined || p[0] === a.fest) && !(a.andere && gleich(p, vorher.value)))!
    vorher.value = [...paar.value]
  }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = jetzt.value
  if (a.art === 'stapeln') { const n = a.bild.art === 'tuerme' ? a.bild.hoehen.length : 0; if (gelegt.value.includes(n - 1) && gelegt.value.includes(n - 2)) f.richtig(); else f.falsch(a.tipp, () => loesen()) }
  else if (a.art === 'zahl') { const w = Number(zahl.value); if (w === a.richtig) f.richtig(); else f.falsch(a.fallen[w] ?? a.tipp, loesen) }
  else if (a.art === 'wahl') { if (a.schaetzen || wahl.value === a.richtig) f.richtig(); else f.falsch(a.tipps[wahl.value!] || a.tipp, loesen) }
  else if (a.art === 'luecken') { const i = a.offen.find((x) => Number(ein.value[x]) !== a.zahlen[x]); if (i === undefined) f.richtig(); else f.falsch(lueckenTipp(a, i, Number(ein.value[i])), loesen) }
  else if (a.art === 'wege') { if (gefunden.value.length === wegeUeber(a.stufen).length) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'term') { if (treppenTermGleich(zahl.value, a.richtig)) f.richtig(); else f.falsch(a.fallen.find(([t]) => treppenTermGleich(zahl.value, t))?.[1] ?? a.tipp, loesen) }
  else if (a.art === 'zahlen') {
    const w = a.richtig.map((_, i) => Number(ein.value[i])), soll = a.tausch && w[0] === a.richtig[1] ? [w[0], a.richtig[0], ...a.richtig.slice(2)] : a.richtig
    const i = w.findIndex((x, k) => x !== soll[k])
    if (i < 0) f.richtig(); else f.falsch(a.fallen[i][w[i]] ?? a.tipp, loesen)
  }
  else if (a.art === 'eintragen') { const x = a.felder.find((y, i) => Number(ein.value[i]) !== y.richtig); if (!x) f.richtig(); else f.falsch(x.tipp, loesen) }
  else if (a.art === 'finde') { if (wahl.value === a.falsch) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'rennen') { if (lauf.value === a.ziel) f.richtig(); else f.falsch(lauf.value < a.ziel ? `Bei der ${lauf.value}. Zahl ist B noch nicht grösser als A. Geh weiter.` : 'Hier ist B grösser. Aber war B schon vorher einmal grösser? Geh zurück.', loesen) }
  else if (a.art === 'vorrat') { const n = lauf.value; if (n === a.richtig) f.richtig(); else f.falsch(n < a.richtig ? 'Der Vorrat reicht noch für einen grösseren Würfel.' : `Dafür brauchst du ${n} ⋅ ${n} ⋅ ${n} Kleinwürfel. So viele hast du nicht.`, loesen) }
  else if (a.art === 'schichten') { if (inReihe.value === a.kante) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'zuordnen') {
    const falsch = a.richtig.map((_, q) => q).filter((q) => korb.value[a.richtig[q]] !== q)
    if (!falsch.length) { f.richtig(); return }
    /* Was falsch liegt, kommt zurück, der Rest bleibt */
    korb.value = Object.fromEntries(Object.entries(korb.value).filter(([, q]) => !falsch.includes(q)))
    f.falsch(a.tipps[falsch[0]], loesen)
  }
  else if (a.art === 'sortieren') {
    const falsch = a.folgen.map((x, k) => ({ ...x, k })).filter((x) => REGELN[korb.value[x.k]] !== x.regel)
    if (!falsch.length) { f.richtig(); return }
    const [x] = falsch, tippText = `${x.zahlen.join(', ')}: ${regelTipp(REGELN[korb.value[x.k]], x.zahlen)}`
    /* Was falsch liegt, kommt zurück, der Rest bleibt */
    korb.value = Object.fromEntries(Object.entries(korb.value).filter(([k]) => !falsch.some((y) => y.k === Number(k))))
    f.falsch(tippText, loesen)
  }
  else if (a.art === 'legen') { if (inReihe.value === a.richtig) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'anlegen') { if (passtGedreht(viertel.value)) f.richtig(); else f.falsch(a.tipp, loesen) }
  else if (a.art === 'bauen') { const n = dreieck(gebaut.value); if (n === a.vorrat) f.richtig(); else f.falsch(`Diese Treppe braucht ${n} Kästchen. Das sind ${n < a.vorrat ? 'zu wenige' : 'zu viele'}.`, loesen) }
  else if (a.art === 'start') {
    const w = folge.value![a.stelle - 1]
    if (w !== a.ziel) f.falsch(`Deine ${a.stelle}. Zahl ist ${w}. Das ist ${w < a.ziel ? 'zu klein' : 'zu gross'}.`, loesen)
    else if (a.andere && gleich(paar.value, vorher.value)) f.falsch('Mit diesen Startzahlen hast du es schon geschafft. Suche ein anderes Paar.', loesen)
    else { vorher.value = [...paar.value]; f.richtig() }
  }
}
standMelden(() => ({ ...f.stand(), zahl: zahl.value, wahl: wahl.value, satz: satz.value, muster: muster.value, gelegt: gelegt.value, ein: ein.value, paar: paar.value, vorher: vorher.value, gefunden: gefunden.value, inReihe: inReihe.value, viertel: viertel.value, angelegt: angelegt.value, gebaut: gebaut.value, korb: korb.value, lauf: lauf.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) rede.value = 2
  if (!spielt.value) return
  const a = jetzt.value
  if (a.art === 'satz') { satz.value = a.muster; muster.value = true }
  else if (a.art === 'start') { const v = vorher.value; loesen(); vorher.value = v }
  else loesen()
}
defineExpose({ richtigEinsetzen })
const farbe = (k: number) => `wahlknopf--${'abcd'[k]}`
</script>

<template>
  <div class="st fs" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <div class="st-rede" aria-live="polite">
      <p v-for="(t, k) in saetze" :key="t" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>

    <section class="st-bild fs__bild" :aria-label="daten.bildText">
      <RegelFelder v-if="jetzt.art === 'sortieren'" :class="{ 'st-wackel': wackelt }" :folgen="jetzt.folgen" :korb="korb" :ueber="zug?.aktiv ? zug.ueber : null" :wartet="gewaehlt !== null" :aktiv="spielt" @feld="tippeFeld" @greif="greif" @tippe="(k) => getippt(() => tippeKarte(k))" />
      <WuerfelFelder v-else-if="jetzt.art === 'zuordnen'" :class="{ 'st-wackel': wackelt }" :figuren="jetzt.figuren" :karten="jetzt.karten" :korb="korb" :ueber="zug?.aktiv ? zug.ueber : null" :wartet="gewaehlt !== null" :aktiv="spielt" @feld="tippeFeld" @greif="greif" @tippe="(k) => getippt(() => tippeKarte(k))" />
      <FolgeBild v-else :schichten="jetzt.art === 'schichten' && !gemacht ? inReihe : undefined" @schicht-weg="getippt(() => schichte(-1))" :class="{ 'st-wackel': wackelt }" :bogen="bogen" @eingabe="(k, e) => { ein = { ...ein, [k]: nurZahl(e) }; anders() }" @enter="pruefen" @waehle="(i) => { wahl = i; anders() }" :bild="bild" :aktiv="spielt && anfassbar" :stufen="stufen" :gelegt="jetzt.art === 'stapeln' && spielt ? gelegt : undefined" :ueber="zug?.aktiv ? zug.ueber : null" :steht="steht" :betreten="betreten" @greif="greifTeil" @tippe="(i) => getippt(() => tippe(i))" @reihe="(k) => { inReihe = k; anders() }" @reihen="baue" @zurueck="getippt(() => { gelegt = []; anders() })">
        <template v-if="jetzt.art === 'luecken' && !gemacht" #karte="{ i }">
          <input v-if="feld(i)" class="st-eingabe fs__feld" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${i + 1}. Zahl`" :disabled="!spielt" :value="ein[i] ?? ''" @input="ein = { ...ein, [i]: nurZahl($event) }; anders()" @keydown.enter.prevent="pruefen" />
          <span v-else class="fs__karte"><b>{{ jetzt.zahlen[i] }}</b></span>
        </template>
      </FolgeBild>
      <div v-if="jetzt.art === 'anlegen' && spielt" class="fs__steller"><button type="button" class="fs__knopf fs__drehen" @click="viertel += 1; anders()">Drehen</button></div>
      <div v-if="jetzt.art === 'bauen' && spielt" class="fs__steller">
        <div class="fs__start" role="group" aria-label="Anzahl Reihen einstellen">
          <span>Reihen</span>
          <button type="button" class="fs__knopf" :disabled="gebaut <= 1" aria-label="Eine Reihe weniger" @click="baue(gebaut - 1)">−</button>
          <b aria-live="polite">{{ gebaut }}</b>
          <button type="button" class="fs__knopf" :disabled="gebaut >= jetzt.max" aria-label="Eine Reihe mehr" @click="baue(gebaut + 1)">+</button>
        </div>
      </div>
      <div v-if="(jetzt.art === 'rennen' || jetzt.art === 'vorrat') && spielt" class="fs__steller">
        <div class="fs__start fs__start--breit" role="group" :aria-label="jetzt.art === 'vorrat' ? 'Kante des Würfels einstellen' : 'Zahl für Zahl weitergehen'">
          <button type="button" class="fs__knopf" :disabled="lauf <= 1" :aria-label="jetzt.art === 'vorrat' ? 'Kante kürzer machen' : 'Eine Zahl zurück'" @click="laufe(-1)">−</button>
          <b aria-live="polite">{{ jetzt.art === 'vorrat' ? `Kante ${lauf}` : `${lauf}. Zahl` }}</b>
          <button type="button" class="fs__knopf" :disabled="lauf >= laufMax" :aria-label="jetzt.art === 'vorrat' ? 'Kante länger machen' : 'Eine Zahl weiter'" @click="laufe(1)">+</button>
        </div>
      </div>
      <div v-if="verstellbar && spielt" class="fs__steller">
        <div v-for="k in ([0, 1] as const)" :key="k" class="fs__start" role="group" :aria-label="`${k + 1}. Zahl einstellen`">
          <span>{{ k + 1 }}. Zahl</span>
          <button type="button" class="fs__knopf" :disabled="paar[k] <= 1 || (!k && festErste)" :aria-label="`${k + 1}. Zahl kleiner machen`" @click="stelle(k, -1)">−</button>
          <b aria-live="polite">{{ paar[k] }}</b>
          <button type="button" class="fs__knopf" :disabled="paar[k] >= START_MAX || (!k && festErste)" :aria-label="`${k + 1}. Zahl grösser machen`" @click="stelle(k, 1)">+</button>
        </div>
      </div>
      <div v-if="jetzt.art === 'wege'" class="fs__wege" aria-live="polite">
        <p>{{ doppelt || (wegText ? `Dein Weg: ${wegText}` : 'Dein Weg beginnt am Boden.') }}</p>
        <div class="fs__liste"><span v-for="w in gefunden" :key="w" class="fs__weg">{{ w }}</span></div>
      </div>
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
          <p v-if="a.art === 'zahl'" class="st-satz">{{ a.vor }}<input class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" aria-label="Deine Zahl" :value="zahl" @input="zahl = nurZahl($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'term'" class="st-satz">{{ a.vor }}<input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. 4(n+3)" aria-label="Dein Term" :value="zahl" @input="zahl = nurTerm($event); anders()" @keydown.enter.prevent="pruefen" />{{ a.nach }}</p>
          <p v-if="a.art === 'term' && /[²³]/.test(a.richtig)" class="st-satz fs__hochzahl">{{ HOCHZAHL }}</p>
          <p v-if="a.art === 'zahlen'" class="st-satz"><template v-for="(t, k) in a.teile" :key="k">{{ t }}<input v-if="k < a.richtig.length" class="st-eingabe" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`${k + 1}. Zahl`" :value="ein[k] ?? ''" @input="ein = { ...ein, [k]: nurZahl($event) }; anders()" @keydown.enter.prevent="pruefen" /></template></p>
          <div v-if="a.art === 'sortieren' || a.art === 'zuordnen'" class="fs__karten" role="group" aria-label="Karten">
            <button v-for="(x, k) in aufKarten(a)" :key="k" type="button" class="fs__folge" :class="{ 'fs__folge--term': a.art === 'zuordnen', 'fs__folge--fort': korb[k] !== undefined || zieht(k), 'fs__folge--an': gewaehlt === k }" :disabled="korb[k] !== undefined" @pointerdown="greif($event, k)" @click="getippt(() => tippeKarte(k))">{{ x }}</button>
          </div>
          <div v-if="a.art === 'wahl'" class="fs__wahl wahlgruppe" role="radiogroup">
            <button v-for="(t, k) in a.antworten" :key="k" type="button" class="wahlknopf fs__antwort" :class="[farbe(k), { 'wahlknopf--an': wahl === k }]" role="radio" :aria-checked="wahl === k" @click="wahl = k; anders()">{{ t }}</button>
          </div>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf" :disabled="!kannPruefen" @click="pruefen">{{ a.art === 'wege' ? 'Das sind alle' : 'Prüfen' }}</button>
            <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="f.hinweis">Hinweis</button>
          </div>
        </template>
        <p v-if="i === nr && hinweisNr > 0 && ausgang[i] === 'offen'" class="st-meldung st-meldung--hinweis">{{ hinweisText }}</p>
        <p v-if="i === nr && tipp" :key="tipp" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
      </section>
      <p v-if="alleFertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <Teleport to="body"><span v-if="turm && zug" class="fs__hand" :style="{ '--k': `min(22px, ${150 / turm.max}px)`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true"><KaestchenTurm :n="turm.n" :farbe="gelegt.length === 1 ? 'b' : 'a'" /></span>
      <span v-if="treppeInHand && zug" class="fs__hand fs__hand--treppe" :style="{ width: `${kasten * (treppeInHand + 2)}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -50%) rotate(${viertel * 90}deg)` }" aria-hidden="true"><TreppenFigur :bild="{ art: 'stufen', reihen: treppeInHand, platz: treppeInHand, neu: treppeInHand }" still /></span></Teleport>
    <Teleport to="body"><span v-if="mitKarten && zug?.aktiv" class="fs__folge fs__hand" :class="{ 'fs__folge--term': jetzt.art === 'zuordnen' }" :style="{ transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true">{{ aufKarten(jetzt)[zug.teil] }}</span>
      <span v-if="schichtInHand && zug" class="fs__hand" :style="{ width: `${kasten / 20 * schichtInHand * 1.42}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -50%)` }" aria-hidden="true"><KleinWuerfel :bild="{ art: 'wuerfel', figuren: [{ k: schichtInHand, schichten: 1 }] }" still /></span></Teleport>
    <StationFortschritt :schritte="ausgang" :nr="nr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.fs__bild { display: flex; flex-direction: column; justify-content: center; gap: 14px; }
.fs__feld { box-sizing: border-box; width: 100%; height: 64px; margin: 0; padding: 0; text-align: center; font-size: 26px; }
.fs__karte { display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 64px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 26px; font-weight: 800; }
.fs__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; }
.fs__hand--treppe :deep(.sf) { max-width: none; max-height: none; }
.fs__steller { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 32px; }
.fs__start { display: grid; grid-template-columns: 72px 52px 44px 52px; align-items: center; justify-items: center; font-size: 19px; font-weight: 700; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.fs__start b { font-size: 26px; }
.fs__knopf { width: 52px; height: 48px; padding: 0; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); color: var(--aufg-gold-text); font: inherit; font-size: 28px; font-weight: 800; line-height: 1; cursor: pointer; }
.fs__drehen { width: auto; padding: 0 24px; font-size: 20px; user-select: none; -webkit-user-select: none; }
.fs__knopf:disabled { opacity: 0.35; cursor: default; }
.fs__start--breit { grid-template-columns: 52px 124px 52px; }
/* Karten mit Folgen */
.fs__karten { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.fs__folge { box-sizing: border-box; display: grid; place-items: center; min-height: 48px; padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.fs__folge--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs__folge--fort { opacity: 0.25; cursor: default; border-style: dashed; }
.fs__folge--term { min-width: 84px; font-size: 22px; }
.st-satz.fs__hochzahl { font-size: 16px; font-weight: 400; color: var(--aufg-text-klein); }
.fs__wege { display: grid; gap: 8px; }
.fs__wege p { margin: 0; text-align: center; font-size: 19px; font-weight: 700; color: var(--aufg-frage-text); }
/* Platz für zwei Zeilen Wege: Das Bild springt nicht */
.fs__liste { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; gap: 8px; min-height: 76px; }
.fs__weg { box-sizing: border-box; height: 34px; padding: 0 12px; border: 2px solid var(--aufg-gold-rand); border-radius: 17px; background: var(--st-tafel); font-size: 17px; line-height: 30px; font-weight: 800; color: var(--aufg-gold-text); white-space: nowrap; }
.fs__wahl { display: grid; gap: 12px; }
.fs__antwort { min-height: 52px; padding: 10px 16px; font: inherit; font-size: 19px; line-height: 1.3; text-align: left; }
@media (max-width: 760px) {
  .fs__bild { position: sticky; top: 6px; z-index: 2; padding: 8px 6px; gap: 10px; background: linear-gradient(var(--aufg-zweit-flaeche), var(--aufg-zweit-flaeche)), var(--st-tafel); }
  .fs__feld, .fs__karte { height: 54px; font-size: 20px; border-radius: 9px; }
  .fs__start { font-size: 17px; }
  .fs__knopf { height: 44px; }
  .fs__weg { padding: 0 9px; font-size: 15px; }
  .fs__antwort { font-size: 17px; }
  .fs__karten { gap: 8px 6px; }
  .fs__folge { min-height: 44px; padding: 0 7px; font-size: 15px; }
  .fs__folge--term { min-width: 70px; font-size: 20px; }
}
</style>
