<script setup lang="ts">
withDefaults(
  defineProps<{
    text: string
    variante?: 'hilfe' | 'eigener-kurs' | 'neutral'
  }>(),
  { variante: 'neutral' },
)
</script>

<template>
  <span class="badge" :class="`badge--${variante}`">{{ text }}</span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px var(--abstand-2);
  border-radius: var(--radius-rund);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: 1.4;
  white-space: nowrap;
}

.badge--hilfe {
  background: var(--farbe-fehler);
  color: var(--farbe-auf-signal);
}

.badge--eigener-kurs {
  background: var(--farbe-warn);
  color: var(--farbe-auf-signal);
}

.badge--neutral {
  background: var(--farbe-linie);
  color: var(--farbe-text-leise);
}
</style>
