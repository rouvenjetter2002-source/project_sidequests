<script setup lang="ts">
/* Erklärung «Satzglieder»: Der Satz liegt in Teilen da. Nach der Antwort gleiten die Teile an ihren neuen Platz, das Verb leuchtet, gefundene Satzglieder bekommen einen Rahmen. */
import { computed } from 'vue'
import { WORTFARBEN } from '../../api'
import type { ErkBild } from '../../api/erklaerungKarte'
import Bauplan from './Bauplan.vue'

const p = defineProps<{ bild: Extract<ErkBild, { art: 'glieder' }>; fertig: boolean }>()
const stand = computed(() => (p.fertig ? p.bild.nach : p.bild.vor))
/** Bogen vom Attribut zum Nomen: Jeder der beiden Teile zeichnet seine Hälfte */
const mitBogen = computed(() => !!(p.bild.vor.bogen || p.bild.nach.bogen))
function halb(nr: number) {
  const s = stand.value, platz = (x: number) => s.folge.indexOf(x)
  return (s.bogen ?? []).filter((b) => b.includes(nr)).map((b) => { const anderer = b[0] === nr ? b[1] : b[0]; return { seite: platz(anderer) > platz(nr) ? 'rechts' : 'links', spaet: b[1] === nr, key: b[0] } })
}
const reihe = computed(() => {
  const s = stand.value, sicht = s.folge.slice(0, s.bis ?? s.folge.length)
  const erst = s.folge.indexOf(p.bild.verb[0]), letzt = s.folge.indexOf(p.bild.verb.at(-1)!)
  return sicht.map((nr, i) => {
    const t = p.bild.teile[nr], ende = i === s.folge.length - (s.antwort ? 2 : 1) ? (s.frage ? '?' : p.bild.plan && s.folge.length < p.bild.teile.length ? '' : p.bild.schluss) : '', name = s.namen?.[nr], zahl = s.zahlen?.indexOf(nr) ?? -1
    /* Das Komma steht an der Grenze zwischen Nebensatz und Hauptsatz */
    const grenze = p.bild.nebensatz, komma = grenze !== undefined && i < s.folge.length - 1 && (nr === grenze || s.folge[i + 1] === grenze)
    return { nr, komma, t: i || p.bild.klein || s.fragewort || (p.bild.plan && nr) ? t : `${t[0].toUpperCase()}${t.slice(1)}`, ende, verb: (!!s.verb && p.bild.verb.includes(nr)) || (!!s.nurErst && nr === p.bild.verb[0]), name, klammer: !!s.klammer && i >= erst && i <= letzt, i: i - erst, rahmen: !!s.rahmen?.includes(nr), zahl: name ? s.schilder?.[nr] ?? WORTFARBEN[name] : zahl < 0 ? '' : String(zahl + 1) }
  })
})
</script>

<template>
  <div class="gb__alles">
    <Bauplan v-if="bild.plan" :plan="bild.plan" />
    <TransitionGroup tag="p" name="gb" class="gb" :class="{ 'gb--namen': bild.platz, 'gb--bogen': mitBogen, 'gb--klein': bild.klein || bild.nebensatz !== undefined, 'gb--neben': bild.nebensatz !== undefined }">
      <b v-if="stand.fragewort" key="fragewort" class="gb__teil gb__frage">{{ stand.fragewort }}</b>
      <span v-for="x in reihe" :key="x.nr" class="gb__teil" :class="{ 'gb__teil--verb': x.verb, 'gb__teil--rahmen': x.rahmen, [`gb__teil--name gb__teil--art${x.name}`]: x.name, 'gb__teil--klammer': x.klammer }" :style="{ '--nr': x.i }"><span>{{ x.t }}{{ x.komma ? ',' : x.ende }}</span><i v-if="bild.platz" class="gb__platz" aria-hidden="true">{{ bild.platz[x.nr] }}</i><i v-for="h in halb(x.nr)" :key="h.key" class="gb__halb" :class="[`gb__halb--${h.seite}`, { 'gb__halb--spaet': h.spaet }]" aria-hidden="true" /><small>{{ x.zahl }}</small></span>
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
.gb--klein .gb__teil--verb { background: var(--verb-personalform); }
.gb--neben .gb__teil { margin-inline: 3px; }
.gb__frage { color: var(--aufg-gold-text); }
.gb__platz { display: block; height: 0; padding-inline: 3px; overflow: hidden; font-size: var(--text-klein); font-style: normal; font-weight: var(--gewicht-fett); white-space: nowrap; visibility: hidden; }
.gb__teil--art20 { --farbe-art: var(--glied-praedikat); }
.gb__teil--art21 { --farbe-art: var(--glied-subjekt); }
.gb__teil--art22 { --farbe-art: var(--glied-akkusativobjekt); }
.gb__teil--art23 { --farbe-art: var(--glied-dativobjekt); }
.gb__teil--art24 { --farbe-art: var(--glied-adverbiale); }
.gb__teil--art25 { --farbe-art: var(--glied-praepositionalobjekt); }
.gb__teil--art26 { --farbe-art: var(--glied-attribut); }
.gb__teil--name { color: var(--aufg-knopf-text); background: var(--farbe-art); font-weight: var(--gewicht-fett); }
.gb__teil--name small { left: 50%; right: auto; transform: translateX(-50%); color: var(--farbe-art); white-space: nowrap; }
/* Die Linie wächst vom ersten zum zweiten Verbteil, Stück für Stück */
.gb__teil::after { content: ''; position: absolute; left: -2px; right: -2px; bottom: -8px; border-bottom: 4px solid var(--wort-verb); transform: scaleX(0); transform-origin: left; }
.gb__teil--klammer::after { transform: none; transition: transform 0.18s linear calc(var(--nr) * 0.18s + 0.2s); }
.gb-move { transition: transform 0.8s ease-in-out, color 0.4s ease, background 0.4s ease, border-color 0.4s ease; }
.gb-enter-active { transition: opacity 0.4s ease 0.4s; }
.gb-leave-active { position: absolute; transition: opacity 0.2s ease; }
.gb-enter-from, .gb-leave-to { opacity: 0; }
/* Der Bogen steht über den Wörtern und wächst vom Attribut zum Nomen */
.gb--bogen { row-gap: 2.2em; padding-top: 16px; }
.gb__halb { position: absolute; top: -13px; height: 9px; border-top: 3px solid var(--glied-attribut); animation: gb-wachs 0.35s linear 0.3s both; }
.gb__halb--rechts { left: 50%; right: -6px; border-left: 3px solid var(--glied-attribut); border-top-left-radius: 9px; transform-origin: left; }
.gb__halb--links { left: -6px; right: 50%; border-right: 3px solid var(--glied-attribut); border-top-right-radius: 9px; transform-origin: right; }
.gb__halb--spaet { animation-delay: 0.65s; }
.gb__halb--spaet.gb__halb--rechts { transform-origin: right; }
.gb__halb--spaet.gb__halb--links { transform-origin: left; }
@keyframes gb-wachs { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .gb__halb { animation: none; } .gb__teil, .gb__teil::after, .gb-move { transition: none; } }
</style>
