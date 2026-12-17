<script setup lang="ts">
/* Schritt 2, Stationen «Die Regel beschreiben»: Sätze mit Lücken (Auswahl oder Zahl) zu einer Reihe.
   Zwei Versuche pro Satz: 1. Fehler = Tipp (ohne Lösung), 2. Fehler = Lösung. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { Regel } from '../../api/lernenL1'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import HoelzchenReihe from './HoelzchenReihe.vue'
import LueckenDropdown from './LueckenDropdown.vue'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ daten: Regel; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const z = <T,>(n: string, v: T) => standLesen(props.start, n, v)

const n = props.daten.aufgaben.length
const rede = ref(z('rede', 1))
const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
const aNr = ref(z('aNr', 0))
const ausgang = ref<('offen' | 'richtig' | 'loesung')[]>(z('ausgang', props.daten.aufgaben.map(() => 'offen' as const)))
const werte = ref<string[][]>(z('werte', props.daten.aufgaben.map((a) => a.luecken.map(() => ''))))
const versuch = ref(z('versuch', 0))
const tipp = ref(z('tipp', ''))
const hinweisNr = ref(z('hinweisNr', 0))
const wackeln = ref(false)
/** Nach einem Fehler: welche Lücken sind noch falsch (zeigt nur «hier stimmt es nicht», nie die Lösung) */
const falsch = ref<boolean[]>([])
const fertigGemeldet = ref(false)
const zeiten: number[] = []
onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))
const fertig = computed(() => aNr.value >= n)
const bogenAktiv = computed(() => !fertig.value && !!props.daten.aufgaben[aNr.value]?.bogen && ausgang.value[aNr.value] === 'offen')
const aktuell = computed(() => props.daten.aufgaben[aNr.value])
const norm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')
const kannPruefen = computed(() => !fertig.value && werte.value[aNr.value].every((w) => w.trim() !== ''))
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
function hinweis() {
  if (hinweisNr.value < (aktuell.value?.hinweise.length ?? 0)) { hinweisNr.value += 1; hinweiseBenutzt.value += 1 }
}
function pruefen() {
  if (!kannPruefen.value) return
  const a = aktuell.value
  const ok = a.luecken.every((l, j) => norm(werte.value[aNr.value][j]) === norm(l.richtig))
  falsch.value = a.luecken.map((l, j) => norm(werte.value[aNr.value][j]) !== norm(l.richtig))
  if (ok) { ausgang.value[aNr.value] = 'richtig'; weiter(1000); return }
  versuch.value += 1
  wackeln.value = false
  requestAnimationFrame(() => { wackeln.value = true; zeiten.push(window.setTimeout(() => { wackeln.value = false }, 500)) })
  if (versuch.value >= 2) { werte.value[aNr.value] = a.luecken.map((l) => l.richtig); ausgang.value[aNr.value] = 'loesung'; weiter(2600); return }
  tipp.value = a.tipp
}
function weiter(ms: number) {
  zeiten.push(window.setTimeout(() => {
    aNr.value += 1
    versuch.value = 0
    tipp.value = ''
    hinweisNr.value = 0
    falsch.value = []
    if (aNr.value >= n && !fertigGemeldet.value) { fertigGemeldet.value = true; emit('fertig', alleRichtig(), hinweiseBenutzt.value) }
    else nextTick(() => document.querySelector<HTMLInputElement>('.rg__aktiv .rg__zahl, .rg__aktiv .rg__bogenzahl')?.focus())
  }, ms))
}

/** Eine schon beantwortete Aufgabe gilt beim Wiederöffnen als erledigt */
if (props.start) {
  if (aNr.value < n && ausgang.value[aNr.value] !== 'offen') { aNr.value += 1; versuch.value = 0; tipp.value = ''; hinweisNr.value = 0 }
  if (aNr.value >= n) { fertigGemeldet.value = true; nextTick(() => emit('fertig', alleRichtig(), hinweiseBenutzt.value)) }
}
standMelden(() => ({ rede: rede.value, hinweiseBenutzt: hinweiseBenutzt.value, aNr: aNr.value, ausgang: ausgang.value, werte: werte.value, versuch: versuch.value, tipp: tipp.value, hinweisNr: hinweisNr.value }), (s) => emit('stand', s))

