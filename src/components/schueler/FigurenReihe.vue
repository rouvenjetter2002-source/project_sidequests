<script setup lang="ts">
/* Eine Figurenfolge aus Quadraten oder Dreiecken: jede Figur gleich gross, höchstens 5 Teile pro Zeile.
   «leuchten» = Nummer der Figur, deren neue Teile leuchten. «plus» = zeigt zwischen den Figuren «+n». */
import type { GrundlageFolge } from '../../api'

const props = defineProps<{ folge: GrundlageFolge }>()
/** Sind die Teile dieser Zelle in der leuchtenden Figur neu? */
const istNeu = (figur: number, zelle: number) => props.folge.leuchten === figur + 1 && figur > 0 && zelle >= props.folge.zahlen[figur - 1]
</script>

<template>
  <ul class="fr" aria-label="Die Figurenfolge">
    <template v-for="(n, f) in folge.zahlen" :key="f">
      <li v-if="folge.plus && f > 0" class="fr__plus" aria-hidden="true"><span>+{{ folge.plus }}</span></li>
      <li class="fr__figur">
        <span class="fr__bild">
          <span v-for="z in n" :key="z" class="fr__teil" :class="[`fr__teil--${folge.form}`, { 'fr__teil--neu': istNeu(f, z - 1) }]" />
        </span>
        <span class="fr__name">Figur {{ f + 1 }}</span>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.fr { --zelle: clamp(16px, 4.4vw, 30px); display: flex; align-items: flex-start; justify-content: center; gap: 12px clamp(14px, 4vw, 36px); flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.fr__figur { display: flex; flex-direction: column; align-items: center; gap: 10px; }
/* Immer Platz für 2 Zeilen, damit alle Figuren gleich hoch stehen */
.fr__bild { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; gap: 5px; width: calc(var(--zelle) * 5 + 20px); min-height: calc(var(--zelle) * 2 + 5px); }
.fr__teil { display: block; width: var(--zelle); height: var(--zelle); background: var(--aufg-chip-akzent); transition: background 0.2s ease, filter 0.2s ease; }
.fr__teil--quadrat { border-radius: 5px; }
.fr__teil--dreieck { clip-path: polygon(50% 6%, 100% 94%, 0 94%); }
.fr__teil--neu { background: var(--aufg-gold-text); filter: drop-shadow(0 0 5px var(--aufg-gold-rand)); }
.fr__name { font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.fr__plus { align-self: center; margin-top: -26px; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
</style>
