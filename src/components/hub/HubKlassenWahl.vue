<script setup lang="ts">
/* Name der offenen Klasse als Auswahl: direkt in eine andere Klasse wechseln, der Reiter bleibt gleich */
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import { hubKlassenAktivLaden, hubKlassenLaden, klasseAktivText, type HubKlasse, type KlasseAktiv } from '../../api'

const props = defineProps<{
  klasse: HubKlasse
  /** Ende der Adresse des offenen Reiters, z. B. «/fortschritt» (leer beim Reiter «Schüler») */
  reiterPfad: string
}>()

const ALLE = 'alle'
const router = useRouter()
const klassen = ref<HubKlasse[]>([])
const aktiv = ref<Map<string, KlasseAktiv> | null>(null)

async function laden() {
  const [liste, a] = await Promise.all([hubKlassenLaden().catch(() => null), hubKlassenAktivLaden().catch(() => null)])
  if (liste) klassen.value = liste
  if (a) aktiv.value = a
}
onMounted(laden)

const punkte = computed<MenuePunkt[]>(() => [
  ...(klassen.value.length ? klassen.value : [props.klasse]).map((k) => ({
    id: k.id,
    text: k.name,
    info: aktiv.value ? klasseAktivText(aktiv.value.get(k.id), k.anzahlSchueler) : undefined,
    aktiv: k.id === props.klasse.id,
  })),
  { id: ALLE, text: 'Alle Klassen', trenner: true },
])

function waehlen(id: string) {
  if (id === props.klasse.id) return
  void router.push(id === ALLE ? '/lehrperson' : `/lehrperson/klasse/${id}${props.reiterPfad}`)
}
</script>

<template>
  <AppMenue :punkte="punkte" :label="`${klasse.name}, Klasse wechseln`" :knopf-text="klasse.name" knopf-art="titel" @auf="laden" @waehle="waehlen" />
</template>
