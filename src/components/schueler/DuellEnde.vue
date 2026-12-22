<script setup lang="ts">
import { wettbewerb } from '../../composables/sperre'
import { tausender } from '../../api/zahlAnzeige'
/* Ende des Duells: wer hat gewonnen, wie viele Punkte, wie viele Coins. */
import type { DuellErgebnis } from '../../api'
import DuellArena from './DuellArena.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'

defineProps<{ ergebnis: DuellErgebnis; gegnerName: string; gegnerAusruestung?: Record<string, string | null | undefined>; einsatz: number }>()
defineEmits<{ revanche: []; fertig: [] }>()
</script>

<template>
  <section class="ende" aria-live="polite">
    <h2 class="titel">
      <template v-if="ergebnis.ausgang === 'gewonnen'">Du hast gewonnen!</template>
      <template v-else-if="ergebnis.ausgang === 'verloren'">{{ gegnerName }} hat gewonnen</template>
      <template v-else>Unentschieden</template>
    </h2>
    <DuellArena :gegner-name="gegnerName" :gegner-ausruestung="gegnerAusruestung" :punkte="{ ich: ergebnis.meine, gegner: ergebnis.gegner }" :sieger="ergebnis.ausgang === 'gewonnen' ? 'ich' : ergebnis.ausgang === 'verloren' ? 'gegner' : null" />
    <p class="coins" :class="{ 'coins--minus': ergebnis.coinsDelta < 0 }">
      <MuenzeSymbol :size="30" />
      <template v-if="ergebnis.coinsDelta > 0">+ {{ tausender(ergebnis.coinsDelta) }} {{ ergebnis.coinsDelta === 1 ? 'Coin' : 'Coins' }} von {{ gegnerName }}</template>
      <template v-else-if="ergebnis.coinsDelta < 0">− {{ tausender(-ergebnis.coinsDelta) }} {{ -ergebnis.coinsDelta === 1 ? 'Coin' : 'Coins' }} an {{ gegnerName }}</template>
      <template v-else>Beide behalten ihre Coins</template>
    </p>
    <p class="konto">Du hast jetzt {{ tausender(ergebnis.neuerKontostand) }} Coins.</p>
    <div class="knoepfe">
      <button v-if="wettbewerb.duelle" type="button" class="knopf knopf--zweit" @click="$emit('revanche')">Revanche</button>
      <button type="button" class="knopf" @click="$emit('fertig')">Fertig</button>
    </div>
  </section>
</template>

<style scoped>
.ende { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); color: var(--farbe-text-hell); text-align: center; }
.titel { margin: 0; font-size: var(--text-seite); }
.coins { display: inline-flex; align-items: center; gap: var(--abstand-2); margin: 0; font-size: var(--text-gross); font-weight: 800; color: var(--kurs-gold-1); }
.coins--minus { color: var(--farbe-text-leise); }
.konto { margin: 0; color: var(--thema-stufe); font-size: var(--text-normal); }
.knoepfe { display: flex; gap: var(--abstand-3); flex-wrap: wrap; justify-content: center; }
.knopf { min-width: 200px; height: 66px; padding: 0 var(--abstand-5); border-radius: var(--radius); border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font: inherit; font-size: var(--text-gross); font-weight: 700; cursor: pointer; }
.knopf--zweit { border: 0; background: var(--knopf-kopf-flaeche);  color: var(--aufg-chip-text); box-shadow: var(--knopf-kopf-schatten); }
</style>
