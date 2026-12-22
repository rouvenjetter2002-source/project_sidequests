<script setup lang="ts">
/* Der Spielername in einem Stil aus dem Shop. Mehrere gleiche Schriftzüge liegen genau übereinander:
   hinten Tiefe und Schein, dann das Material, zuoberst das Licht. Vorgelesen wird der Name nur einmal. */
import { computed } from 'vue'
import lava from '../../assets/design/namen/lava.webp'
import lavaGlut from '../../assets/design/namen/lava-glut.webp'

const props = defineProps<{ text: string; stil: string }>()
const STILE = ['gold', 'lava']
const besonders = computed(() => STILE.includes(props.stil))
/* Verteilung über den Namen: feste Werte, damit beim Neuzeichnen nichts springt */
const zufall = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
const funken = Array.from({ length: 16 }, (_, i) => ({
  left: `${(4 + (i / 15) * 92).toFixed(1)}%`, top: `${(25 + zufall(i, 1) * 50).toFixed(0)}%`,
  '--weg': `${(-0.55 - zufall(i, 2) * 0.55).toFixed(2)}em`, '--seite': `${((zufall(i, 3) - 0.5) * 0.4).toFixed(2)}em`, '--gross': `${(0.022 + zufall(i, 4) * 0.032).toFixed(3)}em`,
  animationDuration: `${(2.4 + zufall(i, 5) * 2.4).toFixed(2)}s`, animationDelay: `${(-zufall(i, 6) * 5).toFixed(2)}s`,
}))
const glanz = [{ left: '9%', top: '20%', animationDelay: '1.35s' }, { left: '55%', top: '26%', animationDelay: '2.05s' }, { left: '91%', top: '62%', animationDelay: '2.6s' }]
const bilder = computed(() => (props.stil === 'lava' ? { '--lava': `url(${lava})`, '--lava-glut': `url(${lavaGlut})` } : undefined))
</script>

<template>
  <template v-if="!besonders">{{ text }}</template>
  <span v-else class="ns" :class="`ns--${stil}`" :style="bilder">
    <span class="ns__tiefe" aria-hidden="true">{{ text }}</span>
    <span class="ns__text">{{ text }}</span>
    <span class="ns__licht" aria-hidden="true">{{ text }}</span>
    <template v-if="stil === 'lava'"><i v-for="(f, i) in funken" :key="i" class="ns__funke" :style="f" aria-hidden="true" /></template>
    <template v-if="stil === 'gold'"><i v-for="(g, i) in glanz" :key="i" class="ns__glanz" :style="g" aria-hidden="true" /></template>
  </span>
</template>

<style scoped>
.ns { position: relative; display: inline-block; isolation: isolate; font-weight: 800; }
/* Unten und seitlich Platz, damit g, p und y nicht abgeschnitten werden */
.ns__text, .ns__licht { display: block; padding: 0.06em 0.05em 0.2em; margin: -0.06em -0.05em -0.2em; -webkit-background-clip: text; background-clip: text; color: transparent; }
.ns__tiefe, .ns__licht { position: absolute; left: 0; right: 0; top: 0; }
.ns__tiefe { z-index: -1; }

/* ---------- Gold: poliert, mit dicker Kante; alle paar Sekunden wandert ein Lichtstreifen durch ---------- */
.ns--gold .ns__tiefe {
  color: var(--name-gold-kante); -webkit-text-stroke: 0.028em var(--name-gold-rand);
  text-shadow: 0 0.014em 0 var(--name-gold-kante), 0 0.028em 0 var(--name-gold-kante), 0 0.042em 0 var(--name-gold-kante), 0 0.056em 0 var(--name-gold-kante), 0 0.07em 0 var(--name-gold-kante), 0 0.12em 0.12em var(--name-schatten), 0 0 0.32em var(--name-gold-schein);
}
.ns--gold .ns__text { background-image: var(--name-gold-metall); }
.ns--gold .ns__licht { background-image: var(--name-gold-streifen); background-size: 300% 100%; background-repeat: no-repeat; background-position: 130% 0; animation: ns-streifen 5s linear infinite; }
@keyframes ns-streifen { 0%, 22% { background-position: 130% 0; } 58%, 100% { background-position: -30% 0; } }
.ns__glanz { position: absolute; width: 0.34em; height: 0.34em; margin: -0.17em; background: var(--name-glanz); clip-path: polygon(50% 0, 54% 46%, 100% 50%, 54% 54%, 50% 100%, 46% 54%, 0 50%, 46% 46%); opacity: 0; animation: ns-glanz 5s ease-in-out infinite; }
@keyframes ns-glanz { 0%, 16% { opacity: 0; transform: scale(0.2) rotate(0deg); } 8% { opacity: 1; transform: scale(1) rotate(45deg); } 100% { opacity: 0; transform: scale(0.2); } }

/* ---------- Lava: rote Glut mit hellen Rissen und dunklem Rand; die Risse glimmen auf, Funken steigen hoch ---------- */
.ns--lava .ns__tiefe {
  color: var(--name-lava-rand); -webkit-text-stroke: 0.075em var(--name-lava-rand); paint-order: stroke fill;
  text-shadow: 0 0.05em 0 var(--name-lava-rand), 0 0 0.16em var(--name-lava-schein), 0 0 0.4em var(--name-lava-schein);
}
.ns--lava .ns__text { background-image: var(--name-lava-hitze), var(--lava); background-size: 100% 100%, auto 1.75em; background-repeat: no-repeat, repeat-x; background-position: 0 0, 0 40%; }
.ns--lava .ns__licht { background-image: var(--lava-glut); background-size: auto 1.75em; background-position: 0 40%; animation: ns-glut 3.4s ease-in-out infinite; }
@keyframes ns-glut { 0%, 100% { opacity: 0; } 50% { opacity: 0.95; } }
.ns__funke { position: absolute; width: var(--gross); height: var(--gross); border-radius: 50%; background: var(--name-lava-funke); box-shadow: 0 0 0.05em 0.015em var(--name-lava-schein); opacity: 0; animation: ns-funke 3s ease-out infinite; }
@keyframes ns-funke {
  0% { opacity: 0; transform: translate(0, 0) scale(1); }
  15% { opacity: 1; }
  55% { opacity: 0.9; transform: translate(calc(var(--seite) * -0.4), calc(var(--weg) * 0.6)) scale(0.85); }
  100% { opacity: 0; transform: translate(var(--seite), var(--weg)) scale(0.3); }
}
</style>
