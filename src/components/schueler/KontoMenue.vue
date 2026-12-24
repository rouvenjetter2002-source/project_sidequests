<script setup lang="ts">
/* Der Konto-Knopf oben rechts: die eigene Figur. Dahinter stehen «Mein Konto», «Hilfe» und «Abmelden». */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { figurKarten } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'

const props = defineProps<{ name: string; figur?: string | null; /** «Abmelden», in der Ansicht der Lehrperson «Ansicht beenden» */ endeText: string }>()
const emit = defineEmits<{ konto: []; klasse: []; hilfe: []; ende: [] }>()

const bild = computed(() => (props.figur ? figurKarten[props.figur] : undefined))
const offen = ref(false)
const wurzel = ref<HTMLElement | null>(null)
const punkte = () => [...(wurzel.value?.querySelectorAll<HTMLElement>('.liste button') ?? [])]

function aussen(e: Event) {
  if (!wurzel.value?.contains(e.target as Node)) zu()
}
async function auf() {
  offen.value = true
  document.addEventListener('pointerdown', aussen)
  await nextTick()
  punkte()[0]?.focus({ preventScroll: true })
}
function zu() {
  offen.value = false
  document.removeEventListener('pointerdown', aussen)
}
function taste(e: KeyboardEvent) {
  if (!offen.value) return
  if (e.key === 'Escape') {
    zu()
    wurzel.value?.querySelector<HTMLElement>('.knopf')?.focus()
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const l = punkte()
    const i = l.indexOf(document.activeElement as HTMLElement)
    l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus()
  }
}
function verlassen(e: FocusEvent) {
  if (offen.value && e.relatedTarget && !wurzel.value?.contains(e.relatedTarget as Node)) zu()
}
function waehle(was: 'konto' | 'klasse' | 'hilfe' | 'ende') {
  zu()
  if (was === 'konto') emit('konto')
  else if (was === 'klasse') emit('klasse')
  else if (was === 'hilfe') emit('hilfe')
  else emit('ende')
}
onBeforeUnmount(() => document.removeEventListener('pointerdown', aussen))
</script>

<template>
  <div ref="wurzel" class="konto" @keydown="taste" @focusout="verlassen">
    <button type="button" class="knopf" :aria-label="`${name}: Konto, Hilfe und ${endeText}`" :aria-expanded="offen" @click="offen ? zu() : auf()">
      <span class="figur"><img v-if="bild" :src="bild" alt="" /><FigurPlatzhalter v-else /></span>
      <span class="name">{{ name }}</span>
      <svg class="pfeil" :class="{ 'pfeil--auf': offen }" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
    </button>
    <div v-if="offen" class="liste">
      <button type="button" @click="waehle('konto')">Mein Konto</button>
      <button type="button" @click="waehle('klasse')">Klasse beitreten</button>
      <button type="button" @click="waehle('hilfe')">Hilfe</button>
      <button type="button" class="ende" @click="waehle('ende')">{{ endeText }}</button>
    </div>
  </div>
</template>

<style scoped>
.konto { position: relative; flex: none; }
.knopf { display: flex; align-items: center; gap: 10px; height: 50px; padding: 0 14px 0 4px; border: 0; border-radius: var(--radius-kopf-knopf); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--knopf-kopf-symbol); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.figur { position: relative; flex: none; width: 42px; height: 42px; overflow: hidden; border-radius: 8px; }
.figur img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; display: block; }
.name { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pfeil { transition: transform 0.18s ease; }
.pfeil--auf { transform: rotate(180deg); }
.liste { position: absolute; z-index: 60; top: calc(100% + 12px); right: 0; min-width: 210px; padding: 8px; border-radius: var(--stein-radius); background: var(--quest-hell); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante), var(--menue-handy-schatten); }
.liste button { display: block; width: 100%; min-height: 48px; padding: 0 14px; border: 0; border-radius: 8px; background: none; color: var(--farbe-text-hell); font: inherit; font-size: 18px; font-weight: 600; text-align: left; cursor: pointer; }
.liste button:hover, .liste button:focus-visible { background: var(--quest-rille); }
.liste .ende { margin-top: 8px; border-top: 1px solid var(--quest-trenner); border-radius: 0 0 8px 8px; }
@media (max-width: 760px) {
  .name { display: none; }
  .knopf { gap: 6px; height: 44px; padding: 0 9px 0 4px; }
  .figur { width: 36px; height: 36px; }
}
</style>
