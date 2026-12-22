<script setup lang="ts">
/* Die drei Quests von heute mit Fortschritt */
import { computed } from 'vue'
import { QUEST_COINS, questText, type QuestTag } from '../../api'
import AppMuenze from '../ui/AppMuenze.vue'
import QuestSymbol from './QuestSymbol.vue'
import TruhenBild from './TruhenBild.vue'

const props = defineProps<{ quests: QuestTag }>()
const fertig = computed(() => props.quests.liste.filter((q) => q.fertig).length)
</script>

<template>
  <section class="quests" aria-labelledby="quests-titel">
    <div class="kopf">
      <h2 id="quests-titel">Quests von heute</h2>
      <span class="kopf__stand"><TruhenBild art="holz" class="kopf__truhe" />{{ fertig === quests.liste.length ? 'Alle geschafft! Morgen gibt es neue.' : `${fertig} von ${quests.liste.length} für die Holztruhe` }}</span>
    </div>
    <ul class="liste">
      <li v-for="q in quests.liste" :key="q.art" class="quest" :class="{ 'quest--fertig': q.fertig }">
        <span class="quest__bild"><QuestSymbol :art="q.art" /></span>
        <span class="quest__text">{{ questText(q) }}</span>
        <span class="quest__lohn"><template v-if="q.fertig">Geschafft</template><template v-else><AppMuenze :size="20" />{{ QUEST_COINS }}</template></span>
        <span class="quest__weg">
          <span class="balken" role="progressbar" :aria-valuenow="q.stand" aria-valuemin="0" :aria-valuemax="q.ziel" :aria-label="questText(q)"><span class="balken__voll" :style="{ width: `${(q.stand / q.ziel) * 100}%` }" /></span>
          <b>{{ q.stand }} / {{ q.ziel }}</b>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.quests { display: flex; flex-direction: column; gap: 14px; }
.kopf { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; }
h2 { margin: 0; font-size: var(--text-titel); font-weight: 800; letter-spacing: 0; }
.kopf__truhe { width: 38px; }
.kopf__stand { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; color: var(--farbe-text-leise); }
.liste { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.quest { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; grid-template-rows: 1fr auto; align-items: center; gap: 12px 14px; padding: 16px; border-radius: var(--radius-gross); background: var(--woche-flaeche); box-shadow: inset 0 0 0 1px var(--woche-rand), var(--woche-schatten); }
.quest__text { font-weight: 600; line-height: 1.3; }
.quest__lohn { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; color: var(--muenze-text); }
.quest__weg { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; }
.quest__weg b { min-width: 3.6em; text-align: right; font-size: var(--text-klein); color: var(--farbe-text-leise); }
.balken { flex: 1; height: 10px; border-radius: 99px; background: var(--woche-aus); overflow: hidden; }
.balken__voll { display: block; height: 100%; border-radius: inherit; background: var(--quest-balken); transition: width 0.6s ease-out; }
.quest--fertig { box-shadow: inset 0 0 0 2px var(--quest-fertig), var(--woche-schatten); }
.quest--fertig .quest__lohn, .quest--fertig .quest__weg b { color: var(--quest-fertig); }
.quest--fertig .balken__voll { background: var(--quest-fertig); }
@media (max-width: 1000px) { .liste { grid-template-columns: minmax(0, 1fr); gap: 10px; } }
@media (max-width: 820px) { h2 { font-size: 20px; } .kopf__stand { font-size: 15px; } .quest { grid-template-columns: 42px minmax(0, 1fr) auto; padding: 12px 14px; gap: 10px 12px; } .quest__text { font-size: 15px; } }
</style>
