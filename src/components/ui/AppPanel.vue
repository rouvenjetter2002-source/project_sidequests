<script setup lang="ts">
withDefaults(
  defineProps<{
    titel?: string
    /** Weniger Innenabstand, z. B. für Tabellen */
    eng?: boolean
  }>(),
  { titel: undefined },
)
</script>

<template>
  <section class="panel" :class="{ 'panel--eng': eng }">
    <header v-if="titel || $slots.aktionen" class="panel__kopf">
      <h2 v-if="titel" class="panel__titel">{{ titel }}</h2>
      <div v-if="$slots.aktionen" class="panel__aktionen"><slot name="aktionen" /></div>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.panel {
  padding: var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.panel--eng {
  padding: var(--abstand-3);
}

.panel__kopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-4);
}

.panel__titel {
  margin: 0;
  font-size: var(--text-gross);
}

.panel__aktionen {
  display: flex;
  gap: var(--abstand-2);
  margin-left: auto;
}
</style>
