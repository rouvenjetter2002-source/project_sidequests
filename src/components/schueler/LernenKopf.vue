<script setup lang="ts">
/* Farbiger Kopf der Lernen-Seiten, im Stil der Fach-Seite: grosser Titel auf dem Farbverlauf des Fachs. Rechts Platz für Knöpfe. */
defineProps<{ klein: string; titel: string }>()
</script>

<template>
  <header class="lk">
    <div class="lk__text">
      <div class="lk__klein">{{ klein }}</div>
      <h1>{{ titel }}</h1>
    </div>
    <div class="lk__rechts"><slot /></div>
  </header>
</template>

<style scoped>
.lk {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  min-height: 140px;
  padding: 20px 40px;
  box-sizing: border-box;
  border-radius: var(--stein-radius);
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%);
  box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000);
}
.lk__klein { font-size: 16px; font-weight: 700; color: var(--farbe-text-hell); }
h1 { margin: 4px 0 0; font-size: 52px; font-weight: 700; line-height: 1.05; color: var(--farbe-text-hell); text-shadow: var(--stein-text-schatten); }
.lk__rechts { display: flex; gap: 10px; flex-wrap: wrap; }
@media (max-width: 760px) { .lk { padding: 16px 18px; } h1 { font-size: 36px; } }
</style>
