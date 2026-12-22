/* Einstieg einer Station: Der Einführungstext wird in Sätze geteilt, pro «Weiter» kommt ein Satz dazu (wie in Schritt 1).
   Später kommende Sätze reservieren schon ihren Platz, damit das Bild nicht springt. */
import { computed, ref, type Ref } from 'vue'

/** Teilt an Satzenden, aber nicht innerhalb von Anführungszeichen oder Zahlen wie 0.75 */
export function satzListe(text: string): string[] {
  return text.split(/(?<=[.!?»])\s+(?=[A-ZÄÖÜ«])/).map((s) => s.trim()).filter(Boolean)
}

export function useEinstieg(text: () => string | string[], rede: Ref<number>) {
  const saetze = computed(() => { const t = text(); return typeof t === 'string' ? satzListe(t) : t })
  const satzNr = ref(0)
  /** Ist der Satz k schon dran? Nach dem Einstieg (rede ≥ 2) sind alle da. */
  const sichtbar = (k: number) => rede.value >= 2 || k <= satzNr.value
  /** «Weiter»: erst die weiteren Sätze, danach beginnt die Aufgabe */
  function weiterSatz() {
    if (rede.value < 2 && satzNr.value < saetze.value.length - 1) { satzNr.value += 1; return }
    rede.value = 2
  }
  return { saetze, sichtbar, weiterSatz }
}
