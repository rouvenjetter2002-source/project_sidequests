<script setup lang="ts">
/* Der Spielername in einem Stil aus dem Shop. Mehrere gleiche Schriftzüge liegen genau übereinander:
   hinten Tiefe und Schein, dann das Material, zuoberst das Licht. Vorgelesen wird der Name nur einmal. */
import { computed } from 'vue'
import eis from '../../assets/design/namen/eis.webp'
import galaxie from '../../assets/design/namen/galaxie.webp'
import galaxieSterne from '../../assets/design/namen/galaxie-sterne.webp'
import lava from '../../assets/design/namen/lava.webp'
import lavaGlut from '../../assets/design/namen/lava-glut.webp'

const props = defineProps<{ text: string; stil: string; /** Für Listen mit vielen Namen: gleiche Farben, aber ohne Bewegung und Funken */ ruhig?: boolean }>()
const STILE = ['neon', 'eis', 'gold', 'lava', 'galaxie']
const besonders = computed(() => STILE.includes(props.stil))
/* Verteilung über den Namen: feste Werte, damit beim Neuzeichnen nichts springt */
const zufall = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
const funken = Array.from({ length: 16 }, (_, i) => ({
  left: `${(4 + (i / 15) * 92).toFixed(1)}%`, top: `${(25 + zufall(i, 1) * 50).toFixed(0)}%`,
  '--weg': `${(-0.55 - zufall(i, 2) * 0.55).toFixed(2)}em`, '--seite': `${((zufall(i, 3) - 0.5) * 0.4).toFixed(2)}em`, '--gross': `${(0.022 + zufall(i, 4) * 0.032).toFixed(3)}em`,
  animationDuration: `${(2.4 + zufall(i, 5) * 2.4).toFixed(2)}s`, animationDelay: `${(-zufall(i, 6) * 5).toFixed(2)}s`,
}))
const glanz = [{ left: '9%', top: '20%', animationDelay: '1.35s' }, { left: '55%', top: '26%', animationDelay: '2.05s' }, { left: '91%', top: '62%', animationDelay: '2.6s' }]
/* In der Rangliste: breite Schriften und lange Namen etwas kleiner, damit möglichst der ganze Name Platz hat */
const BREITE_SCHRIFT: Record<string, number> = { gold: 0.8, galaxie: 0.82 }
const listenGroesse = computed(() => `${((BREITE_SCHRIFT[props.stil] ?? 1) * Math.max(0.68, Math.min(1, 9 / props.text.length))).toFixed(2)}em`)
const GLANZ: Record<string, Record<string, string>[]> = {
  gold: glanz,
  eis: [{ left: '4%', top: '30%', animationDelay: '0.4s' }, { left: '37%', top: '72%', animationDelay: '1.9s' }, { left: '70%', top: '22%', animationDelay: '3.1s' }, { left: '96%', top: '58%', animationDelay: '4.2s' }],
  galaxie: [{ left: '6%', top: '66%', animationDelay: '0.2s' }, { left: '27%', top: '18%', animationDelay: '1.4s' }, { left: '52%', top: '74%', animationDelay: '2.7s' }, { left: '76%', top: '24%', animationDelay: '3.5s' }, { left: '97%', top: '50%', animationDelay: '4.4s' }],
}
const BILDER: Record<string, Record<string, string>> = {
  lava: { '--stoff': `url(${lava})`, '--stoff-licht': `url(${lavaGlut})` },
  eis: { '--stoff': `url(${eis})` },
  galaxie: { '--stoff': `url(${galaxie})`, '--stoff-licht': `url(${galaxieSterne})` },
}
</script>

<template>
  <template v-if="!besonders">{{ text }}</template>
  <span v-else class="ns" :class="[`ns--${stil}`, { 'ns--ruhig': ruhig }]" :style="[BILDER[stil], ruhig ? { fontSize: listenGroesse } : {}]">
    <span class="ns__tiefe" aria-hidden="true">{{ text }}</span>
    <span class="ns__text">{{ text }}</span>
    <template v-if="!ruhig">
      <span class="ns__licht" aria-hidden="true">{{ text }}</span>
      <template v-if="stil === 'lava'"><i v-for="(f, i) in funken" :key="i" class="ns__funke" :style="f" aria-hidden="true" /></template>
      <i v-for="(g, i) in GLANZ[stil]" :key="`g${i}`" class="ns__glanz" :style="g" aria-hidden="true" />
      <i v-if="stil === 'galaxie'" class="ns__schnuppe" aria-hidden="true" />
    </template>
  </span>
</template>

