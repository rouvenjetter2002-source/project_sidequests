<script setup lang="ts">
/* Einstellung «Nachrichten»: Dürfen die Kinder der Lehrperson schreiben? */
import { onMounted, ref } from 'vue'
import HubEinstellZeile from './hub/HubEinstellZeile.vue'
import AppButton from './ui/AppButton.vue'
import AppToggle from './ui/AppToggle.vue'
import { chatSchalter } from '../api'

const props = defineProps<{ klasse: string }>()
const an = ref(false)
const wartet = ref(true)
const fehler = ref(false)
const gespeichert = ref(false)

async function speichern(neu?: boolean) {
  wartet.value = true
  gespeichert.value = false
  try {
    an.value = await chatSchalter(props.klasse, neu)
    fehler.value = false
    gespeichert.value = neu !== undefined
  } catch {
    fehler.value = true
  } finally {
    wartet.value = false
  }
}
onMounted(() => speichern())
</script>

<template>
  <HubEinstellZeile titel="Nachrichten" :text="fehler ? 'Das hat nicht geklappt.' : an || wartet ? 'Die Kinder können dir schreiben.' : 'Die Kinder können dir nicht schreiben. Die Verläufe sind ausgeblendet.'">
    <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
    <AppButton v-if="fehler" text="Erneut laden" variante="sekundaer" groesse="klein" @click="speichern()" />
    <AppToggle v-else :model-value="an" label="Nachrichten" ohne-text :gesperrt="wartet" @update:model-value="speichern" />
  </HubEinstellZeile>
</template>

<style scoped>
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
</style>
