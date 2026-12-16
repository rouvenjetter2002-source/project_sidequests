<script setup lang="ts">
/* Eigenes Auswahlfeld für Lückensätze (kein System-Dropdown): Knopf in der Lücke, darunter eine Liste zum Antippen. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{ optionen: string[]; modelValue: number | null; beschriftung: string }>()
const emit = defineEmits<{ 'update:modelValue': [i: number] }>()

const offen = ref(false)
/** Reicht der Platz unter der Lücke nicht, klappt die Liste nach oben auf */
const nachOben = ref(false)
const maxHoehe = ref(320)
/** Kurze Antworten (Zahlen, einzelne Wörter) stehen in einem Raster: so ist die Liste klein und man muss nicht scrollen */
const kurz = computed(() => props.optionen.length > 3 && props.optionen.every((o) => o.length <= 6))
const spalten = computed(() => (props.optionen.length > 6 ? 4 : 2))
const aktiv = ref(0)
const wurzel = ref<HTMLElement | null>(null)
const knopf = ref<HTMLButtonElement | null>(null)
const liste = ref<HTMLElement | null>(null)
const id = `luecke-${Math.random().toString(36).slice(2, 8)}`

function platzMessen() {
  const r = knopf.value?.getBoundingClientRect()
  if (!r) return
  /* Die Seite wird je nach Fenster vergrössert oder verkleinert: der Platz zählt in Seitenpunkten, nicht in Bildschirmpunkten */
  const massstab = knopf.value && knopf.value.offsetHeight > 0 ? r.height / knopf.value.offsetHeight : 1
  const gewuenscht = (kurz.value ? Math.ceil(props.optionen.length / spalten.value) * 62 : props.optionen.length * 62) + 20
  const unten = (window.innerHeight - r.bottom - 16) / massstab
  const oben = (r.top - 16) / massstab
  nachOben.value = unten < gewuenscht && oben > unten
  /* Die Liste darf so hoch werden, wie sie ist (höchstens bis zum Rand des Fensters): nur wenn der Platz wirklich fehlt, scrollt sie */
  maxHoehe.value = Math.max(140, Math.min(560, nachOben.value ? oben : unten))
}
function umschalten() {
  if (!offen.value) platzMessen()
  offen.value = !offen.value
}
function waehlen(i: number) {
  emit('update:modelValue', i)
  offen.value = false
  knopf.value?.focus()
}
function ausserhalb(e: Event) {
  if (wurzel.value && !wurzel.value.contains(e.target as Node)) offen.value = false
}
watch(offen, (o) => {
  if (o) {
    aktiv.value = props.modelValue ?? 0
    document.addEventListener('pointerdown', ausserhalb)
    nextTick(() => liste.value?.querySelector<HTMLElement>('[data-aktiv="true"]')?.scrollIntoView({ block: 'nearest' }))
  } else document.removeEventListener('pointerdown', ausserhalb)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', ausserhalb))

function taste(e: KeyboardEvent) {
  const n = props.optionen.length
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!offen.value) { platzMessen(); offen.value = true; return }
    aktiv.value = (aktiv.value + (e.key === 'ArrowDown' ? 1 : n - 1)) % n
  } else if (e.key === 'Enter' || e.key === ' ') {
    if (offen.value) { e.preventDefault(); waehlen(aktiv.value) }
  } else if (e.key === 'Escape' && offen.value) {
    e.preventDefault(); offen.value = false
  } else if (e.key === 'Tab') offen.value = false
}
</script>

<template>
  <span ref="wurzel" class="ld">
    <button ref="knopf" type="button" class="ld__knopf" :class="{ 'ld__knopf--leer': modelValue === null, 'ld__knopf--offen': offen }" aria-haspopup="listbox" :aria-expanded="offen" :aria-controls="id" :aria-label="beschriftung" @click="umschalten" @keydown="taste">
      <span class="ld__text">{{ modelValue === null ? 'wähle …' : optionen[modelValue] }}</span>
      <svg class="ld__pfeil" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </button>
    <Transition name="ld-fahrt">
      <ul v-if="offen" :id="id" ref="liste" class="ld__liste" :class="{ 'ld__liste--oben': nachOben, 'ld__liste--raster': kurz }" :style="{ maxHeight: `${maxHoehe}px`, '--spalten': spalten }" role="listbox" :aria-label="beschriftung">
        <li v-for="(o, i) in optionen" :key="i" role="option" class="ld__eintrag" :class="{ 'ld__eintrag--aktiv': aktiv === i, 'ld__eintrag--gewaehlt': modelValue === i }" :aria-selected="modelValue === i" :data-aktiv="aktiv === i" @pointerenter="aktiv = i" @click="waehlen(i)">
          <span>{{ o }}</span>
          <svg v-if="modelValue === i" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4.5 10.5 8.5 14.5 15.5 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </li>
      </ul>
    </Transition>
  </span>
</template>

<style scoped>
.ld { position: relative; display: inline-block; vertical-align: middle; margin: 2px 4px; max-width: 100%; }
.ld__knopf { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 6px 12px 6px 16px; font: inherit; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-1); border-radius: 12px; cursor: pointer; max-width: 100%; text-align: left; transition: border-color 0.2s, box-shadow 0.2s, background 0.2s; }
.ld__knopf:hover { background: color-mix(in srgb, var(--aufg-gold-1) 14%, var(--aufg-faerbe-leer)); }
.ld__knopf:focus-visible, .ld__knopf--offen { outline: none; box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.ld__knopf--leer { border-style: dashed; color: var(--aufg-gold-text); }
.ld__pfeil { flex: none; color: var(--aufg-gold-text); transition: transform 0.25s; }
.ld__knopf--offen .ld__pfeil { transform: rotate(180deg); }
.ld__liste { position: absolute; z-index: 30; left: 0; top: calc(100% + 6px); min-width: 100%; width: max-content; max-width: min(86vw, 420px); margin: 0; padding: 6px; list-style: none; border-radius: 14px; border: 2px solid var(--aufg-gold-rand); background: var(--flaeche-verlauf); box-shadow: 0 14px 32px rgba(0, 0, 0, 0.6); transform-origin: top left; overflow-y: auto; }
.ld__liste--raster { display: grid; grid-template-columns: repeat(var(--spalten), minmax(72px, 1fr)); gap: 4px; }
.ld__liste--raster .ld__eintrag { justify-content: center; }
.ld__liste--oben { top: auto; bottom: calc(100% + 6px); transform-origin: bottom left; }
.ld__eintrag { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 10px; font-size: 19px; font-weight: 600; color: var(--aufg-frage-text); cursor: pointer; }
.ld__eintrag--aktiv { background: color-mix(in srgb, var(--aufg-gold-1) 22%, transparent); }
.ld__eintrag--gewaehlt { color: var(--aufg-gold-text); font-weight: 700; }
.ld-fahrt-enter-active, .ld-fahrt-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.ld-fahrt-enter-from, .ld-fahrt-leave-to { opacity: 0; transform: translateY(-6px) scale(0.97); }
.ld__liste--oben.ld-fahrt-enter-from, .ld__liste--oben.ld-fahrt-leave-to { transform: translateY(6px) scale(0.97); }
@media (max-width: 760px) { .ld__knopf { font-size: 18px; } .ld__eintrag { font-size: 17px; padding: 12px 12px; } }
@media (prefers-reduced-motion: reduce) { .ld-fahrt-enter-active, .ld-fahrt-leave-active, .ld__pfeil { transition: none; } }
</style>
