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
  /** Kleine Angabe rechts, z. B. «3 online» */
  info?: string
  /** Das ist gerade offen (mit Haken) */
  aktiv?: boolean
  /** Linie darüber */
  trenner?: boolean
}

withDefaults(defineProps<{
  punkte: MenuePunkt[]
  /** Beschriftung des Knopfs für Vorleseprogramme, z. B. «Weitere Aktionen für Klasse 5b» */
  label: string
  /** Statt «⋯»: ein Hauptknopf mit Text und Zeichen */
  knopfText?: string
  knopfIcon?: IconName
  /** «titel»: sieht aus wie eine Überschrift, die Liste öffnet sich nach rechts. «neben»: ruhiger, kleiner Knopf */
  knopfArt?: 'haupt' | 'titel' | 'neben'
}>(), { knopfText: undefined, knopfIcon: undefined, knopfArt: 'haupt' })
const emit = defineEmits<{ waehle: [id: string]; auf: [] }>()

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
  emit('auf')
  document.addEventListener('pointerdown', aussenKlick)
  await nextTick()
  ;(wurzel.value?.querySelector<HTMLElement>('[aria-current]') ?? wurzel.value?.querySelector<HTMLElement>('.menue__punkt'))?.focus()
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
  <div ref="wurzel" class="menue" :class="{ 'menue--offen': offen, 'menue--titel': knopfArt === 'titel', 'menue--neben': knopfArt === 'neben' }" @keydown="taste">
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
        <AppIcon v-if="knopfArt === 'haupt' || (knopfArt === 'neben' && knopfIcon)" :name="knopfIcon ?? 'plus'" :size="18" />
        <span class="menue__knopftext">{{ knopfText }}</span>
        <AppIcon name="winkel-rechts" :size="16" class="menue__unten" />
      </template>
      <AppIcon v-else name="mehr" :size="20" />
    </button>
    <ul v-show="offen" :id="listeId" class="menue__liste">
      <li v-for="p in punkte" :key="p.id" :class="{ menue__trenner: p.trenner }">
        <button type="button" class="menue__punkt" :class="{ 'menue__punkt--gefahr': p.gefahr, 'menue__punkt--aktiv': p.aktiv }" :aria-current="p.aktiv ? 'true' : undefined" @click.stop="waehle(p.id)">
          <AppIcon v-if="p.icon" :name="p.icon" :size="18" />
          <span class="menue__text">{{ p.text }}</span>
          <span v-if="p.info" class="menue__info">{{ p.info }}</span>
          <AppIcon v-if="p.aktiv" name="haken" :size="16" />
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

.menue--offen {
  z-index: var(--ebene-menue);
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
  font: inherit;
  font-weight: 700;
  white-space: nowrap;
  background: var(--hub-knopf-flaeche);
  box-shadow: var(--hub-knopf-schatten);
  color: var(--hub-knopf-text);
  border-radius: var(--hub-knopf-radius);
}

/* Ruhiger Nebenknopf */
.menue--neben .menue__knopf {
  height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  color: var(--farbe-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.menue--neben .menue__knopf:hover,
.menue--neben .menue__knopf[aria-expanded='true'] {
  background: var(--hub-knopf-ruhig-hover);
}

/* Wie eine Überschrift */
.menue--titel {
  min-width: 0;
}

.menue--titel .menue__knopf {
  max-width: 100%;
  color: var(--farbe-text);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.menue--titel .menue__knopf:hover,
.menue--titel .menue__knopf[aria-expanded='true'] {
  background: var(--hub-knopf-ruhig-hover);
}

.menue--titel .menue__knopftext {
  overflow: hidden;
  text-overflow: ellipsis;
}

.menue--titel .menue__liste {
  right: auto;
  left: 0;
  min-width: var(--menue-breite-klassen);
  max-height: var(--menue-hoehe-klassen);
  overflow-y: auto;
}

.menue__unten {
  flex: none;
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
  border: 0;
  border-radius: var(--radius-flaeche);
  background: var(--hub-menue);
  box-shadow: var(--flaeche-glanz), var(--schatten-leiste);
}

.menue__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  width: 100%;
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  /* Gleiche Schrift wie auf den Knöpfen */
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: var(--zeilenhoehe-eng);
  text-align: left;
  cursor: pointer;
}

.menue__punkt:hover {
  background: var(--hub-knopf-ruhig-hover);
}

.menue__trenner {
  margin-top: var(--abstand-1);
  padding-top: var(--abstand-1);
  border-top: var(--linie-duenn) solid var(--farbe-rand-sanft);
}

.menue__punkt--aktiv {
  background: var(--farbe-menue-aktiv);
  color: var(--farbe-akzent);
}

.menue__text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.menue__info {
  margin-left: auto;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  white-space: nowrap;
}

.menue__punkt--gefahr {
  color: var(--farbe-fehler);
}
</style>
