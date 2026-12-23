<script setup lang="ts">
import { useId } from 'vue'

withDefaults(
  defineProps<{
    label: string
    hinweis?: string
    gesperrt?: boolean
    /** Nur der Schalter: der Name steht schon daneben (Vorleseprogramme lesen ihn trotzdem) */
    ohneText?: boolean
  }>(),
  { hinweis: undefined },
)

const an = defineModel<boolean>({ default: false })
const id = useId()
</script>

<template>
  <div class="schalter" :class="{ 'schalter--gesperrt': gesperrt }">
    <button
      :id="id"
      type="button"
      role="switch"
      class="schalter__knopf"
      :class="{ 'schalter__knopf--an': an }"
      :aria-checked="an"
      :aria-describedby="hinweis ? `${id}-hinweis` : undefined"
      :disabled="gesperrt"
      @click="an = !an"
    >
      <span class="schalter__punkt" />
    </button>
    <div class="schalter__text" :class="{ 'schalter__text--weg': ohneText }">
      <label :for="id" class="schalter__label">{{ label }}</label>
      <p v-if="hinweis" :id="`${id}-hinweis`" class="schalter__hinweis">{{ hinweis }}</p>
    </div>
  </div>
</template>

<style scoped>
.schalter {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
}

.schalter__knopf {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 28px;
  padding: 0;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-rund);
  background: var(--farbe-seite);
  cursor: pointer;
  transition: background-color var(--dauer-kurz);
}

.schalter__punkt {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: var(--radius-rund);
  background: var(--farbe-text-leise);
  transition: transform var(--dauer-kurz);
}

.schalter__knopf--an {
  background: var(--farbe-akzent);
  border-color: var(--farbe-akzent);
}

.schalter__knopf--an .schalter__punkt {
  transform: translateX(20px);
  background: var(--farbe-auf-akzent);
}

.schalter__text--weg {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.schalter__label {
  cursor: pointer;
}

.schalter__hinweis {
  margin: 0;
  font-size: var(--text-klein);
  color: var(--farbe-text-leise);
}

.schalter--gesperrt {
  opacity: 0.5;
}

.schalter--gesperrt .schalter__knopf,
.schalter--gesperrt .schalter__label {
  cursor: not-allowed;
}
</style>
