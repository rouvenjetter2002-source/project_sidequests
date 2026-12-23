<script setup lang="ts">
/* Die drei Quests von heute führen zur Holztruhe: drei Karten mit dickem Balken, die Truhe steht gross am Ziel */
import { computed } from 'vue'
import { QUEST_COINS, questText, type QuestTag } from '../../api'
import BoosterBild from './BoosterBild.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'
import TruhenBild from './TruhenBild.vue'

const props = defineProps<{ quests: QuestTag; /** Für die schwere Quest gibt es einen Booster dazu */ booster?: boolean }>()
const fertig = computed(() => props.quests.liste.filter((q) => q.fertig).length)
const alle = computed(() => fertig.value === props.quests.liste.length)
</script>

<template>
  <section class="quests" aria-labelledby="quests-titel">
    <h2 id="quests-titel">Quests von heute</h2>
    <ul class="liste">
      <li v-for="(q, i) in quests.liste" :key="q.art" class="quest" :class="{ 'quest--fertig': q.fertig }">
        <span class="quest__text">{{ questText(q) }}</span>
        <span class="quest__lohn">
          <svg v-if="q.fertig" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Geschafft"><path d="M4.5 12.5l5 5L19.5 7" /></svg>
          <template v-else><MuenzeSymbol :size="30" />{{ QUEST_COINS }}<BoosterBild v-if="booster && i === 2" :faktor="2" :size="34" class="quest__booster" /></template>
        </span>
        <span class="balken" role="progressbar" :aria-valuenow="q.stand" aria-valuemin="0" :aria-valuemax="q.ziel" :aria-label="questText(q)">
          <span class="balken__voll" :style="{ width: `${(q.stand / q.ziel) * 100}%` }" />
          <b>{{ q.stand }} von {{ q.ziel }}</b>
        </span>
      </li>
    </ul>
    <div class="ziel" :class="{ 'ziel--da': alle }">
      <TruhenBild art="holz" class="ziel__truhe" />
      <b>{{ alle ? 'Geschafft!' : `${fertig} von ${quests.liste.length}` }}</b>
    </div>
  </section>
</template>

<style scoped>
.quests { display: grid; grid-template-columns: minmax(0, 1fr) 168px; gap: 12px 22px; align-items: center; }
h2 { grid-column: 1 / -1; margin: 0; font-size: var(--text-abschnitt); font-weight: 700; letter-spacing: 0; }
.liste { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; align-self: stretch; margin: 0; padding: 0; list-style: none; }
.quest { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: 1fr auto; gap: 14px 12px; padding: 16px 18px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
.quest__text { font-size: 19px; font-weight: 700; line-height: 1.25; }
.quest__lohn { display: inline-flex; align-items: center; align-self: start; gap: 6px; font-size: 22px; font-weight: 800; line-height: 1; color: var(--muenze-text); }
.quest__booster { margin: -4px 0 -4px 4px; }
.balken { grid-column: 1 / -1; position: relative; display: grid; place-items: center; height: 30px; border-radius: 9px; background: var(--quest-rille); overflow: hidden; }
.balken__voll { position: absolute; inset: 0 auto 0 0; border-radius: inherit; background: var(--quest-balken); transition: width 0.6s ease-out; }
.balken b { position: relative; font-size: 16px; font-weight: 800; text-shadow: var(--quest-zahl-schatten); }
.quest--fertig { background: linear-gradient(var(--stein-winkel), var(--quest-fertig-hell) 0 57%, var(--quest-fertig-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-fertig-kante); }
.quest--fertig .quest__lohn { color: inherit; }
.quest--fertig .balken { background: none; }
.quest--fertig .balken__voll { background: var(--quest-fertig-balken); }
.ziel { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 20px; }
.ziel__truhe { width: 100%; }
.ziel--da { color: var(--muenze-text); }
@container (max-width: 1000px) {
  .quests { grid-template-columns: minmax(0, 1fr) auto; }
  h2 { grid-column: 1; }
  .liste { grid-row: 2; grid-column: 1 / -1; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .ziel { grid-row: 1; grid-column: 2; flex-direction: row; gap: 10px; font-size: 17px; white-space: nowrap; }
  .ziel__truhe { order: 2; width: 84px; }
}
/* Schmal (Handy oder Spalte am Computer): ein Kasten mit drei schmalen Zeilen, Geschafftes ist durchgestrichen */
@container (max-width: 820px) {
  .quests { gap: 8px 10px; height: 100%; grid-template-rows: auto 1fr; }
  h2 { font-size: 21px; white-space: nowrap; }
  .ziel__truhe { width: 64px; }
  .liste { gap: 0; align-content: space-evenly; padding: 4px 14px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--quest-hell) 0 57%, var(--quest-dunkel) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--quest-kante); }
  .quest, .quest--fertig { gap: 7px 12px; padding: 11px 0; border-radius: 0; background: none; box-shadow: none; }
  .quest + .quest { border-top: 1px solid var(--quest-trenner); }
  .quest__text { font-size: 16px; }
  .quest__lohn { font-size: 17px; }
  .balken { height: 22px; }
  .balken b { font-size: 14px; }
  .quest--fertig .quest__text { color: var(--quest-text); text-decoration: line-through; }
  .quest--fertig .quest__lohn { color: var(--quest-fertig-hell); }
  .quest--fertig .quest__lohn svg { width: 24px; height: 24px; }
  .quest--fertig .balken { display: none; }
}
</style>
