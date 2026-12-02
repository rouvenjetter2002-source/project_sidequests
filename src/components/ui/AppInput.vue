<script setup lang="ts">
import { computed, useId } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    typ?: 'text' | 'password' | 'email' | 'number' | 'search'
    platzhalter?: string
    hinweis?: string
    /** Fehlermeldung. Wenn gesetzt, wird das Feld rot markiert. */
    fehler?: string
    gesperrt?: boolean
    pflicht?: boolean
    autocomplete?: string
  }>(),
  { typ: 'text', platzhalter: undefined, hinweis: undefined, fehler: undefined, autocomplete: 'off' },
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
    <input
      :id="id"
      v-model="wert"
      class="feld__eingabe"
      :type="typ"
      :placeholder="platzhalter"
      :disabled="gesperrt"
      :required="pflicht"
      :autocomplete="autocomplete"
      :aria-invalid="fehler ? 'true' : undefined"
      :aria-describedby="beschreibung"
    />
    <p v-if="fehler" :id="fehlerId" class="feld__fehler">
      <AppIcon name="warnung" :size="16" />
      {{ fehler }}
    </p>
    <p v-if="hinweis" :id="hinweisId" class="feld__hinweis">{{ hinweis }}</p>
  </div>
</template>

<style scoped src="./feld.css"></style>
