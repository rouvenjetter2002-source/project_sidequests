<script setup lang="ts">
import { computed, useId } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

export interface Option {
  wert: string
  label: string
  gesperrt?: boolean
}

const props = withDefaults(
  defineProps<{
    label: string
    optionen: Option[]
    /** Text der leeren ersten Zeile, z. B. «Bitte wählen» */
    platzhalter?: string
    hinweis?: string
    fehler?: string
    gesperrt?: boolean
  }>(),
  { platzhalter: undefined, hinweis: undefined, fehler: undefined },
)

const wert = defineModel<string>({ default: '' })

const id = useId()
const hinweisId = `${id}-hinweis`
const fehlerId = `${id}-fehler`
const beschreibung = computed(
  () => [props.fehler ? fehlerId : null, props.hinweis ? hinweisId : null].filter(Boolean).join(' ') || undefined,
)
</script>

<template>
  <div class="feld" :class="{ 'feld--fehler': fehler }">
    <label :for="id" class="feld__label">{{ label }}</label>
    <div class="auswahl">
      <select
        :id="id"
        v-model="wert"
        class="feld__eingabe auswahl__feld"
        :disabled="gesperrt"
        :aria-invalid="fehler ? 'true' : undefined"
        :aria-describedby="beschreibung"
      >
        <option v-if="platzhalter" value="" disabled>{{ platzhalter }}</option>
        <option v-for="o in optionen" :key="o.wert" :value="o.wert" :disabled="o.gesperrt">{{ o.label }}</option>
      </select>
      <AppIcon name="pfeil-unten" :size="18" class="auswahl__pfeil" />
    </div>
    <p v-if="fehler" :id="fehlerId" class="feld__fehler">
      <AppIcon name="warnung" :size="16" />
      {{ fehler }}
    </p>
    <p v-if="hinweis" :id="hinweisId" class="feld__hinweis">{{ hinweis }}</p>
  </div>
</template>

<style scoped src="./feld.css"></style>
<style scoped>
.auswahl {
  position: relative;
}

.auswahl__feld {
  appearance: none;
  padding-right: calc(var(--abstand-3) * 2 + 18px);
  cursor: pointer;
}

.auswahl__feld option {
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
}

.auswahl__pfeil {
  position: absolute;
  top: 50%;
  right: var(--abstand-3);
  transform: translateY(-50%);
  color: var(--farbe-text-leise);
  pointer-events: none;
}
</style>
