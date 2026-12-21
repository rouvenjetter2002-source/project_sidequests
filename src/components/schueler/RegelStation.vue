<script setup lang="ts">
/* Schritt 2, Stationen «Die Regel beschreiben»: Sätze mit Lücken (Auswahl oder Zahl) zu einer Reihe.
   Zwei Versuche pro Satz: 1. Fehler = Tipp (ohne Lösung), 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { Regel, RegelAufgabe, RegelLuecke } from '../../api/lernenL1'
import { termGleich } from '../../api/termPruefen'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import HoelzchenReihe from './HoelzchenReihe.vue'
import LueckenDropdown from './LueckenDropdown.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'
import StationFortschritt from './StationFortschritt.vue'
import { useEinstieg } from './einstieg'

const props = defineProps<{ daten: Regel; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten]; ueben: [] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const n = props.daten.aufgaben.length
const rede = ref(z('rede', 1))
const { saetze, sichtbar, weiterSatz } = useEinstieg(() => props.daten.rede, rede)
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
/** Übungsvorschlag nach einer gezeigten Lösung: höchstens 2 Übungen pro Station */
const uebAnzahl = ref(z('uebAnzahl', 0))
const angebot = ref(false)
const ueben = ref<Regel | null>(null)
const uebenRef = ref<{ richtigEinsetzen: () => void } | null>(null)
const kannUeben = (i: number) => !!props.daten.ersatz && uebAnzahl.value < 2 && !props.daten.aufgaben[i]?.frei
function uebenStarten() {
  const r = props.daten.ersatz?.(aNr.value, uebAnzahl.value)
  angebot.value = false
  if (!r) { weiter(0); return }
  uebAnzahl.value += 1
  emit('ueben')
  ueben.value = r
}
function uebenFertig() { ueben.value = null; weiter(0) }
const aNr = ref(z('aNr', 0))
const ausgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('ausgang', props.daten.aufgaben.map(() => 'offen' as const)))
const werte = ref<string[][]>(z('werte', props.daten.aufgaben.map((a) => a.luecken.map((l, j) => (a.vorgabe?.includes(j) ? l.richtig : '')))))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
/** Kein Hinweis steht vorab da: Hinweise erscheinen nur nach dem Klick auf «Hinweis» */
const startHinweise = (_nr: number) => 0
/** Einstieg mit Sätzen: 0 bis 3, ein Satz pro «Weiter» (nur bei Stationen mit Vorführung) */
const einstieg = ref(z('einstieg', 0))
const hinweisNr = ref(z('hinweisNr', startHinweise(0)))
/** Eigene Worte: Text und Stand je Aufgabe */
const freiText = ref<string[]>(z('freiText', props.daten.aufgaben.map(() => '')))
const freiPhase = ref<('schreiben' | 'vergleich')[]>(z('freiPhase', props.daten.aufgaben.map(() => 'schreiben' as const)))
const freiOk = computed(() => freiText.value[aNr.value]?.trim().length >= 12)
function freiFertig() { if (freiOk.value) freiPhase.value[aNr.value] = 'vergleich' }
function freiVergleich() { if (freiPhase.value[aNr.value] === 'vergleich') { ausgang.value[aNr.value] = 'richtig'; weiter(500) } }
const wackeln = ref(false)
/** Nach einem Fehler: welche Lücken sind noch falsch (zeigt nur «hier stimmt es nicht», nie die Lösung) */
const falsch = ref<boolean[]>([])
const fertigGemeldet = ref(false)
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))
const fertig = computed(() => aNr.value >= n)
const bogenAktiv = computed(() => rede.value >= 2 && !fertig.value && !!props.daten.aufgaben[aNr.value]?.bogen && ausgang.value[aNr.value] === 'offen')
/** Eine gelöste Sprung-Aufgabe: die Bögen mit den richtigen Zahlen bleiben im Bild stehen */
const bogenGeloestNr = computed(() => (rede.value >= 2 ? props.daten.aufgaben.findIndex((a, i) => !!a.bogen && ausgang.value[i] !== 'offen') : -1))
const bogenSichtbar = computed(() => bogenAktiv.value || bogenGeloestNr.value >= 0)
const aktuell = computed(() => props.daten.aufgaben[aNr.value])
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
/** Stimmt die Eingabe? Terme gelten in jeder gleichwertigen Schreibweise (3n+1 und 1+3n), alles andere muss genau passen */
const stimmt = (l: RegelLuecke, eingabe: string) => (l.art === 'term' ? termGleich(eingabe, l.richtig) : norm(eingabe) === norm(l.richtig))
/** Meldung nach der gezeigten Lösung: nur, wo sie etwas sagt (nicht bei Antippen oder eigenen Worten) */
const loesungMeldung = (a: RegelAufgabe) => (a.antippen || a.frei ? '' : a.imBild ? bild.art === 'zahlen' && bild.titel ? 'So stimmen die Preise.' : 'So heisst die richtige Reihe.' : a.bogen ? 'So gross sind die Sprünge.' : 'So stimmt der Satz.')
/** Antippen: Nummern der angetippten Plättchen je Aufgabe */
const getippt = ref<number[][]>(z('getippt', props.daten.aufgaben.map(() => [])))
function antippenSetzen(i: number, pt: number, an: boolean) {
  const a = props.daten.aufgaben[i]
  if (!a.antippen || i !== aNr.value || ausgang.value[i] !== 'offen' || fertig.value) return
  const da = getippt.value[i].includes(pt)
  if (an === da) return
  getippt.value[i] = an ? [...getippt.value[i], pt] : getippt.value[i].filter((x) => x !== pt)
  tipp.value = ''
}
const antippenStimmt = (i: number) => {
  const a = props.daten.aufgaben[i].antippen
  return !!a && [...getippt.value[i]].sort((x, y) => x - y).join(',') === [...a.richtig].sort((x, y) => x - y).join(',')
}
const kannPruefen = computed(() => !fertig.value && (aktuell.value?.antippen ? getippt.value[aNr.value].length > 0 : werte.value[aNr.value].every((w) => w.trim() !== '')))
const alleRichtig = () => ausgang.value.every((a) => a === 'richtig')

