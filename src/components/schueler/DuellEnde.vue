<script setup lang="ts">
import { wettbewerb } from '../../composables/sperre'
import { tausender } from '../../api/zahlAnzeige'
/* Ende des Duells: wer hat gewonnen, wie viele Punkte, wie viele Coins. */
import type { DuellErgebnis } from '../../api'
import MuenzeSymbol from './MuenzeSymbol.vue'

defineProps<{ ergebnis: DuellErgebnis; gegnerName: string; einsatz: number }>()
defineEmits<{ revanche: []; fertig: [] }>()
</script>

<template>
  <section class="ende" aria-live="polite">
    <h2 class="titel">
      <template v-if="ergebnis.ausgang === 'gewonnen'">Du hast gewonnen!</template>
      <template v-else-if="ergebnis.ausgang === 'verloren'">{{ gegnerName }} hat gewonnen</template>
      <template v-else>Unentschieden</template>
    </h2>
    <div class="stand">
      <div class="seite" :class="{ 'seite--sieg': ergebnis.ausgang === 'gewonnen' }">
        <span class="seite__name">Du</span>
        <b class="seite__zahl">{{ ergebnis.meine }}</b>
        <span class="seite__klein">Punkte</span>
      </div>
      <span class="gegen">gegen</span>
      <div class="seite" :class="{ 'seite--sieg': ergebnis.ausgang === 'verloren' }">
        <span class="seite__name">{{ gegnerName }}</span>
        <b class="seite__zahl">{{ ergebnis.gegner }}</b>
        <span class="seite__klein">Punkte</span>
      </div>
    </div>
    <p class="coins" :class="{ 'coins--minus': ergebnis.coinsDelta < 0 }">
      <MuenzeSymbol :size="30" />
      <template v-if="ergebnis.coinsDelta > 0">+ {{ tausender(ergebnis.coinsDelta) }} {{ ergebnis.coinsDelta === 1 ? 'Coin' : 'Coins' }} von {{ gegnerName }}</template>
      <template v-else-if="ergebnis.coinsDelta < 0">− {{ -ergebnis.coinsDelta }} {{ -ergebnis.coinsDelta === 1 ? 'Coin' : 'Coins' }} an {{ gegnerName }}</template>
      <template v-else>Kein Coin hat den Besitzer gewechselt</template>
    </p>
    <p class="konto">Du hast jetzt {{ ergebnis.neuerKontostand }} Coins.</p>
    <div class="knoepfe">
      <button v-if="wettbewerb.duelle" type="button" class="knopf knopf--zweit" @click="$emit('revanche')">Revanche</button>
      <button type="button" class="knopf" @click="$emit('fertig')">Fertig</button>
    </div>
  </section>
</template>

<style scoped>
.ende { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); padding: var(--abstand-6) var(--abstand-4); border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); color: var(--farbe-text-hell); text-align: center; }
.titel { margin: 0; font-size: var(--text-seite); }
.stand { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: var(--abstand-4); width: 100%; max-width: 420px; }
.seite { display: flex; flex-direction: column; align-items: center; min-width: 0; padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); }
.seite--sieg { border-color: var(--k1); box-shadow: 0 0 0 2px var(--k1); }
.seite__name { font-size: var(--text-normal); color: var(--thema-stufe); font-weight: 600; overflow-wrap: anywhere; }
.seite__zahl { font-size: var(--text-seite); font-variant-numeric: tabular-nums; }
.seite__klein { font-size: var(--text-klein); color: var(--thema-stufe); }
.gegen { color: var(--thema-stufe); font-weight: 600; }
.coins { display: inline-flex; align-items: center; gap: var(--abstand-2); margin: 0; font-size: var(--text-gross); font-weight: 800; color: var(--kurs-gold-1); }
.coins--minus { color: var(--farbe-text-leise); }
.konto { margin: 0; color: var(--thema-stufe); font-size: var(--text-normal); }
.knoepfe { display: flex; gap: var(--abstand-3); flex-wrap: wrap; justify-content: center; }
.knopf { min-width: 200px; height: 66px; padding: 0 var(--abstand-5); border-radius: var(--radius); border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font: inherit; font-size: var(--text-gross); font-weight: 700; cursor: pointer; }
.knopf--zweit { border: 0; background: var(--knopf-kopf-flaeche);  color: var(--aufg-chip-text); box-shadow: var(--knopf-kopf-schatten); }
</style>