<style scoped>
.ns { position: relative; display: inline-block; isolation: isolate; font-synthesis: none; }
/* Jeder Stil hat seine eigene Schrift (src/styles/fonts.css) */
.ns--neon { font-family: var(--name-schrift-neon); }
.ns--eis { font-family: var(--name-schrift-eis); }
.ns--gold { font-family: var(--name-schrift-gold); }
.ns--lava { font-family: var(--name-schrift-lava); }
.ns--galaxie { font-family: var(--name-schrift-galaxie); }
/* Unten und seitlich Platz, damit g, p und y nicht abgeschnitten werden */
.ns__text, .ns__licht { display: block; padding: 0.06em 0.05em 0.2em; margin: -0.06em -0.05em -0.2em; -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; }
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
.ns--lava .ns__text { background-image: var(--name-lava-hitze), var(--stoff); background-size: 100% 100%, auto 1.75em; background-repeat: no-repeat, repeat-x; background-position: 0 0, 0 40%; }
.ns--lava .ns__licht { background-image: var(--stoff-licht); background-size: auto 1.75em; background-position: 0 40%; animation: ns-glut 3.4s ease-in-out infinite; }
@keyframes ns-glut { 0%, 100% { opacity: 0; } 50% { opacity: 0.95; } }
.ns__funke { position: absolute; width: var(--gross); height: var(--gross); border-radius: 50%; background: var(--name-lava-funke); box-shadow: 0 0 0.05em 0.015em var(--name-lava-schein); opacity: 0; animation: ns-funke 3s ease-out infinite; }
@keyframes ns-funke {
  0% { opacity: 0; transform: translate(0, 0) scale(1); }
  15% { opacity: 1; }
  55% { opacity: 0.9; transform: translate(calc(var(--seite) * -0.4), calc(var(--weg) * 0.6)) scale(0.85); }
  100% { opacity: 0; transform: translate(var(--seite), var(--weg)) scale(0.3); }
}

/* ---------- Neon: eine Leuchtröhre, die beim Öffnen sanft angeht und dann ruhig atmet (nie flackern) ---------- */
.ns--neon { animation: ns-an 1.6s ease-out both; }
.ns--neon .ns__tiefe { color: var(--name-neon-farbe); -webkit-text-stroke: 0.075em var(--name-neon-farbe); text-shadow: 0 0 0.1em var(--name-neon-farbe), 0 0 0.28em var(--name-neon-schein), 0 0 0.6em var(--name-neon-schein), 0 0.05em 0.08em var(--name-schatten); }
.ns--neon .ns__text { background-image: var(--name-neon-kern); }
.ns--neon .ns__licht { z-index: -2; color: var(--name-neon-schein); background: none; text-shadow: 0 0 0.45em var(--name-neon-farbe), 0 0 0.9em var(--name-neon-farbe); animation: ns-atmen 3.6s ease-in-out infinite; }
@keyframes ns-an { 0% { opacity: 0.25; filter: saturate(0.3) brightness(0.6); } 100% { opacity: 1; filter: none; } }
@keyframes ns-atmen { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.85; } }

/* ---------- Eis: gefrorene Flächen mit feinen Rissen, hellem Rand und kaltem Schein ---------- */
.ns--eis .ns__tiefe {
  color: var(--name-eis-kante); -webkit-text-stroke: 0.05em var(--name-eis-rand); paint-order: stroke fill;
  text-shadow: 0 0.02em 0 var(--name-eis-kante), 0 0.045em 0 var(--name-eis-kante), 0 0.07em 0 var(--name-eis-kante), 0 0.12em 0.1em var(--name-schatten), 0 0 0.36em var(--name-eis-schein);
}
.ns--eis .ns__text { background-image: var(--name-eis-licht), var(--stoff); background-size: 100% 100%, auto 1.9em; background-repeat: no-repeat, repeat-x; }
.ns--eis .ns__licht { background-image: var(--name-gold-streifen); background-size: 300% 100%; background-repeat: no-repeat; background-position: 130% 0; animation: ns-streifen 6.5s linear infinite; }

/* ---------- Galaxie: Nebel ziehen durch die Buchstaben, Sterne funkeln, ab und zu fliegt eine Sternschnuppe vorbei ---------- */
.ns--galaxie .ns__tiefe {
  color: var(--name-galaxie-kante); -webkit-text-stroke: 0.05em var(--name-galaxie-rand); paint-order: stroke fill;
  text-shadow: 0 0.025em 0 var(--name-galaxie-kante), 0 0.055em 0 var(--name-galaxie-kante), 0 0 0.18em var(--name-galaxie-schein), 0 0 0.5em var(--name-galaxie-schein), 0 0.1em 0.1em var(--name-schatten);
}
.ns--galaxie .ns__text, .ns--galaxie .ns__licht { background-size: 8em 1.6em; background-repeat: repeat; }
.ns--galaxie .ns__text { background-image: var(--stoff); animation: ns-ziehen 26s linear infinite; }
.ns--galaxie .ns__licht { background-image: var(--stoff-licht); animation: ns-ziehen 17s linear infinite, ns-glut 3s ease-in-out infinite; }
@keyframes ns-ziehen { to { background-position: -8em 0; } }
.ns__schnuppe { position: absolute; left: 0; top: 0; width: 1.1em; height: 0.035em; border-radius: 1em; background: var(--name-schnuppe); opacity: 0; animation: ns-schnuppe 7s ease-in infinite 1.2s; }
@keyframes ns-schnuppe {
  0% { opacity: 0; left: -8%; transform: rotate(10deg) scaleX(0.3); }
  3% { opacity: 1; }
  11% { opacity: 1; }
  15%, 100% { opacity: 0; left: 96%; transform: translateY(0.75em) rotate(10deg) scaleX(1); }
}

/* ---------- Ruhig: für die Rangliste ---------- */
.ns--ruhig { display: block; animation: none; }
.ns--ruhig .ns__text, .ns--ruhig .ns__tiefe { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; animation: none; }
.ns--ruhig .ns__tiefe { padding: 0.06em 0.05em 0.2em; margin: -0.06em -0.05em -0.2em; }
</style>