function setzen(j: number, w: string) {
  if (fertig.value || ausgang.value[aNr.value] !== 'offen') return
  werte.value[aNr.value][j] = w
  if (falsch.value[j]) falsch.value[j] = false
  tipp.value = ''
}
function zahlEingabe(j: number, e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.,]/g, '').slice(0, 4)
  setzen(j, el.value)
}
function termEingabe(j: number, e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9nN+\-−*⋅·()²^\s]/g, '').slice(0, 14)
  setzen(j, el.value)
}
function weiterRede() {
  const v = props.daten.vorfuehrung
  const ei = props.daten.einstieg
  if (ei && rede.value < 2 && einstieg.value < ei.saetze.length) { einstieg.value += 1; return }
  if (v && rede.value < 2 && einstieg.value < v.saetze.length - 1) { einstieg.value += 1; return }
  /* Bei Vorführung und Beispielreihe steht der Text der Aufgabe schon ganz da: kein weiterer Klick nötig */
  if (v || ei) { rede.value = 2; return }
  weiterSatz()
}
/** Vorführung: nach dem 3. Satz leuchtet die vorgeführte Figur, danach steht die Rechnung da */
/* Einstieg mit Beispielreihe: Solange Sätze der Beispielreihe dran sind, zeigt das Bild sie statt der Aufgabe */
const einstiegTexte = computed(() => (rede.value >= 2 ? [props.daten.rede] : [...(props.daten.einstieg?.saetze ?? []), props.daten.rede]))
const demoAktiv = computed(() => !!props.daten.einstieg && rede.value < 2 && einstieg.value < props.daten.einstieg.saetze.length)
const demoReihen = computed(() => {
  const e = props.daten.einstieg
  if (!e) return []
  const reihen: { zahlen: number[]; e: number; dazu?: number[] }[] = [{ zahlen: e.reihe, e: e.e, dazu: e.dazu }]
  if (e.art === 'vergleich' && e.reihe2 && e.e2) reihen.push({ zahlen: e.reihe2, e: e.e2 })
  return reihen
})
const demoArt = computed(() => props.daten.einstieg?.art)
/* Einstieg mit Plättchen-Bild und wachsender Rechnung (Schritt 3 und 4) */
const demo = computed(() => props.daten.einstieg?.demo)
const dSchritt = computed(() => demo.value?.schritte[Math.min(einstieg.value, demo.value.schritte.length - 1)] ?? { teile: 0 })
const dZeilen = computed(() => {
  const d = demo.value
  if (!d) return []
  const z: { idx: number; t: string; stil?: string }[][] = []
  d.teile.forEach((t, idx) => { (z[t.z] ??= []).push({ idx, t: t.t, stil: t.stil }) })
  return z
})
/** Welche Plättchen von Figur m leuchten (Nummern wie in PlaettchenFigur: zuerst das Startstück, dann die Gruppen) */
function dLeuchte(m: number): number[] {
  const d = demo.value
  const l = dSchritt.value.leuchte
  if (!d || !l || dSchritt.value.fig !== m) return []
  const von = l === 'gruppen' ? d.s : 0
  const bis = l === 'start' ? d.s : d.s + m * d.k
  return Array.from({ length: bis - von }, (_, i) => von + i)
}
/** Die gesuchte Zahl steht zuerst als «?» da (rückwärts) und erscheint am Ende */
const demoLeer = (zi: number) => demoArt.value === 'rueckwaerts' && zi === 0 && einstieg.value < 2
const demoChipDa = (zi: number) => !(demoArt.value === 'weiter' && zi === 3 && einstieg.value < 2)
const demoBogenDa = (zi: number) => einstieg.value >= 1 && !(demoArt.value === 'weiter' && zi === 2 && einstieg.value < 2) && !(demoArt.value === 'rueckwaerts' && zi === 0 && einstieg.value < 2)
const vfSchritt = computed(() => (props.daten.vorfuehrung ? (rede.value >= 2 ? 99 : einstieg.value) : -1))
function hinweis() {
  if (hinweisNr.value < (aktuell.value?.hinweise.length ?? 0)) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aktuell.value
  const ok = a.antippen ? antippenStimmt(aNr.value) : a.luecken.every((l, j) => stimmt(l, werte.value[aNr.value][j]))
  falsch.value = a.luecken.map((l, j) => !stimmt(l, werte.value[aNr.value][j]))
  if (ok) { werte.value[aNr.value] = a.luecken.map((l, j) => (l.art === 'term' ? l.richtig : werte.value[aNr.value][j])); ausgang.value[aNr.value] = 'richtig'; weiter(500); return }
  versuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; zeiten.push(window.setTimeout(() => { wackeln.value = false }, 500)) })
  if (versuch.value >= 2) { if (a.antippen) getippt.value[aNr.value] = [...a.antippen.richtig]; werte.value[aNr.value] = a.luecken.map((l) => l.richtig); ausgang.value[aNr.value] = 'loesung'; if (kannUeben(aNr.value)) angebot.value = true; else weiter(1600); return }
  tipp.value = a.tipp
}
function weiter(ms: number) {
  zeiten.push(window.setTimeout(() => {
    aNr.value += 1
    versuch.value = 0
    tipp.value = ''
    hinweisNr.value = startHinweise(aNr.value)
    falsch.value = []
    if (aNr.value >= n && !fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', alleRichtig(), hinweiseBenutzt.value) }
    else nextTick(() => document.querySelector<HTMLInputElement>('.rg__aktiv .rg__zahl, .rg__aktiv .rg__bogenzahl')?.focus())
  }, ms))
}

/** Eine schon beantwortete Aufgabe gilt beim Wiederöffnen als erledigt */
if (props.start) {
  if (aNr.value < n && ausgang.value[aNr.value] !== 'offen') { aNr.value += 1; versuch.value = 0; tipp.value = ''; hinweisNr.value = startHinweise(aNr.value) }
  if (aNr.value >= n) { fertigGemeldet.value = true; nextTick(() => emit('fertig', alleRichtig(), hinweiseBenutzt.value)) }
}
standMelden(() => ({ getippt: getippt.value, rede: rede.value, einstieg: einstieg.value, hinweiseBenutzt: hinweiseBenutzt.value, uebAnzahl: uebAnzahl.value, aNr: aNr.value, ausgang: ausgang.value, werte: werte.value, versuch: versuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value, freiText: freiText.value, freiPhase: freiPhase.value }), (s) => emit('stand', s))

/** Für die Lehrperson: trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (ueben.value) { uebenRef.value?.richtigEinsetzen(); return }
  if (rede.value < 2) { rede.value = 2; return }
  if (fertig.value) return
  if (aktuell.value.frei) { freiText.value[aNr.value] = aktuell.value.frei.muster; freiPhase.value[aNr.value] = 'vergleich'; return }
  if (aktuell.value.antippen) getippt.value[aNr.value] = [...aktuell.value.antippen.richtig]
  werte.value[aNr.value] = aktuell.value.luecken.map((l) => l.richtig)
  tipp.value = ''
}
defineExpose({ richtigEinsetzen })

/* ---------- Zahlen direkt in die Fragezeichen schreiben ---------- */
/** Die Aufgabe, deren Lücken in der Zahlenreihe stehen (nur erste Reihe) */
const bildAufgabe = props.daten.aufgaben.findIndex((a) => a.imBild)
/** Welche Lücke gehört zu Zahl «zi» der Reihe? -1 = keine */
const lueckeZuZahl = (zi: number) => (bildAufgabe >= 0 ? (props.daten.aufgaben[bildAufgabe].imBild ?? []).indexOf(zi) : -1)
/** Die Zahl ist gerade zum Eintippen offen */
const chipOffen = (zi: number) => rede.value >= 2 && lueckeZuZahl(zi) >= 0 && bildAufgabe === aNr.value && !fertig.value && ausgang.value[bildAufgabe] === 'offen'
/** Was in der Zahl steht, wenn sie schon beantwortet ist */
const chipWert = (zi: number) => (lueckeZuZahl(zi) >= 0 ? werte.value[bildAufgabe][lueckeZuZahl(zi)] : '')
const chipBeantwortet = (zi: number) => lueckeZuZahl(zi) >= 0 && ausgang.value[bildAufgabe] !== 'offen'
function chipEnter(zi: number) {
  const felder = Array.from(document.querySelectorAll<HTMLInputElement>('.rg__chipzahl'))
  const leer = felder.find((f) => f.value.trim() === '')
  if (leer) leer.focus()
  else pruefen()
  void zi
}
const ersteZahlFokus = () => nextTick(() => document.querySelector<HTMLInputElement>('.rg__chipzahl')?.focus())
if (bildAufgabe >= 0 && ausgang.value[bildAufgabe] === 'offen') watch(rede, (r) => { if (r >= 2) ersteZahlFokus() }, { immediate: true })

/* ---------- Karten in Lücken ziehen (oder antippen) ---------- */
interface Zug { text: string; x0: number; y0: number; dx: number; dy: number; massstab: number; bewegt: boolean }
const zieht = ref<Zug | null>(null)
/** Über welcher Lücke schwebt die Karte gerade? */
const ziel = ref<number | null>(null)
const istGelegt = (text: string) => werte.value[aNr.value]?.includes(text) ?? false
function lueckeBei(x: number, y: number): number | null {
  /* Die gezogene Karte liegt selbst unter dem Finger: darum alle Elemente an der Stelle prüfen */
  for (const el of document.elementsFromPoint(x, y)) {
    const slot = (el as HTMLElement).closest<HTMLElement>('[data-slot]')
    if (slot) return Number(slot.dataset.slot)
  }
  return null
}
function kartePacken(e: PointerEvent, text: string) {
  if (ausgang.value[aNr.value] !== 'offen') return
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  /* Die Seite kann vergrössert oder verkleinert sein: die Bewegung zählt in Seitenpunkten */
  const massstab = el.offsetWidth > 0 ? el.getBoundingClientRect().width / el.offsetWidth : 1
  zieht.value = { text, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, massstab, bewegt: false }
}
function karteBewegen(e: PointerEvent) {
  const z = zieht.value
  if (!z) return
  z.dx = (e.clientX - z.x0) / z.massstab
  z.dy = (e.clientY - z.y0) / z.massstab
  if (Math.abs(e.clientX - z.x0) + Math.abs(e.clientY - z.y0) > 8) z.bewegt = true
  ziel.value = z.bewegt ? lueckeBei(e.clientX, e.clientY) : null
}
function karteLoslassen(e: PointerEvent, text: string) {
  const z = zieht.value
  zieht.value = null
  ziel.value = null
  if (!z) return
  if (!z.bewegt) return karteLegen(text)
  const j = lueckeBei(e.clientX, e.clientY)
  if (j !== null) karteInLuecke(text, j)
}
/** Antippen oder Enter: die Karte kommt in die erste freie Lücke */
function karteLegen(text: string) {
  const j = werte.value[aNr.value].findIndex((w) => w === '')
  if (j >= 0) karteInLuecke(text, j)
}
function karteInLuecke(text: string, j: number) {
  if (ausgang.value[aNr.value] !== 'offen' || fertig.value) return
  setzen(j, text)
}
function karteZurueck(j: number) {
  if (ausgang.value[aNr.value] !== 'offen' || fertig.value) return
  setzen(j, '')
}
function bogenEnter() {
  const felder = Array.from(document.querySelectorAll<HTMLInputElement>('.rg__bogenzahl'))
  const leer = felder.find((f) => f.value.trim() === '')
  if (leer) leer.focus()
  else pruefen()
}

/** Satzzeichen am Anfang eines Satzstücks bleiben beim Feld davor (kein Umbruch zwischen Feld und Punkt) */
const vorn = (t: string) => /^[.,;:!?)]+/.exec(t)?.[0] ?? ''
const ohneVorn = (t: string) => t.slice(vorn(t).length)
const bild = props.daten.bild
/** Zusatzreihen unter dem Quadrat: Plättchen Nummer = Spalte ⋅ Höhe + Zeile von unten, die untersten «z» Zeilen */
const zusatzPunkte = (m: number, z: number) => Array.from({ length: m * z }, (_, i) => Math.floor(i / z) * (m + z) + (i % z))
const platzBis = bild.art === 'plaettchen' || bild.art === 'quadrat' ? bild.bis : 0
const wertText = (i: number, j: number) => werte.value[i][j]
const dropdownIndex = (i: number, j: number) => {
  const w = werte.value[i][j]
  return w === '' ? null : (props.daten.aufgaben[i].luecken[j].optionen ?? []).indexOf(w)
}
</script>

