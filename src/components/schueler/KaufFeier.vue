<script setup lang="ts">
/* Grosse Feier, wenn man etwas gekauft hat: Blitz, Lichtstrahlen, Wellen, Konfetti, Funken und die umgedrehte Karte. */
import { onBeforeUnmount, onMounted } from 'vue'

/* Allgemeine Feier: Kauf, neuer Rang, neues Abzeichen. Die Karte in der Mitte kommt als Inhalt (Slot) herein. */
const props = defineProps<{
  seltenheit: 'gewoehnlich' | 'selten' | 'episch' | 'legendaer'
  /** Kleine Marke über der Karte, z. B. «Episch» oder «Neuer Rang» */
  pille: string
  name: string
  text: string
  knopf: string
  form: 'hoch' | 'breit' | 'quadrat' | 'rahmen'
}>()
const emit = defineEmits<{ zu: []; weiter: [] }>()

const FARBEN = ['var(--feier-1)', 'var(--feier-2)', 'var(--feier-weiss)', 'var(--aufg-richtig-2)', 'var(--seltenheit-legendaer)', 'var(--seltenheit-selten)']
const ANZAHL = { gewoehnlich: 42, selten: 58, episch: 78, legendaer: 112 }
/* Zufallswerte einmal beim Öffnen */
/* Auf dem Handy weniger und nur einmal: Sonst ruckelt es, und das Konfetti liegt über dem Text */
const handy = window.matchMedia('(max-width: 760px)').matches
const konfetti = Array.from({ length: handy ? 26 : ANZAHL[props.seltenheit] }, (_, i) => ({
  links: Math.random() * 100,
  dauer: 3.2 + Math.random() * 3.4,
  verzoegerung: 0.5 + Math.random() * 4,
  drehung: 200 + Math.random() * 520,
  breite: 6 + Math.random() * 8,
  hoehe: 10 + Math.random() * 12,
  farbe: FARBEN[i % FARBEN.length],
  schwung: (Math.random() - 0.5) * 140,
}))
const funken = Array.from({ length: handy ? 0 : 16 }, () => ({ x: 6 + Math.random() * 88, y: 8 + Math.random() * 84, groesse: 8 + Math.random() * 16, verzoegerung: 0.8 + Math.random() * 3, dauer: 1.6 + Math.random() * 1.8 }))

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="kf" :class="`kf--${seltenheit}`" role="dialog" aria-modal="true" aria-labelledby="kf-name">
    <div class="kf__blitz" aria-hidden="true" />
    <div class="kf__strahlen" aria-hidden="true" />
    <div class="kf__strahlen kf__strahlen--zwei" aria-hidden="true" />
    <div class="kf__glut" aria-hidden="true" />
    <div class="kf__ringe" aria-hidden="true"><span /><span /><span /></div>
    <div class="kf__konfetti" aria-hidden="true">
      <span
        v-for="(k, i) in konfetti"
        :key="i"
        :style="{ left: `${k.links}%`, width: `${k.breite}px`, height: `${k.hoehe}px`, background: k.farbe, animationDuration: `${k.dauer}s`, animationDelay: `${k.verzoegerung}s`, '--dreh': `${k.drehung}deg`, '--schwung': `${k.schwung}px` }"
      />
    </div>
    <div class="kf__funken" aria-hidden="true">
      <svg v-for="(f, i) in funken" :key="i" viewBox="0 0 24 24" :style="{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.groesse}px`, height: `${f.groesse}px`, animationDelay: `${f.verzoegerung}s`, animationDuration: `${f.dauer}s` }">
        <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
      </svg>
    </div>

    <button type="button" class="kf__zu" aria-label="Schliessen" @click="emit('zu')">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>

    <div class="kf__buehne">
      <span class="kf__pille">{{ pille }}</span>
      <div class="kf__karte" :class="`kf__karte--${form}`">
        <div class="kf__bild"><slot /></div>
        <span class="kf__glanz" aria-hidden="true" />
      </div>
      <h2 id="kf-name" class="kf__name">{{ name }}</h2>
      <p class="kf__text">{{ text }}</p>
      <button type="button" class="kf__knopf" @click="emit('weiter')">{{ knopf }}</button>
    </div>
  </div>
</template>

