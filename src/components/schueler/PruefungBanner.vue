<script setup lang="ts">
/* Prüfung am Gerät: Läuft eine, kommt das Kind hier hinein. Ist sie korrigiert, steht hier das Ergebnis (einmal gelesen nur noch als kleine Zeile). */
import { computed } from 'vue'
import { ECHTES_KIND_ID, meinePruefungen, type MeinePruefung } from '../../api'
import { useAbfrage } from '../../composables/abfrage'
import { pruefungGelesen } from '../../composables/pruefungGelesen'
import { testSchuelerId } from '../../composables/testSchueler'

const { stand } = useAbfrage<MeinePruefung[]>(async () => (testSchuelerId.value === ECHTES_KIND_ID ? meinePruefungen() : []), 10_000)
const text = { neu: { titel: 'Prüfung', knopf: 'Öffnen' }, offen: { titel: 'Prüfung läuft', knopf: 'Weiterschreiben' }, abgegeben: { titel: '', knopf: '' }, zurueck: { titel: 'Prüfung korrigiert', knopf: 'Ansehen' } }
const liste = computed(() => (stand.value ?? []).filter((p) => p.stand !== 'abgegeben').map((p) => ({ ...p, gelesen: p.stand === 'zurueck' && pruefungGelesen(p.id) })))
</script>

<template>
  <RouterLink v-for="p in liste" :key="p.id" :to="`/schueler/pruefung/${p.id}`" class="pb" :class="{ 'pb--klein': p.gelesen }">
    <span class="pb__titel">{{ text[p.stand].titel }}: {{ p.titel }}</span>
    <span class="pb__knopf">{{ text[p.stand].knopf }}</span>
  </RouterLink>
</template>

<style scoped>
.pb { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 22px; font-weight: 700; text-decoration: none; }
.pb__titel { min-width: 0; overflow-wrap: anywhere; }
.pb__knopf { flex: none; padding: 8px 18px; border-radius: 10px; background: var(--aufg-knopf-text); color: var(--aufg-frage-text); }
.pb--klein { padding: 8px 16px; background: var(--quest-rille); box-shadow: none; color: var(--farbe-text-hell); font-size: 17px; }
.pb--klein .pb__knopf { padding: 0; background: none; color: inherit; text-decoration: underline; }
@media (max-width: 760px) { .pb { padding: 12px 14px; font-size: 18px; } .pb--klein { font-size: 16px; } }
</style>
