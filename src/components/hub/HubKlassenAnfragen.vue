<script setup lang="ts">
/* Kinder mit bestehendem Konto, die mit dem Klassen-Code in diese Klasse möchten */
import AppButton from '../ui/AppButton.vue'
import HubNamenKreis from './HubNamenKreis.vue'
import { anzeigename, type KlassenAnfrage } from '../../api'

defineProps<{ anfragen: KlassenAnfrage[]; laeuft: boolean }>()
defineEmits<{ annehmen: [ids: string[]]; ablehnen: [id: string] }>()
</script>

<template>
  <section class="anfragen" aria-labelledby="anfragen-titel">
    <header>
      <h2 id="anfragen-titel">{{ anfragen.length === 1 ? '1 Schüler möchte in diese Klasse' : `${anfragen.length} Schüler möchten in diese Klasse` }}</h2>
      <AppButton v-if="anfragen.length > 1" text="Alle annehmen" groesse="klein" :gesperrt="laeuft" @click="$emit('annehmen', anfragen.map((a) => a.id))" />
    </header>
    <ul>
      <li v-for="(a, i) in anfragen" :key="a.id">
        <HubNamenKreis :vorname="a.vorname" :initial="a.initial" :farbe="(i % 6) + 1" />
        <span class="name"><strong>{{ anzeigename(a) }}</strong><span v-if="a.konto_bei" class="leise">Konto bei {{ a.konto_bei }}</span></span>
        <AppButton text="Ablehnen" variante="sekundaer" groesse="klein" :gesperrt="laeuft" @click="$emit('ablehnen', a.id)" />
        <AppButton text="Annehmen" :variante="anfragen.length > 1 ? 'sekundaer' : 'primaer'" groesse="klein" :gesperrt="laeuft" @click="$emit('annehmen', [a.id])" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.anfragen { margin-bottom: var(--abstand-4); border: var(--linie-duenn) solid var(--flaeche-rand); border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); box-shadow: var(--flaeche-glanz), var(--schatten-flaeche); }
header { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); }
h2 { margin: 0; font-size: var(--text-normal); }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-4); border-top: var(--linie-duenn) solid var(--farbe-linie); }
.name { display: grid; flex: 1; min-width: 0; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
@media (max-width: 760px) { li { flex-wrap: wrap; } .name { flex-basis: 60%; } }
</style>