<template>
  <div v-if="ueben" class="st rg rg__ueben">
    <p class="st-auftrag st-auftrag--karte">Übung mit neuen Zahlen</p>
    <RegelStation ref="uebenRef" :daten="ueben" @fertig="uebenFertig" />
  </div>
  <div v-else class="st rg">
    <div v-if="!daten.vorfuehrung || rede < 2" class="st-rede" aria-live="polite">
      <template v-if="daten.vorfuehrung"><p v-for="(t, k) in daten.vorfuehrung.saetze" v-show="k <= einstieg" :key="k">{{ t }}</p></template>
      <template v-else-if="daten.einstieg"><p v-for="(t, k) in einstiegTexte" :key="k" :class="{ 'st-spaeter': rede < 2 && k > einstieg }">{{ t }}</p></template>
      <p v-else v-for="(t, k) in saetze" :key="k" :class="{ 'st-spaeter': !sichtbar(k) }">{{ t }}</p>
    </div>
    <section class="st-bild rg__kasten" :aria-label="daten.bildText">
      <div v-if="demoAktiv && demo" class="rg__plaett rg__pdemo" aria-hidden="true">
        <div class="rg__figuren">
          <div v-for="(m, mi) in demo.figuren" :key="m" class="rg__fig" :class="{ 'rg__fig--blass': dSchritt.fig !== undefined && m !== dSchritt.fig }" :style="{ '--i': mi }">
            <div class="rg__name">Figur {{ dSchritt.name === false ? '?' : m }}</div>
            <PlaettchenFigur :p="{ s: demo.s, k: demo.k }" :n="m" :platz-n="Math.max(...demo.figuren)" :markiert="dLeuchte(m)" mitte klein />
          </div>
        </div>
        <div class="rg__rzeilen">
          <div v-for="(zeile, zi) in dZeilen" :key="zi" class="rg__rechnung">
            <span v-for="tl in zeile" :key="tl.idx" class="rg__rteil" :class="{ 'rg__rda': dSchritt.teile > tl.idx, 'rg__rteil--falsch': tl.stil === 'falsch' }">{{ tl.t }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="demoAktiv" class="rg__reihen rg__demo" aria-hidden="true">
        <div v-for="(re, ri) in demoReihen" :key="ri" class="rg__reihe rg__reihe--bogen">
          <span v-if="demoReihen.length > 1" class="rg__reihenname">{{ ri === 0 ? 'X' : 'Y' }}</span>
          <template v-for="(zahl, zi) in re.zahlen" :key="zi">
            <span class="rg__chip rg__demochip" :class="{ 'rg__chip--leer': demoLeer(zi), 'rg__rda': demoChipDa(zi) }" :style="{ transitionDelay: `${zi * 0.2}s` }">
              <small>Figur {{ zi + 1 }}</small>
              <b>{{ demoLeer(zi) ? '?' : zahl }}</b>
            </span>
            <span v-if="zi < re.zahlen.length - 1" class="rg__sprung rg__demosprung" :class="{ 'rg__rda': demoBogenDa(zi) }">
              <span class="rg__bogenlinie"></span>
              <span class="rg__bogenfeld"><span class="rg__plus">+</span><b class="rg__demoe">{{ re.dazu ? re.dazu[zi] : re.e }}</b></span>
            </span>
          </template>
        </div>
      </div>
      <HoelzchenReihe v-else-if="bild.art === 'hoelzchen'" :folge="{ form: bild.form, bis: bild.bis, platz: bild.bis, anzahl: bild.anzahl }" />
      <div v-else-if="bild.art === 'quadrat'" class="rg__plaett">
      <div class="rg__figuren">
        <div v-for="m in bild.bis" :key="m" class="rg__fig" :style="{ '--i': m - 1 }">
          <PlaettchenFigur :p="{ s: 0, k: m + (bild.zusatz ?? 0) }" :n="m" :platz-n="platzBis" :markiert="zusatzPunkte(m, bild.zusatz ?? 0)" einfarbig mitte klein />
          <div class="rg__name rg__name--unten">Figur {{ m }}<template v-if="bild.anzahl">: {{ m * m + (bild.zusatz ?? 0) * m }}</template></div>
        </div>
      </div>
      </div>
      <div v-else-if="bild.art === 'plaettchen'" class="rg__plaett">
      <div class="rg__figuren">
        <div v-for="m in bild.bis" :key="m" class="rg__fig" :class="{ 'rg__fig--blass': vfSchritt >= 2 && daten.vorfuehrung && m !== daten.vorfuehrung.fig }" :style="{ '--i': m - 1 }">
          <div class="rg__name">Figur {{ m }}<template v-if="bild.anzahl">: {{ bild.s + bild.k * m }}</template></div>
          <PlaettchenFigur :p="{ s: bild.s, k: bild.k }" :n="m" :platz-n="platzBis" mitte klein />
        </div>
      </div>
      <div v-if="daten.vorfuehrung" class="rg__rechnung" aria-live="polite">
        <span class="rg__rterm" :class="{ 'rg__rda': vfSchritt >= 1 }">{{ daten.vorfuehrung.term }}</span>
        <span class="rg__rpfeil" :class="{ 'rg__rda': vfSchritt >= 2 }">→</span>
        <span class="rg__rteile" :class="{ 'rg__rda': vfSchritt >= 2 }"><b class="rg__rz">{{ daten.vorfuehrung.z }}</b> ⋅ <b class="rg__rn">{{ daten.vorfuehrung.fig }}</b> + <b class="rg__rs">{{ daten.vorfuehrung.s0 }}</b></span>
        <span class="rg__rgleich" :class="{ 'rg__rda': vfSchritt >= 3 }">= <b>{{ daten.vorfuehrung.s0 + daten.vorfuehrung.z * daten.vorfuehrung.fig }}</b></span>
      </div>
      </div>
      <div v-else class="rg__reihen" :class="{ 'rg__reihen--tabelle': bild.titel }">
        <p v-if="bild.titel" class="rg__tabtitel">{{ bild.titel }}</p>
        <div v-for="(re, ri) in bild.reihen" :key="ri" class="rg__reihe" :class="{ 'rg__reihe--bogen': bogenSichtbar && ri === 0 }">
          <span v-if="re.name" class="rg__reihenname">{{ re.name }}</span>
          <template v-for="(zahl, zi) in re.zahlen" :key="zi"><span class="rg__chip" :class="{ 'rg__chip--leer': zahl === null && !(ri === 0 && chipBeantwortet(zi)), 'rg__chip--eingabe': ri === 0 && chipOffen(zi), 'rg__chip--falsch': ri === 0 && chipOffen(zi) && falsch[lueckeZuZahl(zi)], 'rg__chip--neu': ri === 0 && chipBeantwortet(zi) }">
            <small>{{ re.namen?.[zi] ?? `Figur ${zi + 1}` }}</small>
            <input v-if="ri === 0 && chipOffen(zi)" class="rg__chipzahl" :class="{ 'st-eingabe--falsch': wackeln && falsch[lueckeZuZahl(zi)] }" type="text" inputmode="numeric" autocomplete="off" placeholder="?" :aria-label="re.namen ? `Preis für ${re.namen[zi]}` : `Zahl bei Figur ${zi + 1}`" :value="wertText(bildAufgabe, lueckeZuZahl(zi))" @input="zahlEingabe(lueckeZuZahl(zi), $event)" @keydown.enter.prevent="chipEnter(zi)" />
            <b v-else-if="ri === 0 && chipBeantwortet(zi)">{{ chipWert(zi) }}</b>
            <b v-else>{{ zahl === null ? '?' : zahl }}</b>
          </span>
          <span v-if="bogenSichtbar && ri === 0 && zi < re.zahlen.length - 1" class="rg__sprung" :class="{ 'rg__sprung--falsch': bogenAktiv && falsch[zi] }">
            <span class="rg__bogenlinie" aria-hidden="true"></span>
            <span v-if="!bogenAktiv" class="rg__bogenfeld"><span class="rg__plus">+</span><b class="rg__demoe">{{ daten.aufgaben[bogenGeloestNr].luecken[zi].richtig }}</b></span>
            <label v-else class="rg__bogenfeld">
              <span class="rg__plus">+</span>
              <input class="rg__bogenzahl" :class="{ 'st-eingabe--falsch': wackeln && falsch[zi] }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Sprung von Figur ${zi + 1} zu Figur ${zi + 2}`" :value="wertText(aNr, zi)" @input="zahlEingabe(zi, $event)" @keydown.enter.prevent="bogenEnter" />
            </label>
          </span></template>
        </div>
      </div>
    </section>
    <div v-if="rede < 2" class="st-knoepfe"><button type="button" class="st-knopf" @click="weiterRede">Weiter</button></div>

    <template v-if="rede >= 2">

      <section v-for="(a, i) in daten.aufgaben" v-show="i <= aNr" :key="i" class="st-aufgabe" :class="{ 'st-aufgabe--aktiv rg__aktiv': i === aNr && !fertig, 'st-aufgabe--fertig': i !== aNr || fertig, 'st-aufgabe--loesung': ausgang[i] === 'loesung' }">
        <p v-if="i === aNr && !fertig" class="st-auftrag st-auftrag--karte">{{ a.frei ? 'Schreibe einen eigenen Satz.' : daten.auftrag }}</p>
        <template v-if="a.frei">
          <p class="st-satz">{{ a.frei.aufgabe }}</p>
          <template v-if="i === aNr && ausgang[i] === 'offen' && !fertig">
            <textarea v-model="freiText[i]" class="st-textfeld" rows="3" maxlength="300" :disabled="freiPhase[i] === 'vergleich'" placeholder="Schreibe hier einen Satz." />
            <div v-if="freiPhase[i] === 'schreiben'" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="!freiOk" @click="freiFertig">Fertig</button></div>
            <template v-else>
              <p class="st-meldung"><b>So könnte ein Satz lauten:</b> {{ a.frei.muster }}</p>
              <p class="st-satz">{{ a.frei.vergleich }}</p>
              <div class="st-knoepfe">
                <button type="button" class="st-knopf" @click="freiVergleich">Ähnlich</button>
                <button type="button" class="st-knopf st-knopf--zweit" @click="freiVergleich">Anders</button>
              </div>
            </template>
          </template>
          <p v-else class="st-satz st-fest">{{ freiText[i] }}</p>
        </template>
        <template v-else-if="a.antippen">
          <template v-if="i === aNr && ausgang[i] === 'offen' && !fertig">
            <p class="st-satz">{{ a.auftragText }}</p>
            <div v-if="bild.art === 'quadrat'" class="rg__antippen"><PlaettchenFigur :p="{ s: 0, k: a.antippen.fig }" :n="a.antippen.fig" einfarbig tippbar streichen :markiert="getippt[i]" @setze="(pt: number, an: boolean) => antippenSetzen(i, pt, an)" /></div>
            <div v-else-if="bild.art === 'plaettchen'" class="rg__antippen"><PlaettchenFigur :p="{ s: bild.s, k: bild.k }" :n="a.antippen.fig" tippbar streichen :markiert="getippt[i]" @setze="(pt: number, an: boolean) => antippenSetzen(i, pt, an)" /></div>
          </template>
          <template v-else>
            <p class="st-satz">{{ ausgang[i] === 'loesung' ? a.antippen.loesungText : a.antippen.fertigText }}</p>
            <div v-if="bild.art === 'quadrat' && ausgang[i] === 'loesung' && i === aNr && !fertig" class="rg__antippen"><PlaettchenFigur :p="{ s: 0, k: a.antippen.fig }" :n="a.antippen.fig" einfarbig :loesung="a.antippen.richtig" /></div>
            <div v-else-if="bild.art === 'plaettchen' && ausgang[i] === 'loesung' && i === aNr && !fertig" class="rg__antippen"><PlaettchenFigur :p="{ s: bild.s, k: bild.k }" :n="a.antippen.fig" :loesung="a.antippen.richtig" /></div>
          </template>
        </template>
        <p v-else-if="a.imBild" class="st-satz">{{ ausgang[i] === 'offen' ? a.auftragText : bild.art === 'zahlen' && bild.titel ? 'Die Tabelle ist vollständig.' : 'Die Reihe ist vollständig.' }}</p>
        <template v-else-if="a.bogen">
          <p v-if="ausgang[i] === 'offen' && i === aNr && !fertig" class="st-satz">{{ a.auftragText }}</p>
          <p v-else-if="a.luecken.length > 1 && werte[i].some((w) => w !== werte[i][0])" class="st-satz">Von Zahl zu Zahl kommen <b class="st-fest">{{ werte[i].join(', ') }}</b> dazu.</p>
          <p v-else class="st-satz">Von Zahl zu Zahl kommen immer <b class="st-fest">{{ wertText(i, 0) }}</b> dazu.</p>
        </template>
        <p v-else class="st-satz">
          <template v-for="(teil, j) in a.teile" :key="j">{{ j > 0 ? ohneVorn(teil) : teil }}<span v-if="j < a.luecken.length" class="rg__feldwrap">
            <template v-if="i === aNr && ausgang[i] === 'offen' && !fertig && !a.vorgabe?.includes(j)">
              <button v-if="a.luecken[j].art === 'karte'" type="button" class="rg__slot" :class="{ 'rg__slot--voll': wertText(i, j) !== '', 'rg__slot--ziel': ziel === j, 'rg__slot--falsch': wackeln }" :data-slot="j" :aria-label="wertText(i, j) ? `Lücke ${j + 1}: ${wertText(i, j)}. Zum Entfernen antippen.` : `Lücke ${j + 1}, leer`" @click="karteZurueck(j)">{{ wertText(i, j) }}</button>
              <LueckenDropdown v-else-if="a.luecken[j].art === 'wahl'" :optionen="a.luecken[j].optionen ?? []" :model-value="dropdownIndex(i, j)" :beschriftung="`Lücke ${j + 1}`" :class="{ 'st-wackel': wackeln }" @update:model-value="(k: number) => setzen(j, (a.luecken[j].optionen ?? [])[k])" />
              <input v-else-if="a.luecken[j].art === 'term'" class="st-eingabe rg__zahl st-eingabe--breit" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. 2n+5" :aria-label="`Lücke ${j + 1}: Term`" :value="wertText(i, j)" @input="termEingabe(j, $event)" @keydown.enter.prevent="pruefen" />
              <input v-else class="st-eingabe rg__zahl" :class="{ 'st-eingabe--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Lücke ${j + 1}`" :value="wertText(i, j)" @input="zahlEingabe(j, $event)" @keydown.enter.prevent="pruefen" />
            </template>
            <b v-else class="st-fest">{{ wertText(i, j) }}</b><span v-if="a.teile[j + 1] !== undefined" class="rg__zeichen">{{ vorn(a.teile[j + 1]) }}</span>
          </span></template>
        </p>
        <div v-if="a.karten && i === aNr && ausgang[i] === 'offen' && !fertig" class="rg__stapel" role="group" aria-label="Karten zum Hineinziehen">
          <template v-for="k in a.karten" :key="k">
            <span v-if="!istGelegt(k)" class="rg__karte" :class="{ 'rg__karte--zieht': zieht?.text === k }" :style="zieht?.text === k ? { transform: `translate(${zieht.dx}px, ${zieht.dy}px)` } : undefined" role="button" tabindex="0" :aria-label="`Karte ${k}`" @pointerdown="kartePacken($event, k)" @pointermove="karteBewegen" @pointerup="karteLoslassen($event, k)" @pointercancel="zieht = null" @keydown.enter.prevent="karteLegen(k)" @keydown.space.prevent="karteLegen(k)">{{ k }}</span>
            <span v-else class="rg__karte rg__karte--leer" aria-hidden="true">{{ k }}</span>
          </template>
        </div>
        <div v-if="i === aNr && ausgang[i] === 'offen' && !fertig && !a.frei" class="st-knoepfe">
          <button type="button" class="st-knopf rg__pruefen" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
          <button type="button" class="st-knopf st-knopf--zweit" :disabled="hinweisNr >= a.hinweise.length" @click="hinweis">Hinweis</button>
        </div>
        <p v-if="i === aNr && hinweisNr > 0 && ausgang[i] === 'offen' && !fertig" class="st-meldung st-meldung--hinweis">{{ a.hinweise.slice(0, hinweisNr).join(' ') }}</p>
        <p v-if="i === aNr && tipp && !fertig" :key="tipp + versuch" class="st-meldung st-meldung--tipp">{{ tipp }}</p>
        <p v-if="i === aNr && ausgang[i] === 'loesung' && loesungMeldung(a)" class="st-meldung st-meldung--tipp">{{ loesungMeldung(a) }}</p>
        <template v-if="i === aNr && angebot && !fertig">
          <p class="st-meldung st-meldung--hinweis">Das war schwierig. Möchtest du eine ähnliche Aufgabe mit neuen Zahlen üben?</p>
          <div class="st-knoepfe">
            <button type="button" class="st-knopf rg__ueben-ja" @click="uebenStarten">Ja, üben</button>
            <button type="button" class="st-knopf st-knopf--zweit rg__ueben-nein" @click="angebot = false; weiter(0)">Nein, weiter</button>
          </div>
        </template>
      </section>
      <p v-if="fertig" class="st-meldung st-meldung--lob">{{ daten.lob }}</p>
    </template>
    <StationFortschritt :schritte="ausgang" :nr="aNr" :vorher="rede < 2" />
  </div>
</template>

<style scoped>
.rg__kasten { display: grid; place-items: center; align-content: center; gap: 10px; min-height: var(--st-bild-hoehe); }
.rg__kasten > * { width: 100%; }
.rg__tabtitel { margin: 0 0 8px; text-align: center; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.rg__plaett { display: grid; gap: 10px; }
.rg__figuren { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.rg__fig { animation: rg-fig 0.6s ease-out backwards; animation-delay: calc(var(--i, 0) * 0.5s); flex: 1 1 0; max-width: 200px; min-width: 0; }
@media (max-width: 600px) { .rg__figuren { gap: 10px 8px; flex-wrap: wrap; } .rg__fig { flex: 0 1 auto; max-width: 100%; } }
.rg__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; white-space: nowrap; }
@media (max-width: 600px) { .rg__name { font-size: 14px; } }
/* Wie bei den Hölzchen-Figuren: der Name steht unter der Figur */
.rg__name--unten { margin: 6px 0 0; color: var(--aufg-text-klein); }
.rg__reihen { display: grid; gap: 14px; }
.rg__reihe { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; }
.rg__reihenname { font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); min-width: 84px; }
.rg__chip { display: grid; justify-items: center; gap: 2px; min-width: 64px; padding: 8px 8px; border-radius: var(--radius); background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); }
.rg__chip small { font-size: 12px; color: var(--aufg-text-klein); }
.rg__chip b { font-size: 24px; color: var(--aufg-frage-text); }
.rg__chip--eingabe { border: 2px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); }
.rg__chip--eingabe:focus-within { border-style: solid; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.rg__chip.rg__chip--falsch { border-color: var(--aufg-falsch); border-style: solid; }
.rg__chip--neu b { color: var(--aufg-gold-text); animation: rg-hinein 0.4s ease-out; }
.rg__chipzahl { width: 56px; height: 34px; box-sizing: border-box; padding: 0; text-align: center; font: inherit; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); background: transparent; border: 0; outline: none; }
.rg__chipzahl::placeholder { color: var(--aufg-gold-text); opacity: 0.7; }
@keyframes rg-hinein { from { transform: translateY(-14px) scale(1.3); opacity: 0; } to { transform: none; opacity: 1; } }
.rg__bogenzahl, .rg__chipzahl { user-select: text; }
.rg__slot { display: inline-flex; align-items: center; justify-content: center; min-width: 120px; min-height: 48px; margin: 0 4px; padding: 4px 14px; vertical-align: middle; font: inherit; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); background: var(--aufg-faerbe-leer); border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; transition: border-color 0.15s, background 0.15s, transform 0.15s; }
.rg__slot--ziel { border-style: solid; border-color: var(--aufg-antwort-e-1); background: var(--aufg-faerbe-hover); transform: scale(1.06); }
.rg__slot--voll { border-style: solid; color: var(--aufg-frage-text); animation: rg-hinein 0.3s ease-out; }
.rg__slot--falsch { animation: st-wackeln 0.45s ease-in-out; border-color: var(--aufg-falsch); }
.rg__stapel { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding: 10px; border-radius: 14px; background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); }
.rg__karte { display: inline-flex; align-items: center; justify-content: center; min-width: 76px; min-height: 48px; padding: 6px 16px; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); background: var(--flaeche-verlauf); border: 2px solid var(--aufg-gold-rand); border-radius: 12px; box-shadow: 0 4px 0 var(--aufg-schatten-mittel); cursor: grab; user-select: none; touch-action: none; transition: transform 0.15s, box-shadow 0.15s; }
.rg__karte:hover { transform: translateY(-2px); }
.rg__karte:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
.rg__karte--zieht { z-index: 40; cursor: grabbing; transition: none; box-shadow: 0 14px 22px var(--aufg-schatten-dunkel); position: relative; }
.rg__karte--zieht:hover { transform: none; }
.rg__karte--leer { visibility: hidden; }
.rg__reihe--bogen { flex-wrap: nowrap; gap: 0; padding-top: 58px; }
.rg__reihe--bogen .rg__chip { flex: 0 0 auto; position: relative; z-index: 1; }
.rg__sprung { flex: 1 1 0; min-width: 40px; align-self: stretch; position: relative; }
.rg__bogenlinie { position: absolute; left: -26px; right: -26px; top: -20px; height: 20px; border: 3px solid var(--aufg-gold-rand); border-bottom: 0; border-radius: 40px 40px 0 0; transition: border-color 0.2s; }
.rg__sprung--falsch .rg__bogenlinie { border-color: var(--aufg-falsch); }
.rg__sprung .rg__bogenfeld { position: absolute; left: 50%; top: -58px; transform: translateX(-50%); }
.rg__bogenfeld { display: inline-flex; align-items: center; gap: 1px; padding: 0 6px; border-radius: 10px; background: var(--aufg-faerbe-leer); border: 2px solid var(--aufg-gold-rand); }
.rg__plus { font-size: 18px; font-weight: 800; color: var(--aufg-gold-text); }
.rg__bogenzahl { width: 34px; height: 36px; box-sizing: border-box; padding: 0; text-align: center; font: inherit; font-size: 20px; font-weight: 800; color: var(--aufg-frage-text); background: transparent; border: 0; outline: none; }
.rg__bogenfeld:focus-within { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.rg__chip--leer { border: 2px dashed var(--aufg-gold-rand); }
.rg__chip--leer b { color: var(--aufg-gold-text); }
@media (max-width: 760px) {
  .rg__chip { min-width: 52px; padding: 6px 4px; }
  .rg__chip b { font-size: 20px; }
  .rg__chipzahl { width: 44px; font-size: 20px; }
  .rg__slot { min-width: 96px; font-size: 18px; }
  .rg__karte { min-width: 64px; font-size: 18px; }
  .rg__reihe--bogen { padding-top: 50px; }
  .rg__reihe--bogen .rg__chip { min-width: 0; padding: 6px 2px; width: 28px; }
  .rg__reihe--bogen .rg__chip b { font-size: 15px; }
  .rg__reihe--bogen .rg__chip small { display: none; }
  .rg__sprung { min-width: 0; }
  .rg__bogenlinie { left: -14px; right: -14px; top: -16px; height: 16px; }
  .rg__sprung .rg__bogenfeld { top: -48px; padding: 0 2px; }
  .rg__plus { display: none; }
  .rg__demo .rg__reihe--bogen { flex-wrap: wrap; }
  .rg__demo .rg__reihenname { flex: 0 0 100%; min-width: 0; text-align: center; margin-bottom: 54px; }
  .rg__demo .rg__reihe--bogen:has(.rg__reihenname) { padding-top: 0; }
  .rg__bogenzahl { width: 26px; height: 28px; font-size: 16px; }
  .rg__reihenname { min-width: 100%; text-align: center; }
}
@media (prefers-reduced-motion: reduce) { .rg__chip--neu b, .rg__slot--voll, .rg__slot--falsch { animation: none; } }
.rg__fig { transition: opacity 0.5s; }
.rg__fig--blass { opacity: 0.35; }
.rg__rechnung { display: flex; flex-wrap: nowrap; justify-content: center; align-items: center; gap: 10px; min-height: 44px; font-size: 26px; font-weight: 800; color: var(--aufg-frage-text); }
.rg__rterm, .rg__rpfeil, .rg__rteile, .rg__rgleich { opacity: 0; transition: opacity 0.5s; }
.rg__rda { opacity: 1; }
.rg__rzeilen { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); }
.rg__rteil { white-space: pre; opacity: 0; transition: opacity 0.5s; }
.rg__rteil.rg__rda { opacity: 1; }
.rg__rteil--falsch { color: var(--aufg-falsch); }
.rg__antippen { display: flex; justify-content: center; padding: 6px 0; }
.rg__antippen :deep(.pf) { max-width: 240px; }
.rg__demochip, .rg__demosprung { opacity: 0; transition: opacity 0.5s; }
.rg__demochip.rg__rda, .rg__demosprung.rg__rda { opacity: 1; }
.rg__demosprung .rg__plus { display: inline; }
.rg__demoe { font-size: 18px; color: var(--aufg-gold-text); }
.rg__demo .rg__reihe { min-height: 90px; }
.rg__demo .rg__reihe--bogen { max-width: 520px; margin: 0 auto; width: 100%; }
@media (max-width: 600px) { .rg__rechnung { font-size: 20px; gap: 6px; } }
.rg__rpfeil { color: var(--aufg-text-leise); }
.rg__rz { color: var(--aufg-antwort-a-1); }
.rg__rn { color: var(--aufg-richtig); }
.rg__rs { color: var(--aufg-gold-1); }
@keyframes rg-fig { from { opacity: 0; transform: translateY(10px); } }
@media (prefers-reduced-motion: reduce) { .rg__fig { animation: none; } }
.rg__feldwrap { white-space: nowrap; }
.rg__feldwrap:has(.ld) { display: block; white-space: normal; }
.rg__feldwrap .st-fest { white-space: normal; overflow-wrap: anywhere; }
.rg__feldwrap:has(.ld) .rg__zeichen { display: none; }
/* Preistabelle: die Beschriftung gehört zur Aufgabe und muss am Handy gut lesbar sein */
.rg__reihen--tabelle .rg__chip small { font-size: 14px; }
@media (max-width: 760px) { .rg__reihen--tabelle .rg__chip { min-width: 78px; padding: 8px 6px; } }
</style>
