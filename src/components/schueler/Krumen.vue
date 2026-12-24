<script setup lang="ts">
/* Der Weg zur aktuellen Seite, mit Schrägstrich getrennt («Kurse / Mathe / Figurenfolgen»). Jeder Teil vor dem letzten ist anklickbar und führt dorthin zurück. */
import { useRouter } from 'vue-router'

export interface Krume { name: string; ziel?: string; klick?: () => void }
/** kurz: Auf dem Handy stehen nur die letzten zwei Teile, damit der Pfad in eine Zeile passt */
defineProps<{ weg: Krume[]; kurz?: boolean }>()
const router = useRouter()
function gehe(k: Krume) {
  if (k.klick) k.klick()
  else if (k.ziel) router.push(k.ziel)
}
</script>

<template>
  <nav class="krumen" :class="{ 'krumen--kurz': kurz }" aria-label="Du bist hier">
    <ol>
      <li v-for="(k, i) in weg" :key="i">
        <span v-if="i > 0" class="krumen__strich" aria-hidden="true">/</span>
        <button v-if="i < weg.length - 1" type="button" class="krumen__link" @click="gehe(k)">{{ k.name }}</button>
        <span v-else class="krumen__jetzt" aria-current="page">{{ k.name }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.krumen { align-self: flex-start; max-width: 100%; }
.krumen ol { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; font-size: var(--text-alle-kurse); font-weight: 600; }
.krumen li { display: inline-flex; align-items: center; gap: 8px; }
.krumen__strich { color: var(--farbe-text-leise); opacity: 0.6; }
.krumen__link { padding: 0; border: 0; background: none; font: inherit; cursor: pointer; color: var(--farbe-text-leise); text-decoration: underline transparent; text-underline-offset: 4px; }
.krumen__link:hover { color: var(--farbe-text-hell); text-decoration-color: currentColor; }
.krumen__jetzt { color: var(--farbe-text-hell); }
@media (max-width: 760px) { .krumen ol { font-size: 16px; gap: 0 6px; } .krumen__link { min-height: 44px; } .krumen--kurz li:nth-last-child(n + 3), .krumen--kurz li:nth-last-child(2) .krumen__strich { display: none; } }
</style>
