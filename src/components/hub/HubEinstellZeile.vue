<script setup lang="ts">
/* Eine Zeile in den Einstellungen: links Name und kurzer Satz, rechts die Wahl */
defineProps<{ titel: string; text: string }>()
</script>

<template>
  <div class="zeile">
    <div class="zeile__text"><b>{{ titel }}</b><p>{{ text }}</p></div>
    <slot />
  </div>
</template>

<style scoped>
.zeile { display: flex; align-items: center; gap: var(--abstand-3) var(--abstand-5); padding: var(--abstand-3) var(--abstand-5); border-top: var(--linie-duenn) solid var(--farbe-linie); }
.zeile:first-child { border-top: 0; }
.zeile__text { flex: 1; min-width: 0; }
p { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-klein); overflow-wrap: anywhere; }
@media (max-width: 700px) {
  .zeile { padding-inline: var(--abstand-4); }
  /* Eine Wahl mit mehreren Möglichkeiten steht unter dem Text, Schalter und Knöpfe bleiben rechts daneben */
  .zeile:has([role='group']) { flex-wrap: wrap; }
  .zeile:has([role='group']) .zeile__text { flex-basis: 100%; }
}
</style>
