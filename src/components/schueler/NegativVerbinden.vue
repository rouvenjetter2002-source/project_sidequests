<script setup lang="ts">
/* Rechnungen mit dem gleichen Ergebnis verbinden: zwei Karten nacheinander antippen. Ein Paar hat die gleiche Farbe und den gleichen Buchstaben.
   Eine verbundene Karte antippen löst ihr Paar wieder. */
import { ref } from 'vue'

const props = defineProps<{ karten: string[]; ein: string[]; marken: string[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const offen = ref<number | null>(null)
function tippe(i: number) {
  if (props.gesperrt) return
  if (props.ein[i]) { const nr = props.ein[i]; offen.value = null; emit('aendern', props.ein.map((x) => (x === nr ? '' : x))); return }
  if (offen.value === null || offen.value === i) { offen.value = offen.value === i ? null : i; return }
  const mit = offen.value, nr = ['1', '2', '3', '4'].find((n) => !props.ein.includes(n)) ?? '1'
  offen.value = null
  emit('aendern', props.ein.map((x, j) => (j === i || j === mit ? nr : x)))
}
const buchstabe = (nr: string) => (nr ? 'ABCD'[Number(nr) - 1] : '')
</script>

<template>
  <div class="nv4">
    <div class="nv4-karten" :class="{ 'nv4-karten--vier': karten.length === 8 }" role="group" aria-label="Rechnungen">
      <button v-for="(t, i) in karten" :key="t" type="button" class="nv4-karte" :class="[ein[i] ? `nv4-karte--${ein[i]}` : '', { 'nv4-karte--an': offen === i }, marken[i]]" :disabled="gesperrt" :aria-pressed="offen === i" :aria-label="ein[i] ? `${t}, Paar ${buchstabe(ein[i])}` : t" @click="tippe(i)">
        <span>{{ t }}</span><span class="nv4-paar" :class="{ 'nv4-unsichtbar': !ein[i] }" aria-hidden="true">{{ buchstabe(ein[i]) || 'A' }}</span>
      </button>
    </div>
    <p class="nv4-hilfe" :class="{ 'nv4-unsichtbar': gesperrt }">Tippe zwei Karten an, die zusammengehören. Tippst du ein Paar an, löst es sich wieder.</p>
  </div>
</template>

<style scoped>
.nv4 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.nv4-karten { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 600px); }
.nv4-karten--vier { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.nv4-karte { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-2); min-height: 64px; padding: 0 var(--abstand-3); font: inherit; font-size: 21px; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.nv4-karte:disabled { opacity: 1; }
.nv4-karte--1 { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.nv4-karte--2 { background: var(--aufg-antwort-b-kante); border-color: var(--aufg-antwort-b-1); }
.nv4-karte--3 { background: var(--aufg-antwort-c-kante); border-color: var(--aufg-antwort-c-1); }
.nv4-karte--4 { background: var(--aufg-antwort-d-kante); border-color: var(--aufg-antwort-d-1); }
.nv4-karte--an { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: 2px; }
.nv4-paar { display: flex; flex: none; align-items: center; justify-content: center; width: 28px; height: 28px; font-size: var(--text-normal); color: var(--aufg-karte); background: var(--aufg-frage-text); border-radius: 50%; }
.nv4-karte.ns-richtig { outline: var(--linie-aktiv) solid var(--aufg-richtig); }
.nv4-karte.ns-fast { outline: var(--linie-aktiv) solid var(--aufg-fast-ring); }
.nv4-karte.ns-loesung { outline: var(--linie-aktiv) dashed var(--aufg-richtig); }
.nv4-hilfe { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.nv4-unsichtbar { visibility: hidden; }
@media (max-width: 600px) { .nv4-karten, .nv4-karten--vier { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
