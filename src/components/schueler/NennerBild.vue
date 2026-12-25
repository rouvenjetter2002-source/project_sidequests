<script setup lang="ts">
/* Bilder zu «Buchstabe im Nenner» (Terme mit Brüchen, 3. Sek): Franken, die auf Kinder verteilt werden, ein Zahlenstrahl mit der verbotenen Zahl, ein Bruch aus Karten zum Streichen.
   greifbar: Das Kind tippt die Zahlen oder Karten selbst an. */
import { computed } from 'vue'
import type { FrankenBild, StrahlBild, StreichBild } from '../../api/lernenSek3L2Nenner'
import TermText from './TermText.vue'

const props = defineProps<{ bild: FrankenBild | StrahlBild | StreichBild; still?: boolean; greifbar?: boolean; /** Diese Karte ist angetippt */ gewaehlt?: string }>()
const emit = defineEmits<{ zahl: [x: number]; karte: [seite: 'z' | 'n', i: number] }>()
const jedes = computed(() => (props.bild.art === 'franken' && props.bild.kinder ? Math.floor(props.bild.geld / props.bild.kinder) : 0))
const uebrig = computed(() => (props.bild.art === 'franken' ? props.bild.geld - jedes.value * props.bild.kinder : 0))
const reihen = computed(() => (props.bild.art === 'streichen' ? [{ seite: 'z' as const, name: 'Zähler', karten: props.bild.zaehler, weg: props.bild.wegZ }, { seite: 'n' as const, name: 'Nenner', karten: props.bild.nenner, weg: props.bild.wegN }] : []))
</script>

<template>
  <div v-if="bild.art === 'franken'" class="nb" :class="{ 'nb--still': still }">
    <b class="nb__titel"><TermText :text="bild.text ?? `${bild.geld} Franken`" /></b>
    <div class="nb__kinder" role="img" :aria-label="bild.kinder ? `${bild.kinder} Kinder, jedes hat ${jedes} Franken` : `${bild.geld} Franken, kein Kind`">
      <span v-for="i in bild.kinder" :key="i" class="nb__kind"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="7" /><path d="M3 31c0-9 6-13 13-13s13 4 13 13z" /></svg><span class="nb__geld"><i v-for="f in jedes" :key="f" /></span></span>
    </div>
    <p class="nb__uebrig"><template v-if="uebrig"><span>{{ bild.kinder ? 'Bleibt übrig:' : bild.niemand ? 'Kein Kind da:' : 'Zu verteilen:' }}</span><i v-for="f in uebrig" :key="f" /></template></p>
  </div>
  <div v-else-if="bild.art === 'strahl'" class="nb" :class="{ 'nb--still': still }">
    <b class="nb__titel"><TermText :text="bild.titel" /></b>
    <div class="nb__strahl" :style="{ gridTemplateColumns: `repeat(${bild.bis + 1}, 1fr)` }" role="group" aria-label="Zahlenstrahl">
      <component :is="greifbar ? 'button' : 'span'" v-for="x in bild.bis + 1" :key="x" :type="greifbar ? 'button' : undefined" class="nb__zahl" :class="{ 'nb__zahl--eng': bild.bis > 10, 'nb__zahl--an': bild.an === x - 1, 'nb__zahl--verboten': bild.verboten && bild.an === x - 1, 'nb__zahl--greif': greifbar }" :aria-pressed="greifbar ? bild.an === x - 1 : undefined" @click="greifbar && emit('zahl', x - 1)"><i /><b>{{ x - 1 }}</b></component>
    </div>
    <b class="nb__rechnung" :class="{ 'nb__rechnung--verboten': bild.verboten }">{{ bild.rechnung }}</b>
  </div>
  <div v-else class="nb" :class="{ 'nb--still': still }">
    <b class="nb__titel"><TermText :text="bild.titel" /></b>
    <div class="nb__bruch">
      <template v-for="r in reihen" :key="r.seite">
        <span v-if="r.seite === 'n'" class="nb__strich" aria-hidden="true" />
        <span class="nb__name">{{ r.name }}</span>
        <div class="nb__reihe" :class="`nb__reihe--${r.seite}`">
          <template v-for="(k, i) in r.karten" :key="`${i}${k}`"><em v-if="i" aria-hidden="true">⋅</em><component :is="greifbar ? 'button' : 'b'" :type="greifbar ? 'button' : undefined" class="nb__karte" :class="{ 'nb__karte--weg': r.weg.includes(i), 'nb__karte--an': gewaehlt === `${r.seite}${i}`, 'nb__karte--greif': greifbar }" :aria-label="greifbar ? `Karte ${k} im ${r.name}` : undefined" @click="greifbar && emit('karte', r.seite, i)">{{ k }}</component></template>
        </div>
      </template>
    </div>
    <b class="nb__kurz"><TermText :text="bild.kurz ?? bild.notiz ?? ''" /></b>
  </div>
</template>

