<script setup lang="ts">
/* Eine Figurenfolge aus Quadraten oder Dreiecken, als Säulen gezeichnet: Die erste Säule ist die Startgrösse,
   mit jeder neuen Figur kommt rechts eine Säule mit den neuen Teilen dazu. Alles steht unten bündig.
   «leuchten» = Nummer der Figur, deren neue Säule leuchtet. «plus» = zeigt zwischen den Figuren «+n». */
import { computed } from 'vue'
import type { GrundlageFolge } from '../../api'
import { saeulenVon } from './figuren'

const props = defineProps<{ folge: GrundlageFolge }>()
const figuren = computed(() => props.folge.zahlen.map((_, f) => saeulenVon(props.folge.zahlen, f)))
</script>

<template>
  <ul class="fr" aria-label="Die Figurenfolge">
    <template v-for="(saeulen, f) in figuren" :key="f">
      <li v-if="folge.plus && f > 0" class="fr__plus" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li class="fr__figur">
        <span class="fr__bild">
          <span v-for="(h, k) in saeulen" :key="k" class="fr__saeule">
            <span v-for="t in h" :key="t" class="fr__teil" :class="[`fr__teil--${folge.form}`, { 'fr__teil--neu': folge.leuchten === f + 1 && k === f && f > 0 }]" />
          </span>
        </span>
        <span class="fr__name">Figur {{ f + 1 }}</span>
      </li>
    </template>
    <template v-if="folge.gesucht">
      <li v-if="folge.plus" class="fr__plus" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li class="fr__figur fr__figur--gesucht">
        <span class="fr__bild"><span class="fr__frage">?</span></span>
        <span class="fr__name">Figur {{ folge.gesucht }}</span>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.fr { --zelle: clamp(18px, 4.6vw, 34px); display: flex; align-items: flex-start; justify-content: center; gap: 14px clamp(16px, 4vw, 40px); flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.fr__figur { display: flex; flex-direction: column; align-items: center; gap: 12px; }
/* Immer Platz für 3 Teile übereinander, damit alle Figuren auf gleicher Höhe stehen */
.fr__bild { display: flex; align-items: flex-end; gap: 5px; height: calc(var(--zelle) * 3 + 10px); }
.fr__saeule { display: flex; flex-direction: column-reverse; gap: 5px; }
.fr__teil { display: block; width: var(--zelle); height: var(--zelle); background: var(--aufg-chip-akzent); transition: background 0.2s ease, filter 0.2s ease; }
.fr__teil--quadrat { border-radius: 5px; }
.fr__teil--dreieck { clip-path: polygon(50% 6%, 100% 94%, 0 94%); }
.fr__teil--neu { background: var(--aufg-gold-text); filter: drop-shadow(0 0 5px var(--aufg-gold-rand)); }
.fr__frage { display: grid; place-items: center; width: calc(var(--zelle) * 2); height: calc(var(--zelle) * 3 + 10px); border-radius: 8px; border: 3px dashed var(--aufg-gold-rand); color: var(--aufg-gold-text); font-size: 28px; font-weight: 700; }
.fr__name { font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.fr__plus { align-self: center; margin-top: -30px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
</style>
