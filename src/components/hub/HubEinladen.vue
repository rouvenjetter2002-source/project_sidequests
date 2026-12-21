<script setup lang="ts">
/* «Kinder einladen»: Knopf mit Fenster. Grosser Klassen-Code (gut für den Beamer) und Anmelde-Link zum Kopieren. */
import { computed } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import KopierKnopf from '../ui/KopierKnopf.vue'

const props = defineProps<{ klasse: { name: string; code: string }; variante?: 'primaer' | 'sekundaer'; /** Nur das Fenster: es wird von aussen geöffnet (v-model:offen) */ ohneKnopf?: boolean }>()

const offen = defineModel<boolean>('offen', { default: false })
const link = computed(() => `${window.location.origin}/anmelden?code=${props.klasse.code}`)
</script>

<template>
  <AppButton v-if="!ohneKnopf" text="Schüler einladen" icon="link" :variante="variante ?? 'sekundaer'" groesse="klein" @click.stop="offen = true" />
  <AppModal v-model:offen="offen" :titel="`Schüler in ${klasse.name} einladen`" breite="breit">
    <div class="einladen">
      <p class="einladen__frage">Klassen-Code</p>
      <p class="einladen__code" aria-label="Klassen-Code">{{ klasse.code }}</p>
      <div class="einladen__zeile">
        <span class="einladen__link">{{ link }}</span>
        <KopierKnopf :text="link" :label="`Anmelde-Link der Klasse ${klasse.name} kopieren`" />
      </div>
      <p class="leise">Der Link öffnet die Anmeldung gleich bei der Namenswahl dieser Klasse.</p>
    </div>
  </AppModal>
</template>

<style scoped>
.einladen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-3);
  text-align: center;
}

.einladen__frage {
  margin: 0;
  color: var(--farbe-text-leise);
}

.einladen__code {
  margin: 0;
  font-size: var(--text-beamer);
  font-weight: var(--gewicht-fett);
  letter-spacing: var(--abstand-code);
  line-height: 1;
}

.einladen__zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-2);
  max-width: 100%;
  margin-top: var(--abstand-3);
}

.einladen__link {
  overflow-wrap: anywhere;
  font-size: var(--text-gross);
}

.leise {
  margin: 0;
  color: var(--farbe-text-leise);
}
</style>
