<script setup lang="ts">
/* Bild zu einer Aufgabe: hochladen (wird verkleinert), ansehen, ersetzen, entfernen, beschreiben */
import { onBeforeUnmount, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { BILD_ALT_MAX, BILD_ERLAUBT, hubBildAdressen, hubBildHochladen, type HubBild } from '../../api'

const props = defineProps<{
  modelValue: HubBild | null
  /** Überschrift, zum Beispiel «Bild zur Frage» */
  label: string
  /** Fehler bei der Beschreibung */
  fehler?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [bild: HubBild | null]; hochgeladen: [pfad: string]; laden: [aktiv: boolean] }>()

const dateiFeld = ref<HTMLInputElement | null>(null)
const laedt = ref(false)
const meldung = ref('')
const ziehtDarueber = ref(false)
/** Adresse zum Anzeigen: gleich nach dem Hochladen die Datei selbst, sonst vom Speicher */
const anzeige = ref('')
let eigeneAdresse = ''

function eigeneAdresseFreigeben() {
  if (eigeneAdresse) URL.revokeObjectURL(eigeneAdresse)
  eigeneAdresse = ''
}

watch(
  () => props.modelValue?.pfad,
  async (pfad) => {
    if (!pfad) {
      anzeige.value = ''
      return
    }
    if (eigeneAdresse) return
    try {
      anzeige.value = (await hubBildAdressen([pfad])).get(pfad) ?? ''
    } catch {
      anzeige.value = ''
    }
  },
  { immediate: true },
)

onBeforeUnmount(eigeneAdresseFreigeben)

function waehlen() {
  dateiFeld.value?.click()
}

async function hochladen(datei: File | undefined) {
  if (!datei || laedt.value) return
  laedt.value = true
  emit('laden', true)
  meldung.value = ''
  try {
    const pfad = await hubBildHochladen(datei)
    eigeneAdresseFreigeben()
    eigeneAdresse = URL.createObjectURL(datei)
    anzeige.value = eigeneAdresse
    emit('hochgeladen', pfad)
    emit('update:modelValue', { pfad, alt: props.modelValue?.alt ?? '' })
  } catch (e) {
    meldung.value = e instanceof Error ? e.message : 'Das Bild konnte nicht hochgeladen werden.'
  } finally {
    laedt.value = false
    emit('laden', false)
    if (dateiFeld.value) dateiFeld.value.value = ''
  }
}

function gewaehlt(ereignis: Event) {
  hochladen((ereignis.target as HTMLInputElement).files?.[0])
}

function fallenGelassen(ereignis: DragEvent) {
  ziehtDarueber.value = false
  hochladen(ereignis.dataTransfer?.files?.[0])
}

function entfernen() {
  eigeneAdresseFreigeben()
  meldung.value = ''
  emit('update:modelValue', null)
}

function altAendern(alt: string) {
  if (props.modelValue) emit('update:modelValue', { ...props.modelValue, alt })
}
</script>

<template>
  <fieldset class="bildfeld">
    <legend>{{ label }} <span class="leise">(freiwillig)</span></legend>
    <input ref="dateiFeld" type="file" :accept="BILD_ERLAUBT.join(',')" class="versteckt" tabindex="-1" aria-hidden="true" @change="gewaehlt" />

    <button
      v-if="!modelValue"
      type="button"
      class="ablage"
      :class="{ 'ablage--darueber': ziehtDarueber }"
      :disabled="laedt"
      @click="waehlen"
      @dragover.prevent="ziehtDarueber = true"
      @dragleave="ziehtDarueber = false"
      @drop.prevent="fallenGelassen"
    >
      <AppIcon name="bild" :size="28" />
      <span v-if="laedt">Bild wird hochgeladen …</span>
      <span v-else><strong>Bild hinzufügen</strong> <span class="leise">oder hierher ziehen</span></span>
      <span class="leise klein">JPG, PNG oder WebP. Grosse Fotos werden automatisch verkleinert.</span>
    </button>

    <template v-else>
      <div class="bild">
        <img v-if="anzeige" :src="anzeige" :alt="modelValue.alt" />
        <span v-else class="leise">Bild wird geladen …</span>
      </div>
      <div class="knoepfe">
        <AppButton :text="laedt ? 'Einen Moment …' : 'Anderes Bild'" icon="bild" variante="sekundaer" groesse="klein" :gesperrt="laedt" @click="waehlen" />
        <AppButton text="Bild entfernen" icon="papierkorb" variante="sekundaer" groesse="klein" :gesperrt="laedt" @click="entfernen" />
      </div>
      <AppInput
        :model-value="modelValue.alt"
        label="Was ist auf dem Bild?"
        pflicht
        :hinweis="`Ein kurzer Satz für Schüler, die sich vorlesen lassen. Höchstens ${BILD_ALT_MAX} Zeichen.`"
        :fehler="fehler"
        @update:model-value="altAendern"
      />
    </template>

    <p v-if="meldung" class="fehler" role="alert"><AppIcon name="warnung" :size="16" /> {{ meldung }}</p>
  </fieldset>
</template>

<style scoped>
.bildfeld {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  border: 0;
}

.bildfeld legend {
  margin-bottom: var(--abstand-2);
  padding: 0;
  font-weight: var(--gewicht-halbfett);
}

.leise {
  color: var(--farbe-text-leise);
  font-weight: normal;
}

.klein {
  font-size: var(--text-klein);
}

.versteckt {
  display: none;
}

.ablage {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  min-height: var(--bild-feld-hoehe);
  padding: var(--abstand-4);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-zeile-hover);
  color: var(--farbe-text);
  font: inherit;
  text-align: center;
  cursor: pointer;
}

.ablage:hover:not(:disabled),
.ablage--darueber {
  border-color: var(--farbe-akzent);
  background: var(--farbe-flaeche-hover);
}

.ablage:disabled {
  cursor: progress;
}

.ablage:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.bild {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--bild-feld-hoehe);
  padding: var(--abstand-2);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-flaeche);
}

.bild img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

.fehler {
  display: flex;
  align-items: center;
  gap: var(--abstand-1);
  margin: 0;
  color: var(--farbe-fehler);
  font-size: var(--text-klein);
}
</style>