<style scoped>
.nb { display: grid; justify-items: center; gap: 14px; width: 100%; user-select: none; -webkit-user-select: none; }
.nb__titel { font-size: calc(32px * var(--kr-mass, 1)); line-height: 1.2; color: var(--aufg-gold-text); }
.nb__kinder { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 10px; width: 100%; max-width: calc(540px * var(--kr-mass, 1)); min-height: calc(180px * var(--kr-mass, 1)); }
.nb__kind { box-sizing: border-box; display: grid; justify-items: center; align-content: start; gap: 6px; min-width: calc(76px * var(--kr-mass, 1)); padding: 6px; border: 2px solid var(--aufg-antwort-a-1); border-radius: 10px; background: var(--st-tafel); animation: nb-rein 0.3s ease-out; }
.nb__kind svg { width: calc(30px * var(--kr-mass, 1)); fill: var(--aufg-antwort-a-1); }
.nb__geld { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px; max-width: calc(100px * var(--kr-mass, 1)); }
.nb__geld i, .nb__uebrig i { box-sizing: border-box; width: calc(16px * var(--kr-mass, 1)); height: calc(16px * var(--kr-mass, 1)); border: 2px solid var(--farbe-kopf); border-radius: 50%; background: var(--aufg-gold-1); }
.nb__uebrig { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; min-height: 26px; margin: 0; font-size: 18px; color: var(--aufg-frage-text); }
.nb__uebrig span { margin-right: 6px; }
.nb__strahl { position: relative; display: grid; width: 100%; max-width: calc(560px * var(--kr-mass, 1)); }
.nb__strahl::before { content: ''; position: absolute; left: 2%; right: 1%; top: 22px; height: 4px; border-radius: 2px; background: var(--aufg-frage-text); }
.nb__zahl { position: relative; display: grid; justify-items: center; align-content: start; gap: 6px; height: 84px; padding: 13px 0 0; border: 0; background: none; color: var(--aufg-frage-text); font: inherit; }
.nb__zahl--greif { cursor: pointer; }
.nb__zahl i { box-sizing: border-box; width: 22px; height: 22px; border: 3px solid var(--aufg-frage-text); border-radius: 50%; background: var(--st-tafel); transition: background 0.2s, transform 0.2s; }
.nb__zahl b { font-size: 23px; line-height: 1.2; }
.nb__zahl--an i { background: var(--aufg-gold-1); transform: scale(1.25); }
.nb__zahl--an b { color: var(--aufg-gold-text); }
.nb__zahl--verboten i { background: var(--aufg-antwort-d-1); }
.nb__zahl--verboten::after { content: ''; position: absolute; left: 50%; top: 22px; width: 38px; height: 4px; margin-left: -19px; border-radius: 2px; background: var(--aufg-frage-text); transform: rotate(-45deg); }
.nb__rechnung { min-height: 1.4em; font-size: 26px; line-height: 1.4; color: var(--aufg-frage-text); }
.nb__rechnung--verboten { color: var(--aufg-antwort-d-1); }
.nb__bruch { display: grid; grid-template-columns: auto auto; align-items: center; justify-content: center; gap: 12px 16px; }
.nb__name { font-size: 16px; font-weight: 700; color: var(--aufg-text-klein); }
.nb__strich { grid-column: 2; height: 4px; border-radius: 2px; background: var(--aufg-frage-text); }
.nb__reihe { display: flex; align-items: center; justify-content: center; gap: 8px; }
.nb__reihe em { font-style: normal; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.nb__reihe--z { --teil: var(--aufg-antwort-a-1); }
.nb__reihe--n { --teil: var(--aufg-antwort-b-1); }
.nb__karte { position: relative; box-sizing: border-box; display: grid; place-items: center; width: calc(62px * var(--kr-mass, 1)); height: calc(60px * var(--kr-mass, 1)); padding: 0; border: 3px solid var(--teil); border-radius: 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: calc(28px * var(--kr-mass, 1)); font-weight: 800; transition: opacity 0.35s; }
.nb__karte--greif { cursor: pointer; }
.nb__karte--an { box-shadow: 0 0 0 4px var(--aufg-gold-1); }
.nb__karte--weg { opacity: 0.55; border-style: dashed; }
.nb__karte--weg::after { content: ''; position: absolute; left: 6%; top: calc(50% - 2px); width: 88%; height: 4px; border-radius: 2px; background: var(--aufg-antwort-d-1); transform: rotate(-45deg); animation: nb-strich 0.35s ease-out; }
.nb__kurz { min-height: 46px; font-size: calc(28px * var(--kr-mass, 1)); line-height: 46px; color: var(--aufg-gold-text); }
.nb--still *, .nb--still .nb__karte--weg::after { transition: none !important; animation: none !important; }
@keyframes nb-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nb-strich { from { transform: rotate(-45deg) scaleX(0); } }
@media print { .nb__geld i, .nb__zahl i, .nb__kind svg, .nb__strich, .nb__karte--weg::after { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .nb { gap: 8px; }
  .nb__titel { font-size: 24px; }
  .nb__kinder { gap: 6px; min-height: 176px; }
  .nb__kind { min-width: 60px; padding: 4px; }
  .nb__kind svg { width: 22px; }
  .nb__geld { max-width: 72px; gap: 2px; }
  .nb__geld i, .nb__uebrig i { width: 12px; height: 12px; }
  .nb__zahl { padding-top: 16px; }
  .nb__zahl b { font-size: 18px; }
  .nb__zahl--eng b { font-size: 13px; line-height: 1.6; }
  .nb__zahl i { width: 14px; height: 14px; border-width: 2px; }
  .nb__strahl::before { top: 21px; }
  .nb__zahl--verboten::after { top: 21px; width: 28px; margin-left: -14px; }
  .nb__rechnung { font-size: 21px; }
  .nb__bruch { gap: 8px; }
  .nb__name { font-size: 14px; }
  .nb__reihe { gap: 4px; }
  .nb__kurz { font-size: 20px; }
  .nb__karte { width: 46px; height: 46px; font-size: 22px; }
}
@media (max-width: 380px) { .nb__bruch { gap: 8px 6px; } .nb__name { font-size: 13px; } .nb__reihe { gap: 3px; } .nb__reihe em { font-size: 18px; } .nb__karte { width: 40px; } }
@media (prefers-reduced-motion: reduce) { .nb *, .nb__karte--weg::after { transition: none; animation: none; } }
</style>
