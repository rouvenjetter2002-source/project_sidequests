/**
 * Animationen sind immer an (Entscheid der Lehrperson).
 * Die Einstellung «Animationseffekte» von Windows (prefers-reduced-motion) wird bewusst nicht beachtet:
 * Auf vielen Schulgeräten ist sie ausgeschaltet, und dann sahen die Kinder keine Animationen.
 * Soll es später eine «Ruhige Ansicht» geben, wird sie nur hier eingebaut.
 */
export function bewegungAus(): boolean {
  return false
}
