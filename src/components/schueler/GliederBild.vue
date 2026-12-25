<script setup lang="ts">
/* Erklärung «Satzglieder»: Der Satz liegt in Teilen da. Nach der Antwort gleiten die Teile an ihren neuen Platz, das Verb leuchtet, gefundene Satzglieder bekommen einen Rahmen. */
import { computed } from 'vue'
import { WORTFARBEN } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'
import Bauplan from './Bauplan.vue'

const p = defineProps<{ bild: Extract<ErkBild, { art: 'glieder' }>; fertig: boolean }>()
const stand = computed(() => (p.fertig ? p.bild.nach : p.bild.vor))
const reihe = computed(() => {
  const s = stand.value, sicht = s.folge.slice(0, s.bis ?? s.folge.length)
  const erst = s.folge.indexOf(p.bild.verb[0]), letzt = s.folge.indexOf(p.bild.verb.at(-1)!)
  return sicht.map((nr, i) => {
    const t = p.bild.teile[nr], ende = i === s.folge.length - (s.antwort ? 2 : 1) ? (s.frage ? '?' : p.bild.plan && s.folge.length < p.bild.teile.length ? '' : p.bild.schluss) : '', name = s.namen?.[nr], zahl = s.zahlen?.indexOf(nr) ?? -1
    return { nr, t: i || s.fragewort || (p.bild.plan && nr) ? t : `${t[0].toUpperCase()}${t.slice(1)}`, ende, verb: (!!s.verb && p.bild.verb.includes(nr)) || (!!s.nurErst && nr === p.bild.verb[0]), name, klammer: !!s.klammer && i >= erst && i <= letzt, i: i - erst, rahmen: !!s.rahmen?.includes(nr), zahl: name ? s.schilder?.[nr] ?? WORTFARBEN[name] : zahl < 0 ? '' : String(zahl + 1) }
  })
})
</script>

<template>
  <div class="gb__alles">
    <Bauplan v-if="bild.plan" :plan="bild.plan" />
    <TransitionGroup tag="p" name="gb" class="gb" :class="{ 'gb--namen': bild.platz }">
      <b v-if="stand.fragewort" key="fragewort" class="gb__teil gb__frage">{{ stand.fragewort }}</b>
      <span v-for="x in reihe" :key="x.nr" class="gb__teil" :class="{ 'gb__teil--verb': x.verb, 'gb__teil--rahmen': x.rahmen, [`gb__teil--name gb__teil--art${x.name}`]: x.name, 'gb__teil--klammer': x.klammer }" :style="{ '--nr': x.i }"><span>{{ x.t }}{{ x.ende }}</span><i v-if="bild.platz" class="gb__platz" aria-hidden="true">{{ bild.platz[x.nr] }}</i><small>{{ x.zahl }}</small></span>
      <span v-if="stand.bis" key="rest" class="gb__teil">…</span>
    </TransitionGroup>
  </div>
</template>

<style scoped>
/* Der Rahmen hat immer Platz, darum springt nichts, wenn er erscheint. Zwischen den Teilen ist der Abstand gleich wie zwischen den Wörtern, sonst verrät er die Satzglieder */
.gb { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 1.5em 0; word-spacing: 3px; align-self: center; width: 100%; min-height: 128px; margin: 0; color: var(--aufg-frage-text); font-size: clamp(15px, 4.2vw, 20px); line-height: 1.35; text-align: center; }
.gb__alles { display: flex; flex-direction: column; justify-content: center; gap: var(--abstand-2); width: 100%; }
/* Unter jedem Teil steht ein Name, auch in der letzten Zeile */
.gb--namen { column-gap: 6px; padding-bottom: 1.2em; }
.gb__teil { position: relative; padding: 3px 2px; border: 2px solid transparent; border-radius: var(--radius-klein); transition: color 0.4s ease, background 0.4s ease, border-color 0.4s ease; }
.gb__teil small { position: absolute; top: calc(100% + 2px); left: 0; right: 0; color: var(--aufg-gold-text); font-size: var(--text-klein); font-weight: var(--gewicht-fett); line-height: 1.3; }
.gb__teil--rahmen { border-color: var(--aufg-gold-1); }
.gb__teil--verb { color: var(--aufg-knopf-text); background: var(--wort-verb); font-weight: var(--gewicht-fett); }
.gb__frage { color: var(--aufg-gold-text); }
.gb__platz { display: block; height: 0; padding-inline: 3px; overflow: hidden; font-size: var(--text-klein); font-style: normal; font-weight: var(--gewicht-fett); white-space: nowrap; visibility: hidden; }
.gb__teil--art20 { --farbe-art: var(--glied-praedikat); }
.gb__teil--art21 { --farbe-art: var(--glied-subjekt); }
.gb__teil--art22 { --farbe-art: var(--glied-akkusativobjekt); }
.gb__teil--art23 { --farbe-art: var(--glied-dativobjekt); }
.gb__teil--art24 { --farbe-art: var(--glied-adverbiale); }
.gb__teil--art25 { --farbe-art: var(--glied-praepositionalobjekt); }
.gb__teil--name { color: var(--aufg-knopf-text); background: var(--farbe-art); font-weight: var(--gewicht-fett); }
.gb__teil--name small { left: 50%; right: auto; transform: translateX(-50%); color: var(--farbe-art); white-space: nowrap; }
/* Die Linie wächst vom ersten zum zweiten Verbteil, Stück für Stück */
.gb__teil::after { content: ''; position: absolute; left: -2px; right: -2px; bottom: -8px; border-bottom: 4px solid var(--wort-verb); transform: scaleX(0); transform-origin: left; }
.gb__teil--klammer::after { transform: none; transition: transform 0.18s linear calc(var(--nr) * 0.18s + 0.2s); }
.gb-move { transition: transform 0.8s ease-in-out, color 0.4s ease, background 0.4s ease, border-color 0.4s ease; }
.gb-enter-active { transition: opacity 0.4s ease 0.4s; }
.gb-leave-active { position: absolute; transition: opacity 0.2s ease; }
.gb-enter-from, .gb-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .gb__teil, .gb__teil::after, .gb-move { transition: none; } }
</style>
