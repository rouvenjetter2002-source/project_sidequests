/* Ablauf einer Station mit mehreren Aufgaben nacheinander: Versuche, Tipp, Hinweise, Weiter, Zwischenstand.
   Gleiche Regeln wie in allen Stationen: nach 0.5 Sekunden weiter, nach gezeigter Lösung nach 1.6 Sekunden. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { standLesen, type StandDaten } from '../../composables/stationStand'

export type Ausgang = 'offen' | 'richtig' | 'loesung'
export function useAufgabenFolge(o: { start?: StandDaten; anzahl: number; versuche: (nr: number) => number; hinweise: (nr: number) => string[]; fertig: (alleRichtig: boolean, hinweise: number) => void; naechste?: () => void; /** Wartezeit in ms nach «richtig» und nach der gezeigten Lösung, wenn das Bild Zeit für seine Bewegung braucht */ pausen?: [number, number] }) {
  const z = <T,>(n: string, v: T) => standLesen(o.start, n, v)
  const rede = ref(z('rede', 1))
  const nr = ref(z('nr', 0))
  const ausgang = ref<Ausgang[]>(z('ausgang', Array.from({ length: o.anzahl }, () => 'offen' as Ausgang)))
  const versuch = ref(z('versuch', 0))
  const fehlerJe = ref(z('fehlerJe', false))
  const tipp = ref('')
  const hinweisNr = ref(z('hinweisNr', 0))
  const hinweiseBenutzt = ref(z('hinweiseBenutzt', 0))
  const wackeln = ref(false)
  const zeiten: number[] = []
  onBeforeUnmount(() => zeiten.forEach((t) => window.clearTimeout(t)))
  const spaeter = (f: () => void, ms: number) => { zeiten.push(window.setTimeout(f, ms)) }
  const offen = computed(() => ausgang.value[nr.value] === 'offen')
  const alleFertig = computed(() => nr.value >= o.anzahl)
  let gemeldet = false
  function melden() { if (!gemeldet) { gemeldet = true; o.fertig(ausgang.value.every((a) => a === 'richtig') && !fehlerJe.value, hinweiseBenutzt.value) } }
  function weiter() {
    nr.value += 1; versuch.value = 0; tipp.value = ''; hinweisNr.value = 0
    if (alleFertig.value) melden()
    else o.naechste?.()
  }
  function richtig() { if (!offen.value) return; tipp.value = ''; ausgang.value[nr.value] = 'richtig'; spaeter(weiter, o.pausen?.[0] ?? 500) }
  /** Ein Fehler: Tipp zeigen, nach dem letzten Versuch «loesung» aufrufen */
  function falsch(text: string, loesung: () => void) {
    if (!offen.value) return
    versuch.value += 1; hinweisNr.value = 0
    wackeln.value = false
    void nextTick(() => { wackeln.value = true; spaeter(() => { wackeln.value = false }, 500) })
    if (versuch.value >= o.versuche(nr.value)) { fehlerJe.value = true; tipp.value = ''; ausgang.value[nr.value] = 'loesung'; loesung(); spaeter(weiter, o.pausen?.[1] ?? 1600) } else tipp.value = text
  }
  function hinweis() { if (hinweisNr.value < o.hinweise(nr.value).length) { hinweisNr.value += 1; hinweiseBenutzt.value += 1; tipp.value = '' } }
  const hinweisText = computed(() => o.hinweise(nr.value).slice(0, hinweisNr.value).join(' '))
  /* War eine Aufgabe beim Schliessen schon beantwortet, geht es bei der nächsten weiter */
  if (o.start) {
    if (nr.value < o.anzahl && !offen.value) { nr.value += 1; versuch.value = 0; hinweisNr.value = 0 }
    if (nr.value >= o.anzahl) void nextTick(melden)
  }
  const stand = () => ({ rede: rede.value, nr: nr.value, ausgang: ausgang.value, versuch: versuch.value, fehlerJe: fehlerJe.value, hinweisNr: hinweisNr.value, hinweiseBenutzt: hinweiseBenutzt.value })
  return { z, rede, nr, ausgang, versuch, tipp, hinweisNr, hinweisText, wackeln, offen, alleFertig, richtig, falsch, hinweis, spaeter, stand }
}
