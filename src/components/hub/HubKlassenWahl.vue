<script setup lang="ts">
/* Name der offenen Klasse als Auswahl: direkt in eine andere Klasse wechseln, der Reiter bleibt gleich */
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import { hubKlassenLaden, klasseAktivText, type HubKlasse, type KlasseAktiv } from '../../api'

const props = defineProps<{
  klasse: HubKlasse
  /** Ende der Adresse des offenen Reiters, z. B. «/fortschritt» (leer beim Reiter «Schüler») */
  reiterPfad: string
  /** Wer in welcher Klasse gerade aktiv ist (null = noch nicht geladen) */
  aktiv: Map<string, KlasseAktiv> | null
}>()
const emit = defineEmits<{ auf: [] }>()

const ALLE = 'alle'
const router = useRouter()
const klassen = ref<HubKlasse[]>([])

async function laden() {
  const liste = await hubKlassenLaden().catch(() => null)
  if (liste) klassen.value = liste
}
onMounted(laden)

const punkte = computed<MenuePunkt[]>(() => [
  ...(klassen.value.length ? klassen.value : [props.klasse]).map((k) => ({
    id: k.id,
    text: k.name,
    info: props.aktiv ? klasseAktivText(props.aktiv.get(k.id), k.anzahlSchueler) : undefined,
    aktiv: k.id === props.klasse.id,
  })),
  { id: ALLE, text: 'Alle Klassen', trenner: true },
])

function auf() {
  emit('auf')
  void laden()
}

function waehlen(id: string) {
  if (id === props.klasse.id) return
  void router.push(id === ALLE ? '/lehrperson' : `/lehrperson/klasse/${id}${props.reiterPfad}`)
}
</script>

<template>
  <AppMenue :punkte="punkte" :label="`${klasse.name}, Klasse wechseln`" :knopf-text="klasse.name" knopf-art="titel" @auf="auf" @waehle="waehlen" />
</template>
