<script setup lang="ts">
import { symbole, type SymbolName } from '../../icons/symbole'

withDefaults(
  defineProps<{
    name: SymbolName
    size?: number
    label?: string
  }>(),
  { size: 22, label: undefined },
)
</script>

<template>
  <svg
    class="symbol"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="currentColor"
    stroke="none"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <component :is="teil.tag" v-for="(teil, i) in symbole[name]" :key="i" v-bind="teil.attrs" />
  </svg>
</template>

<style scoped>
.symbol {
  flex-shrink: 0;
  display: inline-block;
}
</style>
