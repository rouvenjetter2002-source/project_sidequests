<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

withDefaults(
  defineProps<{
    titel: string
    /** Innerhalb eines nativen Dialogs muss das Fenster dort bleiben. */
    eingebettet?: boolean
    /** Beschriftung des Schliessen-Knopfs (für Vorleseprogramme) */
    schliessenLabel?: string
    breite?: 'normal' | 'breit'
  }>(),
  { schliessenLabel: 'Schliessen', breite: 'normal' },
)

const offen = defineModel<boolean>('offen', { required: true })

const titelId = useId()
const fenster = ref<HTMLElement | null>(null)
let vorherFokus: HTMLElement | null = null

const FOKUSSIERBAR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function fokussierbare(): HTMLElement[] {
  return fenster.value ? Array.from(fenster.value.querySelectorAll<HTMLElement>(FOKUSSIERBAR)) : []
}

function schliessen() {
  offen.value = false
}

/** Esc schliesst, Tab bleibt im Fenster */
function taste(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    schliessen()
    return
  }
  if (event.key !== 'Tab') return
  const liste = fokussierbare()
  const erstes = liste[0]
  const letztes = liste[liste.length - 1]
  if (!erstes || !letztes) {
    event.preventDefault()
    return
  }
  if (event.shiftKey && document.activeElement === erstes) {
    event.preventDefault()
    letztes.focus()
  } else if (!event.shiftKey && document.activeElement === letztes) {
    event.preventDefault()
    erstes.focus()
  }
}

watch(
  offen,
  async (istOffen) => {
    if (istOffen) {
      vorherFokus = document.activeElement as HTMLElement | null
      document.body.style.overflow = 'hidden'
      await nextTick()
      // Erstes Feld im Inhalt fokussieren, sonst den Schliessen-Knopf
      const liste = fokussierbare()
      ;(liste[1] ?? liste[0])?.focus()
    } else {
      document.body.style.overflow = ''
      vorherFokus?.focus()
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})

</script>

<template>
  <Teleport to="body" :disabled="eingebettet">
    <div v-if="offen" class="hintergrund" @mousedown.self="schliessen">
      <div
        ref="fenster"
        class="fenster"
        :class="`fenster--${breite}`"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titelId"
        @keydown="taste"
      >
        <header class="fenster__kopf">
          <h2 :id="titelId" class="fenster__titel">{{ titel }}</h2>
          <button type="button" class="fenster__zu" :aria-label="schliessenLabel" :title="schliessenLabel" @click="schliessen">
            <AppIcon name="schliessen" :size="20" />
          </button>
        </header>
        <div class="fenster__inhalt"><slot /></div>
        <footer v-if="$slots.fuss" class="fenster__fuss"><slot name="fuss" /></footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.hintergrund {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--abstand-5);
  background: var(--farbe-abdunkeln);
}

.fenster {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--breite-fenster);
  max-height: 100%;
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-leiste);
}

.fenster--breit {
  max-width: calc(var(--breite-fenster) * 1.6);
}

.fenster__kopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-4) var(--abstand-5);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
}

.fenster__titel {
  margin: 0;
  font-size: var(--text-titel);
}

.fenster__zu {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  margin-left: auto;
  border: 0;
  border-radius: var(--radius-klein);
  background: none;
  color: var(--farbe-text-leise);
  cursor: pointer;
}

.fenster__zu:hover {
  background: var(--farbe-flaeche-hover);
  color: var(--farbe-text);
}

.fenster__inhalt {
  padding: var(--abstand-5);
  overflow: auto;
}

.fenster__fuss {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
  padding: var(--abstand-4) var(--abstand-5);
  border-top: var(--linie-duenn) solid var(--farbe-linie);
}

@media (max-width: 760px) {
  .hintergrund { padding: var(--abstand-3); align-items: flex-end; }
  .fenster, .fenster--breit { max-width: 100%; max-height: 90dvh; }
  .fenster__kopf { padding: var(--abstand-3) var(--abstand-4); }
}
</style>