<style scoped>
.kf {
  --feier-1: var(--feier-gewoehnlich-1); --feier-2: var(--feier-gewoehnlich-2); --feier-dunkel: var(--feier-gewoehnlich-dunkel);
  position: fixed; inset: 0; z-index: 70; overflow: hidden; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(90% 70% at 50% 45%, color-mix(in srgb, var(--feier-2) 55%, var(--feier-dunkel)) 0%, var(--feier-dunkel) 70%);
  color: var(--farbe-text-hell);
}
.kf--selten { --feier-1: var(--feier-selten-1); --feier-2: var(--feier-selten-2); --feier-dunkel: var(--feier-selten-dunkel); }
.kf--episch { --feier-1: var(--feier-episch-1); --feier-2: var(--feier-episch-2); --feier-dunkel: var(--feier-episch-dunkel); }
.kf--legendaer { --feier-1: var(--feier-legendaer-1); --feier-2: var(--feier-legendaer-2); --feier-dunkel: var(--feier-legendaer-dunkel); }

/* Blitz beim Aufgehen */
.kf__blitz { position: absolute; inset: 0; background: var(--feier-weiss); opacity: 0; pointer-events: none; animation: kf-blitz 900ms ease-out both; }
/* Lichtstrahlen, die langsam kreisen */
.kf__strahlen, .kf__glut { position: absolute; left: 50%; top: 46%; pointer-events: none; }
.kf__strahlen {
  width: 220vmax; height: 220vmax; margin: -110vmax 0 0 -110vmax;
  background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--feier-1) 30%, transparent) 0deg 7deg, transparent 7deg 22deg);
  -webkit-mask-image: radial-gradient(circle, #000 0%, rgba(0, 0, 0, 0.55) 22%, transparent 52%);
  mask-image: radial-gradient(circle, #000 0%, rgba(0, 0, 0, 0.55) 22%, transparent 52%);
  animation: kf-strahlen-ein 1200ms cubic-bezier(0.2, 0.9, 0.2, 1) both, kf-kreisen 70s linear infinite;
}
.kf__strahlen--zwei {
  background: repeating-conic-gradient(from 11deg, color-mix(in srgb, var(--feier-1) 16%, transparent) 0deg 4deg, transparent 4deg 14deg);
  animation: kf-strahlen-ein 1500ms 150ms cubic-bezier(0.2, 0.9, 0.2, 1) both, kf-kreisen 110s linear infinite reverse;
}
.kf__glut {
  width: 70vmin; height: 70vmin; margin: -35vmin 0 0 -35vmin; border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--feier-1) 55%, transparent) 0%, transparent 68%);
  animation: kf-atmen 3.2s ease-in-out 1s infinite;
}
/* Druckwellen */
.kf__ringe span { position: absolute; left: 50%; top: 46%; width: 30vmin; height: 30vmin; margin: -15vmin 0 0 -15vmin; border-radius: 50%; border: 3px solid var(--feier-1); opacity: 0; animation: kf-welle 1800ms ease-out both; }
.kf__ringe span:nth-child(2) { animation-delay: 160ms; }
.kf__ringe span:nth-child(3) { animation-delay: 340ms; }

.kf__konfetti { position: absolute; inset: 0; pointer-events: none; }
.kf__konfetti span { position: absolute; top: -30px; border-radius: 2px; opacity: 0; animation-name: kf-fall; animation-timing-function: linear; animation-iteration-count: infinite; }
.kf__funken svg { position: absolute; fill: var(--feier-weiss); opacity: 0; filter: drop-shadow(0 0 6px var(--feier-1)); animation: kf-funkeln ease-in-out infinite; }

.kf__zu { position: absolute; top: 18px; right: 22px; z-index: 5; display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--farbe-text-hell); opacity: 0.85; cursor: pointer; }
.kf__zu:hover { opacity: 1; background: rgba(255, 255, 255, 0.1); }

.kf__buehne { position: relative; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 16px; text-align: center; max-height: 100%; }
.kf__pille { padding: 6px 22px; border-radius: 999px; border: 2px solid var(--feier-1); background: color-mix(in srgb, var(--feier-dunkel) 70%, transparent); color: var(--feier-1); font-size: 16px; font-weight: 800; letter-spacing: 0.3em; text-transform: uppercase; box-shadow: 0 0 22px color-mix(in srgb, var(--feier-1) 50%, transparent); animation: kf-hoch 700ms 1100ms cubic-bezier(0.2, 0.9, 0.2, 1) both; }

