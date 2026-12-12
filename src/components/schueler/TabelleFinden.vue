<script setup lang="ts">
/* Tabelle «Figur → Hölzchen» zum Prüfen: Das Kind tippt eine Zahl an (Teil 1). In der gewählten Zelle tippt es dann die richtige Zahl ein (Teil 2).
   Am Computer waagrecht, am Handy senkrecht. */
defineProps<{
  figuren: number[]
  angezeigt: number[]
  marken: ('' | 'stimmt' | 'gewaehlt' | 'richtig' | 'falsch')[]
  tippbar: boolean
  eingabeNr: number | null
  eingabe: string
  gesperrt: boolean
}>()
const emit = defineEmits<{ tippen: [i: number]; eingabe: [text: string]; enter: [] }>()
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  const t = el.value.replace(/\D/g, '').slice(0, 2)
  el.value = t
  emit('eingabe', t)
}
</script>

<template>
  <div class="tab" role="group" aria-label="Tabelle: Figur und Hölzchen">
    <div class="tab__spalte tab__spalte--namen">
      <span class="tab__zelle tab__zelle--kopf">Figur</span>
      <span class="tab__zelle tab__zelle--kopf">Hölzchen</span>
    </div>
    <div v-for="(f, i) in figuren" :key="f" class="tab__spalte">
      <span class="tab__zelle tab__zelle--kopf tab__zelle--nr">{{ f }}</span>
      <input
        v-if="eingabeNr === i"
        class="tab__zelle tab__feld"
        :class="marken[i] ? `tab__zelle--${marken[i]}` : ''"
        type="text"
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength="2"
        autocomplete="off"
        :value="eingabe"
        :disabled="gesperrt"
        :aria-label="`Richtige Zahl für Figur ${f}`"
        @input="nurZiffern"
        @keydown.enter.prevent="emit('enter')"
      />
      <button v-else type="button" class="tab__zelle tab__knopf" :class="[marken[i] ? `tab__zelle--${marken[i]}` : '', { 'tab__knopf--zu': !tippbar }]" :disabled="!tippbar" :aria-label="`Figur ${f}: ${angezeigt[i]} Hölzchen`" @click="emit('tippen', i)">{{ angezeigt[i] }}</button>
    </div>
  </div>
</template>

<style scoped>
.tab { display: flex; align-items: stretch; justify-content: center; gap: 6px; width: 100%; max-width: 100%; }
.tab__spalte { flex: 1 1 0; min-width: 0; max-width: 92px; display: flex; flex-direction: column; gap: 6px; }
.tab__spalte--namen { flex: 0 0 auto; max-width: none; padding-right: 6px; }
.tab__zelle { box-sizing: border-box; height: 64px; display: grid; place-items: center; padding: 0 6px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font: inherit; font-size: 30px; font-weight: 800; text-align: center; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); width: 100%; min-width: 0; }
.tab__zelle--kopf { height: 50px; font-size: 24px; background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); border-color: transparent; }
.tab__spalte--namen .tab__zelle { font-size: 20px; }
.tab__spalte--namen .tab__zelle--kopf:last-child { height: 64px; }
.tab__knopf { cursor: pointer; }
.tab__knopf:not(:disabled):hover { border-color: var(--aufg-antwort-e-1); }
.tab__knopf--zu, .tab__knopf:disabled { cursor: default; opacity: 1; }
.tab__zelle--stimmt { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.tab__zelle--gewaehlt { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.tab__zelle--richtig { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.tab__zelle--falsch { border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.tab__feld { outline: none; border-style: dashed; }
.tab__feld:focus { border-style: solid; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.tab__feld:disabled { opacity: 1; }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

@media (max-width: 600px) {
  .tab { flex-direction: column; align-items: center; gap: 4px; max-width: 320px; margin: 0 auto; }
  .tab__spalte { flex-direction: row; max-width: none; width: 100%; gap: 6px; }
  .tab__spalte--namen { padding-right: 0; }
  .tab__zelle { flex: 1 1 0; height: 42px; font-size: 24px; border-width: 2px; }
  .tab__spalte--namen .tab__zelle { font-size: 20px; height: 40px; }
  .tab__spalte--namen .tab__zelle--kopf:last-child { height: 40px; }
  .tab__zelle--kopf { height: 42px; }
}
@media (prefers-reduced-motion: reduce) { .tab__zelle--falsch { animation: none; } }
</style>
