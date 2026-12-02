<script setup lang="ts">
import { computed } from 'vue'
import { RAENGE, type Rang } from '../../api'

const props = defineProps<{ rang: Rang }>()

const nummer = computed(() => RAENGE.indexOf(props.rang) + 1)
</script>

<template>
  <span class="rang">
    <span class="rang__punkt" :style="{ background: `var(--rang-${nummer})` }" aria-hidden="true" />
    {{ rang }}
  </span>
</template>

<style scoped>
.rang {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  font-weight: var(--gewicht-mittel);
}

.rang__punkt {
  width: 14px;
  height: 14px;
  border-radius: 3px;
}
</style>