.kf__karte {
  position: relative; border-radius: 24px; border: 3px solid var(--feier-1); overflow: hidden; background: var(--feier-dunkel);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--feier-1) 50%, transparent), 0 0 46px color-mix(in srgb, var(--feier-1) 65%, transparent), 0 0 120px color-mix(in srgb, var(--feier-2) 70%, transparent), 0 40px 60px rgba(0, 0, 0, 0.55);
  animation: kf-karte 1500ms 250ms cubic-bezier(0.18, 0.9, 0.25, 1) both, kf-schweben 4.5s 1.8s ease-in-out infinite;
}
.kf__karte--hoch { height: min(54vh, 560px); aspect-ratio: 1440 / 1980; }
.kf__karte--rahmen { height: min(54vh, 560px); aspect-ratio: 1440 / 1980; border: 0; border-radius: 0; overflow: visible; background: none; box-shadow: none; }
/* Beim Rahmen ist die Karte selbst der Rahmen: keine zweite Umrandung darum herum */
.kf__karte--rahmen .kf__bild :deep(.bild) { overflow: visible; background: none; }
.kf__karte--rahmen .kf__bild :deep(.minikarte) { height: 100%; --rs: 1.9; }
.kf__karte--rahmen .kf__glanz { display: none; }
.kf__karte--breit { width: min(80vw, 640px); aspect-ratio: 16 / 7; }
.kf__karte--quadrat { width: min(40vh, 300px); aspect-ratio: 1; }
.kf__bild { position: absolute; inset: 0; }
.kf__bild :deep(.bild) { position: absolute; inset: 0; }
.kf__glanz { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, transparent 38%, rgba(255, 255, 255, 0.55) 50%, transparent 62%); transform: translateX(-130%); animation: kf-glanz 3.8s 1.6s ease-in-out infinite; }

.kf__name { margin: 4px 0 0; padding: 0.04em 0.1em 0.2em; font-size: clamp(44px, 9vh, 84px); font-weight: 800; line-height: 1.1; background: linear-gradient(180deg, var(--feier-weiss) 10%, var(--feier-1) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 4px 18px color-mix(in srgb, var(--feier-1) 60%, transparent)); animation: kf-name 900ms 1000ms cubic-bezier(0.2, 0.9, 0.2, 1) both; }
.kf__text { margin: 0; font-size: 20px; font-weight: 600; color: color-mix(in srgb, var(--feier-weiss) 82%, var(--feier-1)); animation: kf-hoch 700ms 1300ms cubic-bezier(0.2, 0.9, 0.2, 1) both; }
.kf__knopf { min-width: min(78vw, 480px); min-height: 60px; margin-top: 6px; padding: 0 28px; border: 3px solid var(--sammlung-knopf-kante); border-radius: 18px; background: var(--aufg-knopf-flaeche); color: var(--feier-gewoehnlich-dunkel); font: inherit; font-size: 24px; font-weight: 800; cursor: pointer; box-shadow: 0 8px 0 var(--sammlung-knopf-kante), 0 18px 34px rgba(0, 0, 0, 0.45); animation: kf-hoch 700ms 1600ms cubic-bezier(0.2, 0.9, 0.2, 1) both; transition: transform 120ms ease; }
.kf__knopf:hover { transform: translateY(-2px); }
.kf__knopf:active { transform: translateY(4px); box-shadow: 0 4px 0 var(--sammlung-knopf-kante), 0 10px 20px rgba(0, 0, 0, 0.4); }
.kf__knopf:focus-visible, .kf__zu:focus-visible { outline: 3px solid var(--feier-weiss); outline-offset: 4px; }

