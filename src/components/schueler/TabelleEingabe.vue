<script setup lang="ts">
/* Tabelle «Figur → Hölzchen»: gegebene Zahlen stehen da, leere Zellen tippt das Kind.
   Am Computer liegt die Tabelle waagrecht, am Handy senkrecht (ohne Scrollbalken). */
defineProps<{
  figuren: number[]
  werte: number[]
  gegeben: boolean[]
  eingaben: string[]
  marken: ('' | 'richtig' | 'falsch')[]
  gesperrt: boolean
}>()
const emit = defineEmits<{ eingabe: [i: number, text: string]; enter: [] }>()

function nurZiffern(e: Event, i: number) {
  const el = e.target as HTMLInputElement
  const t = el.value.replace(/\D/g, '').slice(0, 2)
  el.value = t
  emit('eingabe', i, t)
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
      <span v-if="gegeben[i]" class="tab__zelle tab__zelle--gegeben">{{ werte[i] }}</span>
      <input
        v-else
        class="tab__zelle tab__feld"
        :class="marken[i] ? `tab__feld--${marken[i]}` : ''"
        type="text"
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength="2"
        autocomplete="off"
        :value="eingaben[i]"
        :disabled="gesperrt"
        :aria-label="`Hölzchen von Figur ${f}`"
        @input="nurZiffern($event, i)"
        @keydown.enter.prevent="emit('enter')"
      />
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
.tab__zelle--gegeben { background: transparent; border-color: var(--aufg-gold-rand); }
.tab__feld { outline: none; border-style: dashed; }
.tab__feld:focus { border-style: solid; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.tab__feld--richtig { border-style: solid; border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.tab__feld--falsch { border-style: solid; border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.tab__feld:disabled { opacity: 1; }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

@media (max-width: 600px) {
  .tab { flex-direction: column; align-items: center; gap: 6px; max-width: 320px; margin: 0 auto; }
  .tab__spalte { flex-direction: row; max-width: none; width: 100%; gap: 8px; }
  .tab__spalte--namen { padding-right: 0; }
  .tab { gap: 4px; }
  .tab__spalte { gap: 6px; }
  .tab__zelle { flex: 1 1 0; height: 42px; font-size: 24px; border-width: 2px; }
  .tab__spalte--namen .tab__zelle { font-size: 20px; height: 40px; }
  .tab__spalte--namen .tab__zelle--kopf:last-child { height: 40px; }
  .tab__zelle--kopf { height: 42px; }
}
@media (prefers-reduced-motion: reduce) { .tab__feld--falsch { animation: none; } }
</style>
