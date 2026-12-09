<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    typ?: 'text' | 'password' | 'email' | 'number' | 'search' | 'date'
    platzhalter?: string
    hinweis?: string
    /** Fehlermeldung. Wenn gesetzt, wird das Feld rot markiert. */
    fehler?: string
    gesperrt?: boolean
    pflicht?: boolean
    autocomplete?: string
    /** Mehrzeiliges Feld (Textbereich) mit so vielen Zeilen */
    zeilen?: number
  }>(),
  { typ: 'text', platzhalter: undefined, hinweis: undefined, fehler: undefined, autocomplete: 'off', zeilen: undefined },
)

const wert = defineModel<string>({ default: '' })

/** Passwort gerade lesbar? */
const sichtbar = ref(false)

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
    <div class="feld__rahmen">
      <textarea
        v-if="zeilen"
        :id="id"
        v-model="wert"
        class="feld__eingabe feld__eingabe--mehrzeilig"
        :rows="zeilen"
        :placeholder="platzhalter"
        :disabled="gesperrt"
        :required="pflicht"
        :aria-invalid="fehler ? 'true' : undefined"
        :aria-describedby="beschreibung"
      />
      <input
        v-else
        :id="id"
        v-model="wert"
        class="feld__eingabe"
        :class="{ 'feld__eingabe--mit-knopf': typ === 'password' }"
        :type="typ === 'password' && sichtbar ? 'text' : typ"
        :placeholder="platzhalter"
        :disabled="gesperrt"
        :required="pflicht"
        :autocomplete="autocomplete"
        :aria-invalid="fehler ? 'true' : undefined"
        :aria-describedby="beschreibung"
      />
      <!-- Bei Passwörtern: Knopf zum Anzeigen und Verstecken -->
      <button
        v-if="typ === 'password'"
        type="button"
        class="feld__auge"
        :aria-label="sichtbar ? 'Passwort verstecken' : 'Passwort anzeigen'"
        :title="sichtbar ? 'Passwort verstecken' : 'Passwort anzeigen'"
        :aria-pressed="sichtbar"
        :disabled="gesperrt"
        @click="sichtbar = !sichtbar"
      >
        <AppIcon :name="sichtbar ? 'auge-zu' : 'auge'" :size="20" />
      </button>
    </div>
    <p v-if="fehler" :id="fehlerId" class="feld__fehler">
      <AppIcon name="warnung" :size="16" />
      {{ fehler }}
    </p>
    <p v-if="hinweis" :id="hinweisId" class="feld__hinweis">{{ hinweis }}</p>
  </div>
</template>

<style scoped src="./feld.css"></style>