@keyframes kf-blitz { 0% { opacity: 0.95; } 100% { opacity: 0; } }
@keyframes kf-strahlen-ein { from { opacity: 0; transform: scale(0.15); } to { opacity: 1; transform: scale(1); } }
@keyframes kf-kreisen { to { rotate: 360deg; } }
@keyframes kf-atmen { 0%, 100% { opacity: 0.6; transform: scale(0.94); } 50% { opacity: 1; transform: scale(1.06); } }
@keyframes kf-welle { 0% { opacity: 0.9; transform: scale(0.2); } 100% { opacity: 0; transform: scale(5.5); } }
@keyframes kf-fall { 0% { opacity: 0; transform: translate(0, -30px) rotate(0); } 8% { opacity: 1; } 100% { opacity: 1; transform: translate(var(--schwung), 112vh) rotate(var(--dreh)); } }
@keyframes kf-funkeln { 0%, 100% { opacity: 0; transform: scale(0.2) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(90deg); } }
@keyframes kf-karte { 0% { opacity: 0; transform: perspective(1200px) translateY(80px) scale(0.25) rotateY(540deg); filter: brightness(2.4) blur(6px); } 55% { opacity: 1; filter: brightness(1.5) blur(0); } 78% { transform: perspective(1200px) translateY(-8px) scale(1.1) rotateY(-10deg); } 100% { opacity: 1; transform: perspective(1200px) translateY(0) scale(1) rotateY(0); filter: none; } }
@keyframes kf-schweben { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
@keyframes kf-glanz { 0%, 55% { transform: translateX(-130%); } 100% { transform: translateX(130%); } }
@keyframes kf-name { from { opacity: 0; transform: translateY(24px) scale(0.8); letter-spacing: 0.3em; filter: blur(10px); } to { opacity: 1; transform: none; letter-spacing: 0; filter: drop-shadow(0 4px 18px color-mix(in srgb, var(--feier-1) 60%, transparent)); } }
@keyframes kf-hoch { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }

/* Handy: ruhig und schnell. Ein Lichtkranz statt grosser Flächen, die Karte wächst nur, nichts wird unscharf gerechnet. */
@media (max-width: 760px) {
  .kf { align-items: stretch; background: radial-gradient(120% 60% at 50% 38%, color-mix(in srgb, var(--feier-2) 55%, var(--feier-dunkel)) 0%, var(--feier-dunkel) 75%); }
  .kf__blitz, .kf__ringe, .kf__funken, .kf__strahlen--zwei, .kf__glanz { display: none; }
  .kf__strahlen { top: 38%; width: 130vmax; height: 130vmax; margin: -65vmax 0 0 -65vmax; animation: kf-ein 500ms ease-out both; }
  .kf__glut { top: 38%; animation: none; }
  .kf__konfetti span { animation-iteration-count: 1; animation-fill-mode: both; }
  .kf__zu { top: calc(10px + env(safe-area-inset-top)); right: 10px; }
  .kf__buehne { box-sizing: border-box; width: 100%; justify-content: center; gap: 12px; padding: calc(64px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom)); }
  .kf__pille { padding: 4px 16px; font-size: 14px; letter-spacing: 0.12em; box-shadow: none; animation: kf-ein 300ms 200ms ease-out both; }
  .kf__karte { flex: 0 1 auto; min-height: 0; border-radius: 18px; box-shadow: 0 0 32px color-mix(in srgb, var(--feier-1) 45%, transparent), 0 18px 36px rgba(0, 0, 0, 0.45); animation: kf-auf 450ms cubic-bezier(0.2, 1.2, 0.4, 1) both; }
  .kf__karte--hoch, .kf__karte--rahmen { height: min(42dvh, 380px); }
  .kf__karte--rahmen { margin-block: 14px; }
  .kf__karte--rahmen .kf__bild :deep(.minikarte) { --rs: 1.2; }
  .kf__karte--breit { width: 100%; }
  .kf__karte--quadrat { width: min(64vw, 34dvh); }
  .kf__name { margin: 0; font-size: 34px; background: none; color: var(--feier-weiss); filter: none; overflow-wrap: anywhere; animation: kf-ein 300ms 250ms ease-out both; }
  .kf__text { font-size: 17px; text-wrap: balance; animation: kf-ein 300ms 300ms ease-out both; }
  .kf__knopf { flex: none; width: 100%; min-width: 0; min-height: 56px; margin-top: 12px; font-size: 20px; animation: kf-ein 300ms 350ms ease-out both; }
}
@keyframes kf-ein { from { opacity: 0; } to { opacity: 1; } }
@keyframes kf-auf { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: none; } }

@media (max-height: 640px) and (min-width: 761px) {
  .kf__karte--hoch, .kf__karte--rahmen { height: 40vh; }
  .kf__name { font-size: 40px; }
}
</style>
