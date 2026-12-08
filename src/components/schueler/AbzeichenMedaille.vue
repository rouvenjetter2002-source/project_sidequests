<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Abzeichen } from '../../api'
import { ABZEICHEN, ABZEICHEN_STANDARD, FORMEN, SYMBOLE } from './abzeichenKatalog'

const props = defineProps<{ abzeichen: Abzeichen; klein?: boolean }>()

const id = useId()
const look = computed(() => ABZEICHEN[props.abzeichen.id] ?? ABZEICHEN_STANDARD)
const f = computed(() => look.value.farben)
const formen = computed(() => FORMEN[look.value.form])
const symbol = computed(() => SYMBOLE[look.value.symbol])
</script>

<template>
  <div class="medaille" :class="{ 'medaille--klein': klein }">
    <svg :width="klein ? 40 : 78" :height="klein ? 40 : 78" viewBox="0 0 64 64" aria-hidden="true" class="bild">
      <defs>
        <linearGradient :id="`${id}f`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" :stop-color="f[0]" />
          <stop offset=".55" :stop-color="f[1]" stop-opacity=".95" />
          <stop offset="1" :stop-color="f[2]" />
        </linearGradient>
        <linearGradient :id="`${id}r`" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" :stop-color="f[3]" />
          <stop offset="1" :stop-color="f[4]" />
        </linearGradient>
        <linearGradient :id="`${id}b`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" :stop-color="f[5]" />
          <stop offset="1" :stop-color="f[6]" />
        </linearGradient>
        <linearGradient :id="`${id}i`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="f[7]" />
          <stop offset="1" :stop-color="f[8]" />
        </linearGradient>
      </defs>
      <template v-if="look.form === 'kreis'">
        <circle cx="32" cy="32" r="30" :fill="`url(#${id}f)`" :stroke="f[1]" stroke-width=".8" />
        <circle cx="32" cy="32" r="24.5" :fill="`url(#${id}r)`" />
        <circle cx="32" cy="32" r="22" :fill="`url(#${id}b)`" :stroke="f[6]" stroke-width=".6" />
      </template>
      <template v-else>
        <path :d="formen[0]" :fill="`url(#${id}f)`" :stroke="f[1]" stroke-width=".8" stroke-linejoin="round" />
        <path :d="formen[1]" :fill="`url(#${id}r)`" stroke-linejoin="round" />
        <path :d="formen[2]" :fill="`url(#${id}b)`" :stroke="f[6]" stroke-width=".6" stroke-linejoin="round" />
      </template>
      <g :transform="symbol.transform">
        <g opacity=".35" transform="translate(.5 1.1)">
          <path v-for="(d, i) in symbol.pfade" :key="i" :d="d" fill="#000" :fill-rule="symbol.evenodd && i === 1 ? 'evenodd' : undefined" :fill-opacity="symbol.haken ? 0 : 1" :stroke="'#000'" :stroke-width="symbol.haken ? 3.2 : 1.1" stroke-linecap="round" stroke-linejoin="round" />
        </g>
        <g stroke-linejoin="round" stroke-linecap="round">
          <path v-for="(d, i) in symbol.pfade" :key="i" :d="d" :fill="symbol.haken ? 'none' : `url(#${id}i)`" :fill-rule="symbol.evenodd && i === 1 ? 'evenodd' : undefined" :stroke="`url(#${id}i)`" :stroke-width="symbol.haken ? 3.2 : 1.1" />
        </g>
      </g>
    </svg>
    <span v-if="!klein" class="name">{{ abzeichen.name }}</span>
  </div>
</template>

<style scoped>
.medaille { display: flex; flex-direction: column; align-items: center; gap: 7px; min-width: 100px; }
.medaille--klein { min-width: 0; }
.medaille--klein .bild { width: var(--abz-klein, 40px); height: var(--abz-klein, 40px); }
.bild { display: block; overflow: visible; filter: var(--abzeichen-schatten); }
.name { font-size: var(--text-abzeichen); font-weight: 600; color: var(--abzeichen-name); white-space: nowrap; }
</style>