/** Für die Lehrperson: trägt die richtige Antwort ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() {
  if (rede.value < 2) { rede.value = 2; return }
  if (fertig.value) return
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
const chipOffen = (zi: number) => lueckeZuZahl(zi) >= 0 && bildAufgabe === aNr.value && !fertig.value && ausgang.value[bildAufgabe] === 'offen'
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

const bild = props.daten.bild
const platzBis = bild.art === 'plaettchen' ? bild.bis : 0
const wertText = (i: number, j: number) => werte.value[i][j]
const dropdownIndex = (i: number, j: number) => {
  const w = werte.value[i][j]
  return w === '' ? null : (props.daten.aufgaben[i].luecken[j].optionen ?? []).indexOf(w)
}
</script>

<template>
  <div class="rg">
    <div class="rg__rede" aria-live="polite">
      <p class="rg__zeile rg__zeile--da">{{ daten.rede }}</p>
      <p class="rg__zeile rg__zeile--auftrag" :class="{ 'rg__zeile--da': rede >= 2 }">{{ daten.auftrag }}</p>
    </div>
    <button v-if="rede < 2" type="button" class="rg__weiter" @click="rede = 2">Weiter</button>

    <template v-if="rede >= 2">
      <section class="rg__kasten" :aria-label="daten.bildText">
        <HoelzchenReihe v-if="bild.art === 'hoelzchen'" :folge="{ form: bild.form, bis: bild.bis, platz: bild.bis, anzahl: bild.anzahl }" />
        <div v-else-if="bild.art === 'plaettchen'" class="rg__figuren">
          <div v-for="m in bild.bis" :key="m" class="rg__fig">
            <div class="rg__name">Figur {{ m }}<template v-if="bild.anzahl"> · {{ bild.s + bild.k * m }}</template></div>
            <PlaettchenFigur :p="{ s: bild.s, k: bild.k }" :n="m" :platz-n="platzBis" klein />
          </div>
        </div>
        <div v-else class="rg__reihen">
          <div v-for="(re, ri) in bild.reihen" :key="ri" class="rg__reihe" :class="{ 'rg__reihe--bogen': bogenAktiv && ri === 0 }">
            <span v-if="re.name" class="rg__reihenname">{{ re.name }}</span>
            <template v-for="(zahl, zi) in re.zahlen" :key="zi"><span class="rg__chip" :class="{ 'rg__chip--leer': zahl === null && !(ri === 0 && chipBeantwortet(zi)), 'rg__chip--eingabe': ri === 0 && chipOffen(zi), 'rg__chip--falsch': ri === 0 && chipOffen(zi) && falsch[lueckeZuZahl(zi)], 'rg__chip--neu': ri === 0 && chipBeantwortet(zi) }">
              <small>Figur {{ zi + 1 }}</small>
              <input v-if="ri === 0 && chipOffen(zi)" class="rg__chipzahl" :class="{ 'rg__zahl--falsch': wackeln && falsch[lueckeZuZahl(zi)] }" type="text" inputmode="numeric" autocomplete="off" placeholder="?" :aria-label="`Zahl bei Figur ${zi + 1}`" :value="wertText(bildAufgabe, lueckeZuZahl(zi))" @input="zahlEingabe(lueckeZuZahl(zi), $event)" @keydown.enter.prevent="chipEnter(zi)" />
              <b v-else-if="ri === 0 && chipBeantwortet(zi)">{{ chipWert(zi) }}</b>
              <b v-else>{{ zahl === null ? '?' : zahl }}</b>
            </span>
            <span v-if="bogenAktiv && ri === 0 && zi < re.zahlen.length - 1" class="rg__sprung" :class="{ 'rg__sprung--falsch': falsch[zi] }">
              <span class="rg__bogenlinie" aria-hidden="true"></span>
              <label class="rg__bogenfeld">
                <span class="rg__plus">+</span>
                <input class="rg__bogenzahl" :class="{ 'rg__zahl--falsch': wackeln && falsch[zi] }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Sprung von Figur ${zi + 1} zu Figur ${zi + 2}`" :value="wertText(aNr, zi)" @input="zahlEingabe(zi, $event)" @keydown.enter.prevent="bogenEnter" />
              </label>
            </span></template>
          </div>
        </div>
      </section>

      <section v-for="(a, i) in daten.aufgaben" v-show="i <= aNr" :key="i" class="rg__satz" :class="{ 'rg__satz--aktiv rg__aktiv': i === aNr && !fertig, 'rg__satz--ok': ausgang[i] === 'richtig', 'rg__satz--loesung': ausgang[i] === 'loesung' }">
        <p v-if="a.imBild" class="rg__text">{{ ausgang[i] === 'offen' ? a.auftragText : 'Die Reihe ist vollständig.' }}</p>
        <template v-else-if="a.bogen">
          <p v-if="ausgang[i] === 'offen' && i === aNr && !fertig" class="rg__text">{{ a.auftragText }}</p>
          <p v-else class="rg__text">Von Zahl zu Zahl kommen immer <b class="rg__fest">{{ wertText(i, 0) }}</b> dazu.</p>
        </template>
        <p v-else class="rg__text">
          <template v-for="(teil, j) in a.teile" :key="j">{{ teil }}<template v-if="j < a.luecken.length">
            <template v-if="i === aNr && ausgang[i] === 'offen' && !fertig">
              <button v-if="a.luecken[j].art === 'karte'" type="button" class="rg__slot" :class="{ 'rg__slot--voll': wertText(i, j) !== '', 'rg__slot--ziel': ziel === j, 'rg__slot--falsch': wackeln }" :data-slot="j" :aria-label="wertText(i, j) ? `Lücke ${j + 1}: ${wertText(i, j)}. Zum Entfernen antippen.` : `Lücke ${j + 1}, leer`" @click="karteZurueck(j)">{{ wertText(i, j) }}</button>
              <LueckenDropdown v-else-if="a.luecken[j].art === 'wahl'" :optionen="a.luecken[j].optionen ?? []" :model-value="dropdownIndex(i, j)" :beschriftung="`Lücke ${j + 1}`" :class="{ 'rg__wackel': wackeln }" @update:model-value="(k: number) => setzen(j, (a.luecken[j].optionen ?? [])[k])" />
              <input v-else class="rg__zahl" :class="{ 'rg__zahl--falsch': wackeln }" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Lücke ${j + 1}`" :value="wertText(i, j)" @input="zahlEingabe(j, $event)" @keydown.enter.prevent="pruefen" />
            </template>
            <b v-else class="rg__fest">{{ wertText(i, j) }}</b>
          </template></template>
        </p>
        <div v-if="a.karten && i === aNr && ausgang[i] === 'offen' && !fertig" class="rg__stapel" role="group" aria-label="Karten zum Hineinziehen">
          <template v-for="k in a.karten" :key="k">
            <span v-if="!istGelegt(k)" class="rg__karte" :class="{ 'rg__karte--zieht': zieht?.text === k }" :style="zieht?.text === k ? { transform: `translate(${zieht.dx}px, ${zieht.dy}px)` } : undefined" role="button" tabindex="0" :aria-label="`Karte ${k}`" @pointerdown="kartePacken($event, k)" @pointermove="karteBewegen" @pointerup="karteLoslassen($event, k)" @pointercancel="zieht = null" @keydown.enter.prevent="karteLegen(k)" @keydown.space.prevent="karteLegen(k)">{{ k }}</span>
            <span v-else class="rg__karte rg__karte--leer" aria-hidden="true">{{ k }}</span>
          </template>
        </div>
        <div v-if="i === aNr && ausgang[i] === 'offen' && !fertig" class="rg__knoepfe">
          <button type="button" class="rg__pruefen" :disabled="!kannPruefen" @click="pruefen">Prüfen</button>
          <button type="button" class="rg__hinweisknopf" :disabled="hinweisNr >= a.hinweise.length" @click="hinweis">Hinweis</button>
        </div>
        <p v-if="i === aNr && hinweisNr > 0 && ausgang[i] === 'offen' && !fertig" class="rg__hinweis">{{ a.hinweise.slice(0, hinweisNr).join(' ') }}</p>
        <p v-if="i === aNr && tipp && !fertig" :key="tipp + versuch" class="rg__tipp">{{ tipp }}</p>
        <p v-if="ausgang[i] === 'loesung'" class="rg__tipp">So stimmt der Satz.</p>
      </section>
      <p v-if="fertig" class="rg__schluss">{{ daten.lob }}</p>
    </template>
  </div>
</template>

<style scoped>
.rg { width: min(900px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.rg__rede { display: flex; flex-direction: column; gap: 10px; }
.rg__zeile { margin: 0; padding: 12px 18px; border-radius: 16px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); font-size: 21px; font-weight: 600; line-height: 1.4; display: none; }
.rg__zeile--da { display: block; animation: rg-rein 0.45s ease-out; }
.rg__zeile--auftrag { border-color: var(--aufg-gold-1); font-weight: 700; }
.rg__weiter { align-self: flex-start; height: 50px; min-width: 130px; padding: 0 22px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
.rg__kasten { padding: 14px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); animation: rg-rein 0.45s ease-out; }
.rg__figuren { display: flex; gap: 20px; justify-content: center; align-items: flex-end; }
.rg__fig { flex: 1 1 0; max-width: 200px; min-width: 0; }
.rg__name { font-size: 18px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; margin-bottom: 4px; }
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
.rg__satz { user-select: none; }
.rg__zahl, .rg__bogenzahl, .rg__chipzahl { user-select: text; }
.rg__slot { display: inline-flex; align-items: center; justify-content: center; min-width: 120px; min-height: 48px; margin: 0 4px; padding: 4px 14px; vertical-align: middle; font: inherit; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); background: var(--aufg-faerbe-leer); border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; transition: border-color 0.15s, background 0.15s, transform 0.15s; }
.rg__slot--ziel { border-style: solid; border-color: var(--aufg-antwort-e-1); background: var(--aufg-faerbe-hover); transform: scale(1.06); }
.rg__slot--voll { border-style: solid; color: var(--aufg-frage-text); animation: rg-hinein 0.3s ease-out; }
.rg__slot--falsch { animation: rg-wackeln 0.45s ease-in-out; border-color: var(--aufg-falsch); }
.rg__stapel { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding: 10px; border-radius: 14px; background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); }
.rg__karte { display: inline-flex; align-items: center; justify-content: center; min-width: 76px; min-height: 48px; padding: 6px 16px; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); background: var(--flaeche-verlauf); border: 2px solid var(--aufg-gold-rand); border-radius: 12px; box-shadow: 0 4px 0 rgba(0, 0, 0, 0.35); cursor: grab; user-select: none; touch-action: none; transition: transform 0.15s, box-shadow 0.15s; }
.rg__karte:hover { transform: translateY(-2px); }
.rg__karte:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
.rg__karte--zieht { z-index: 40; cursor: grabbing; transition: none; box-shadow: 0 14px 22px rgba(0, 0, 0, 0.5); position: relative; }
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
.rg__satz { display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; border-radius: var(--radius-kachel); border: 2px solid var(--aufg-gold-rand); animation: rg-rein 0.4s ease-out; }
.rg__satz--aktiv { border-color: var(--aufg-gold-1); }
.rg__satz--ok { border-color: var(--aufg-richtig); }
.rg__satz--loesung { border-color: var(--aufg-falsch-rand); }
.rg__text { margin: 0; font-size: 22px; font-weight: 600; line-height: 2; }
.rg__fest { color: var(--aufg-gold-text); }
.rg__zahl { width: 84px; height: 48px; box-sizing: border-box; margin: 0 4px; padding: 0; vertical-align: middle; text-align: center; font: inherit; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; }
.rg__zahl:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.rg__zahl--falsch { border-color: var(--aufg-falsch); animation: rg-wackeln 0.45s ease-in-out; }
.rg__wackel { animation: rg-wackeln 0.45s ease-in-out; }
.rg__knoepfe { display: flex; gap: 10px; flex-wrap: wrap; }
.rg__pruefen { height: 54px; min-width: 140px; padding: 0 24px; border: 0; border-radius: 12px; font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.rg__pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.rg__hinweisknopf { height: 54px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.rg__hinweisknopf:disabled { opacity: 0.4; cursor: default; }
.rg__hinweis, .rg__tipp { margin: 0; padding: 8px 12px; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 19px; font-weight: 600; }
.rg__tipp { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: rg-rein 0.3s ease-out; }
.rg__schluss { margin: 0; padding: 12px 18px; border-radius: 16px; font-size: 21px; font-weight: 600; line-height: 1.4; border: 2px solid var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 16%, transparent); animation: rg-rein 0.4s ease-out; }
@keyframes rg-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes rg-wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (max-width: 760px) {
  .rg__zeile, .rg__schluss { font-size: 18px; }
  .rg__text { font-size: 19px; }
  .rg__zahl { width: 72px; font-size: 22px; }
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
  .rg__bogenzahl { width: 26px; height: 28px; font-size: 16px; }
  .rg__reihenname { min-width: 100%; text-align: center; }
}
@media (prefers-reduced-motion: reduce) { .rg__zeile, .rg__kasten, .rg__tipp, .rg__schluss, .rg__satz, .rg__zahl--falsch, .rg__wackel, .rg__chip--neu b, .rg__slot--voll, .rg__slot--falsch { animation: none; } }
</style>
