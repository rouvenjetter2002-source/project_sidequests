<script setup lang="ts">
/* Die Flamme in fünf Grössen: 0 (aus), 1 klein, 2 gross, 3 blau, 4 violett. Die Breite bestimmt der Platz aussen herum.
   «ruhig»: ohne Bewegung und Funken, für die Rangliste und kleine Symbole. */
import { useId } from 'vue'
defineProps<{ stufe: number; ruhig?: boolean }>()
const id = useId()
const FUNKEN = [{ left: '22%', animationDelay: '0s' }, { left: '66%', animationDelay: '0.9s' }, { left: '44%', animationDelay: '1.7s' }, { left: '80%', animationDelay: '2.3s' }]
</script>

<template>
  <span class="fl" :class="[`fl--${stufe}`, { 'fl--ruhig': ruhig }]" aria-hidden="true">
    <svg viewBox="0 0 100 130">
      <defs>
        <linearGradient :id="`${id}a`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="a0" /><stop offset="1" class="a1" /></linearGradient>
        <linearGradient :id="`${id}b`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="b0" /><stop offset="1" class="b1" /></linearGradient>
      </defs>
      <path class="fl__aussen" :fill="`url(#${id}a)`" d="M50 4C58 26 88 44 90 82C92 110 72 126 50 126C28 126 8 110 10 82C11 64 22 52 28 36C34 44 38 50 40 56C46 42 48 24 50 4Z" />
      <path class="fl__mitte" :fill="`url(#${id}b)`" d="M52 42C58 58 76 68 76 92C76 112 64 123 50 123C36 123 24 112 24 92C24 80 31 72 36 62C39 68 42 72 44 77C49 67 52 55 52 42Z" />
      <path class="fl__kern" d="M50 78C54 87 63 93 63 105C63 115 58 121 50 121C42 121 37 115 37 105C37 95 46 89 50 78Z" />
    </svg>
    <template v-if="!ruhig && stufe >= 2"><i v-for="(f, i) in FUNKEN" :key="i" class="fl__funke" :style="f" /></template>
  </span>
</template>

<style scoped>
.fl { position: relative; display: block; width: 100%; aspect-ratio: 100 / 130; --a0: var(--flamme-1a); --a1: var(--flamme-1b); --b0: var(--flamme-1c); --b1: var(--flamme-1d); --kern: var(--flamme-1e); --schein: var(--flamme-1s); }
.fl--0 { --a0: var(--flamme-0a); --a1: var(--flamme-0b); --b0: var(--flamme-0c); --b1: var(--flamme-0b); --kern: var(--flamme-0a); --schein: transparent; }
.fl--3 { --a0: var(--flamme-3a); --a1: var(--flamme-3b); --b0: var(--flamme-3c); --b1: var(--flamme-3d); --kern: var(--flamme-3e); --schein: var(--flamme-3s); }
.fl--4 { --a0: var(--flamme-4a); --a1: var(--flamme-4b); --b0: var(--flamme-4c); --b1: var(--flamme-4d); --kern: var(--flamme-4e); --schein: var(--flamme-4s); }
svg { display: block; width: 100%; height: 100%; overflow: visible; }
.a0 { stop-color: var(--a0); } .a1 { stop-color: var(--a1); } .b0 { stop-color: var(--b0); } .b1 { stop-color: var(--b1); }
.fl__kern { fill: var(--kern); }
path { transform-box: fill-box; transform-origin: 50% 100%; }
.fl:not(.fl--ruhig) svg { filter: drop-shadow(0 0 0.5rem var(--schein)); }
.fl--1:not(.fl--ruhig) svg { transform: scale(0.72); transform-origin: 50% 100%; }
.fl--4:not(.fl--ruhig) svg { filter: drop-shadow(0 0 0.35rem var(--schein)) drop-shadow(0 0 1.1rem var(--schein)); }
.fl:not(.fl--ruhig):not(.fl--0) .fl__aussen { animation: fl-aussen 1.9s ease-in-out infinite; }
.fl:not(.fl--ruhig):not(.fl--0) .fl__mitte { animation: fl-mitte 1.3s ease-in-out infinite; }
.fl:not(.fl--ruhig):not(.fl--0) .fl__kern { animation: fl-mitte 0.9s ease-in-out infinite reverse; }
@keyframes fl-aussen { 0%, 100% { transform: scaleY(1) skewX(-1.5deg); } 35% { transform: scaleY(1.05) skewX(2deg); } 70% { transform: scaleY(0.97) skewX(-0.5deg); } }
@keyframes fl-mitte { 0%, 100% { transform: scaleY(1) skewX(2deg); } 50% { transform: scaleY(1.1) skewX(-3deg); } }
.fl__funke { position: absolute; bottom: 45%; width: 5%; aspect-ratio: 1; border-radius: 50%; background: var(--b0); box-shadow: 0 0 0.4rem var(--schein); opacity: 0; animation: fl-funke 2.8s ease-out infinite; }
@keyframes fl-funke { 0% { opacity: 0; transform: translateY(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(0.4rem, -3.6rem) scale(0.3); } }
</style>
