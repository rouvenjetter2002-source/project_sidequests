<script setup lang="ts">
import { computed } from 'vue'

/* Der Countdown «3, 2, 1» vor einer Quiz-Frage: Zahl im Ring, der Ring läuft pro Sekunde einmal leer. */
const props = defineProps<{ sekunden: number; kopf: string; fuss?: string; klein?: boolean; nr?: number; anzahl?: number; thema?: string }>()
/* Punkte für den Weg durchs Quiz: erledigt, jetzt, kommt noch (bei vielen Fragen nur als Balken gezeigt) */
const punkte = computed(() => (props.anzahl && props.nr !== undefined && props.anzahl <= 20 ? Array.from({ length: props.anzahl }, (_, i) => i) : []))

const zahl = computed(() => Math.max(1, Math.ceil(props.sekunden)))
/* Anteil der laufenden Sekunde, der noch übrig ist (1 = gerade begonnen, 0 = gleich die nächste Zahl) */
const anteil = computed(() => Math.min(1, Math.max(0, props.sekunden - (zahl.value - 1))))
const UMFANG = 2 * Math.PI * 88
</script>

<template>
  <div class="vl" :class="{ 'vl--klein': klein }" role="timer" aria-live="assertive">
    <p v-if="thema && !klein" class="vl__thema">{{ thema }}</p>
    <p class="vl__kopf">{{ kopf }}</p>
    <ol v-if="punkte.length" class="vl__weg" aria-hidden="true">
      <li v-for="i in punkte" :key="i" :class="{ 'vl__punkt--fertig': i < (nr ?? 0), 'vl__punkt--jetzt': i === nr }" />
    </ol>
    <div class="vl__ring">
      <span :key="`w${zahl}`" class="vl__welle" aria-hidden="true" />
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id="vl-verlauf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="var(--vl-1)" />
            <stop offset="1" stop-color="var(--vl-2)" />
          </linearGradient>
        </defs>
        <circle class="vl__bahn" cx="100" cy="100" r="88" />
        <circle class="vl__fuell" cx="100" cy="100" r="88" :stroke-dasharray="UMFANG" :stroke-dashoffset="UMFANG * (1 - anteil)" transform="rotate(-90 100 100)" />
      </svg>
      <span :key="zahl" class="vl__zahl">{{ zahl }}</span>
    </div>
    <p v-if="fuss" class="vl__fuss">{{ fuss }}</p>
  </div>
</template>

<style scoped>
.vl {
  --vl-1: #7ff0d6;
  --vl-2: #4fa8ff;
  --g: min(24rem, 52vh);
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.6rem;
  min-height: calc(var(--g) + 12rem);
  padding: 2rem;
  border-radius: var(--radius-gross, 20px);
  background: radial-gradient(60% 70% at 50% 45%, rgba(79, 168, 255, 0.22), rgba(8, 14, 28, 0) 70%), linear-gradient(180deg, #0c1730, #060b16);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  text-align: center;
  overflow: hidden;
}
.vl--klein { --g: 11rem; min-height: 0; gap: 1rem; padding: 1.4rem 1rem; }
.vl__thema { margin: 0; font-size: 1.5rem; font-weight: 600; color: #8ea2bd; }
.vl__weg { display: flex; gap: 0.7rem; margin: 0.8rem 0 1.6rem; padding: 0; list-style: none; }
.vl__weg li { width: 1rem; height: 1rem; border-radius: 50%; background: rgba(255, 255, 255, 0.18); transition: all 0.4s; }
.vl__weg .vl__punkt--fertig { background: var(--vl-1); }
.vl__weg .vl__punkt--jetzt { width: 2.6rem; border-radius: 0.5rem; background: linear-gradient(90deg, var(--vl-1), var(--vl-2)); box-shadow: 0 0 1rem var(--vl-2); }
.vl__kopf { margin: 0; font-size: 2.2rem; font-weight: 700; letter-spacing: 0.02em; color: #b8c7e0; }
.vl--klein .vl__kopf { font-size: 1.2rem; }
.vl__fuss { margin: 1.2rem 0 0; font-size: 1.6rem; font-weight: 600; color: #8ea2bd; }
.vl--klein .vl__fuss { font-size: 1rem; }
.vl__ring { position: relative; display: grid; place-items: center; width: var(--g); height: var(--g); }
.vl__ring svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 0 1.2rem rgba(127, 240, 214, 0.55)); }
.vl__bahn { fill: rgba(8, 14, 28, 0.6); stroke: rgba(255, 255, 255, 0.1); stroke-width: 10; }
.vl__fuell { fill: none; stroke: url(#vl-verlauf); stroke-width: 10; stroke-linecap: round;  }
.vl__zahl {
  position: relative;
  font-size: calc(var(--g) * 0.62);
  line-height: 1;
  font-weight: 800;
  background: linear-gradient(180deg, #ffffff 10%, var(--vl-1) 60%, var(--vl-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0.3rem 0.6rem rgba(0, 0, 0, 0.6));
  animation: vl-pop 0.5s cubic-bezier(0.2, 1.5, 0.4, 1);
}
.vl__welle { position: absolute; inset: 6%; border-radius: 50%; border: 3px solid var(--vl-1); opacity: 0; animation: vl-welle 1s ease-out; }
@keyframes vl-pop { from { transform: scale(1.7); opacity: 0; } 60% { opacity: 1; } to { transform: scale(1); opacity: 1; } }
@keyframes vl-welle { from { transform: scale(0.9); opacity: 0.7; } to { transform: scale(1.5); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .vl__zahl, .vl__welle { animation: none; } }
</style>
