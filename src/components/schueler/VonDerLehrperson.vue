<script setup lang="ts">
/* Für Kinder ohne «Lernen»: Sie haben keine Hauptseite, darum stehen Prüfungen, Aufträge und Nachrichten oben bei «Sidequests». */
import { auftragPfad } from '../../api'
import { useNachrichten } from '../../composables/nachrichten'
import AuftragKarte from './AuftragKarte.vue'
import NachrichtenListe from './NachrichtenListe.vue'
import PruefungStreifen from './PruefungStreifen.vue'

const nachrichten = useNachrichten()
</script>

<template>
  <div class="von">
    <PruefungStreifen v-for="e in nachrichten.pruefungen" :key="e.id" :pruefung="e" />
    <AuftragKarte v-for="a in nachrichten.auftraege.filter((x) => x.auftrag.bereich === 'sidequests')" :key="a.id" :auftrag="a.auftrag" :datum="a.datum">
      <RouterLink class="stein-knopf" :to="auftragPfad(a.auftrag)">Los</RouterLink>
    </AuftragKarte>
    <NachrichtenListe :n="nachrichten" @umschalten="nachrichten.alleZeigen = !nachrichten.alleZeigen" />
  </div>
</template>

<style scoped>
.von { display: flex; flex-direction: column; gap: 16px; }
.von:not(:has(*)) { display: none; }
.stein-knopf { text-decoration: none; }
</style>
