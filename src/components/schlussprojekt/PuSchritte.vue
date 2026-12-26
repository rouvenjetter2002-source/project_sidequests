<script setup lang="ts">
/* Nummerierte Liste. Der Slot steht unter dem Text eines Punktes. */
import type { Punkt } from '../../api'
defineProps<{ punkte: Punkt[] }>()
</script>

<template>
  <ol>
    <li v-for="(p, i) in punkte" :key="p.titel" class="pu-schritt">
      <span class="pu-schritt__nr" aria-hidden="true">{{ i + 1 }}</span>
      <div class="pu-schritt__text">
        <h3>{{ p.titel }}</h3>
        <p v-if="p.text" class="pu-lauftext">{{ p.text }}</p>
        <slot :nr="i" />
      </div>
    </li>
  </ol>
</template>
