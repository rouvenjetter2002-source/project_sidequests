<script setup lang="ts">
/* Kleines Menü hinter «⋯»: wenige Dinge, die man selten braucht (bearbeiten, kopieren, löschen). */
import { nextTick, onBeforeUnmount, ref, useId } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'

export interface MenuePunkt {
  id: string
  text: string
  icon?: IconName
  /** Rot: löscht etwas */
  gefahr?: boolean
}

defineProps<{
  punkte: MenuePunkt[]
  /** Beschriftung des Knopfs für Vorleseprogramme, z. B. «Weitere Aktionen für Klasse 5b» */
  label: string
  /** Statt «⋯»: ein Hauptknopf mit Text und Plus */
  knopfText?: string
}>()
const emit = defineEmits<{ waehle: [id: string] }>()

const offen = ref(false)
const wurzel = ref<HTMLElement | null>(null)
const listeId = useId()

function aussenKlick(e: Event) {
  if (wurzel.value && !wurzel.value.contains(e.target as Node)) zu()
}
function taste(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    zu()
    wurzel.value?.querySelector<HTMLElement>('.menue__knopf')?.focus()
  }
}
async function auf() {
  offen.value = true
  document.addEventListener('pointerdown', aussenKlick)
  await nextTick()
  wurzel.value?.querySelector<HTMLElement>('.menue__punkt')?.focus()
}
function zu() {
  offen.value = false
  document.removeEventListener('pointerdown', aussenKlick)
}
function umschalten() {
  if (offen.value) zu()
  else auf()
}
function waehle(id: string) {
  zu()
  emit('waehle', id)
}
onBeforeUnmount(() => document.removeEventListener('pointerdown', aussenKlick))
</script>

<template>
  <div ref="wurzel" class="menue" @keydown="taste">
    <button
      type="button"
      class="menue__knopf"
      :class="{ 'menue__knopf--text': knopfText }"
      :aria-label="label"
      :title="label"
      aria-haspopup="true"
      :aria-expanded="offen"
      :aria-controls="listeId"
      @click.stop="umschalten"
    >
      <template v-if="knopfText">
        <AppIcon name="plus" :size="18" />
        {{ knopfText }}
        <AppIcon name="winkel-rechts" :size="16" class="menue__unten" />
      </template>
      <AppIcon v-else name="mehr" :size="20" />
    </button>
    <ul v-show="offen" :id="listeId" class="menue__liste">
      <li v-for="p in punkte" :key="p.id">
        <button type="button" class="menue__punkt" :class="{ 'menue__punkt--gefahr': p.gefahr }" @click.stop="waehle(p.id)">
          <AppIcon v-if="p.icon" :name="p.icon" :size="18" />
          {{ p.text }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.menue {
  display: flex;
  position: relative;
  /* liegt über dem Link einer ganzen Kachel */
  z-index: 1;
}

.menue:focus-within {
  z-index: 5;
}

.menue__knopf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border: 0;
  border-radius: var(--radius-rund);
  background: transparent;
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.menue__knopf:hover,
.menue__knopf[aria-expanded='true'] {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.menue__knopf:focus-visible,
.menue__punkt:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.menue__knopf--text,
.menue__knopf--text:hover,
.menue__knopf--text[aria-expanded='true'] {
  gap: var(--abstand-2);
  width: auto;
  height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border-radius: var(--radius);
  background: var(--farbe-akzent);
  color: var(--farbe-seite);
  font: inherit;
  font-weight: 700;
  white-space: nowrap;
}

.menue__unten {
  transform: rotate(90deg);
}

.menue__liste {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: var(--ebene-menue);
  min-width: var(--menue-breite);
  margin: var(--abstand-1) 0 0;
  padding: var(--abstand-1);
  list-style: none;
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-leiste);
}

.menue__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.menue__punkt:hover {
  background: var(--farbe-flaeche-hover);
}

.menue__punkt--gefahr {
  color: var(--farbe-fehler);
}
</style>
