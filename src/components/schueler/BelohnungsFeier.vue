<script setup lang="ts">
/* Feier nach einer Runde: neuer Rang und neue Abzeichen, eines nach dem anderen. Danach geht es zum Ergebnis. */
import { computed, ref } from 'vue'
import { RAENGE, type Abzeichen, type Rang } from '../../api'
import { rangBilder } from '../../assets/design'
import AbzeichenMedaille from './AbzeichenMedaille.vue'
import KaufFeier from './KaufFeier.vue'

const props = defineProps<{
  rang: { fachName: string; rang: Rang } | null
  abzeichen: Abzeichen[]
}>()
const emit = defineEmits<{ fertig: [] }>()

type Eintrag = { art: 'rang'; rang: { fachName: string; rang: Rang } } | { art: 'abzeichen'; abzeichen: Abzeichen }
const liste: Eintrag[] = [
  ...(props.rang ? [{ art: 'rang' as const, rang: props.rang }] : []),
  ...props.abzeichen.map((abzeichen) => ({ art: 'abzeichen' as const, abzeichen })),
]
const nr = ref(0)
const aktuell = computed(() => liste[nr.value])
const letzte = computed(() => nr.value >= liste.length - 1)

/* Je höher der Rang, desto grösser die Feier */
const RANG_SELTENHEIT = ['selten', 'selten', 'episch', 'episch', 'legendaer', 'legendaer', 'legendaer'] as const
const seltenheit = computed(() => (aktuell.value?.art === 'rang' ? RANG_SELTENHEIT[RAENGE.indexOf(aktuell.value.rang.rang)] ?? 'selten' : 'episch'))
const pille = computed(() => (aktuell.value?.art === 'rang' ? 'Neuer Rang' : 'Neues Abzeichen'))
const name = computed(() => (aktuell.value?.art === 'rang' ? aktuell.value.rang.rang : aktuell.value?.abzeichen.name ?? ''))
const text = computed(() => (aktuell.value?.art === 'rang' ? `${aktuell.value.rang.fachName}: Du hast diesen Rang erreicht.` : 'Das hast du dir verdient.'))
const bild = computed(() => (aktuell.value?.art === 'rang' ? rangBilder[aktuell.value.rang.rang.toLowerCase()] : undefined))

function weiter() {
  if (letzte.value) emit('fertig')
  else nr.value += 1
}
</script>

<template>
  <KaufFeier v-if="aktuell" :key="nr" :seltenheit="seltenheit" :pille="pille" :name="name" :text="text" :knopf="letzte ? 'Weiter' : 'Weiter zur nächsten Belohnung'" form="quadrat" @zu="weiter" @weiter="weiter">
    <div class="mitte">
      <img v-if="bild" :src="bild" alt="" class="rangbild" />
      <AbzeichenMedaille v-else-if="aktuell.art === 'abzeichen'" :abzeichen="aktuell.abzeichen" klein class="medaille" />
    </div>
  </KaufFeier>
</template>

<style scoped>
.mitte { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.rangbild { width: 82%; height: 82%; object-fit: contain; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.55)); }
.medaille { --abz-klein: min(30vh, 230px); }
/* Die Medaille liegt in der Mitte der Karte (nicht über die ganze Karte gezogen) */
.mitte .medaille :deep(.bild) { position: static !important; inset: auto !important; }
</style>
