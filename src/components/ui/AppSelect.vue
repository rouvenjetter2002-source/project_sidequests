<script setup lang="ts">
import { computed, useId } from 'vue'
import AppAuswahl from './AppAuswahl.vue'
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
    <AppAuswahl :id="id" v-model="wert" :optionen="optionen" :platzhalter="platzhalter" :gesperrt="gesperrt" :fehlerhaft="!!fehler" :beschreibung="beschreibung" />
    <p v-if="fehler" :id="fehlerId" class="feld__fehler">
      <AppIcon name="warnung" :size="16" />
      {{ fehler }}
    </p>
    <p v-if="hinweis" :id="hinweisId" class="feld__hinweis">{{ hinweis }}</p>
  </div>
</template>

<style scoped src="./feld.css"></style>
