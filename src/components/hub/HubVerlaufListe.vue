<script setup lang="ts">
/* Verlauf als Zeitleiste: nach Tagen gruppiert, pro Eintrag Uhrzeit, Zeichen, Text und Ergebnis */
import { computed } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'
import { aktivitaetText, tagText, uhrzeit, type AktivitaetEintrag, type AktivitaetSymbol } from '../../api'

const props = defineProps<{ eintraege: AktivitaetEintrag[]; themen: Map<string, string> }>()

const SYMBOL: Record<AktivitaetSymbol, IconName> = {
  solo: 'abspielen',
  stern: 'stern',
  lektion: 'buch',
  haken: 'haken',
  duell: 'personen',
  coins: 'muenze',
  shop: 'tasche',
}

const tage = computed(() => {
  const gruppen: { tag: string; zeilen: { e: AktivitaetEintrag; t: ReturnType<typeof aktivitaetText> }[] }[] = []
  for (const e of props.eintraege) {
    const tag = tagText(e.zeit)
    let g = gruppen[gruppen.length - 1]
    if (!g || g.tag !== tag) {
      g = { tag, zeilen: [] }
      gruppen.push(g)
    }
    g.zeilen.push({ e, t: aktivitaetText(e, props.themen) })
  }
  return gruppen
})
</script>

<template>
  <div class="verlauf">
    <section v-for="g in tage" :key="g.tag" class="tag">
      <h3 class="tag__titel">{{ g.tag }}</h3>
      <ul class="tag__liste">
        <li v-for="(z, i) in g.zeilen" :key="i" class="eintrag">
          <span class="eintrag__zeit">{{ uhrzeit(z.e.zeit) }}</span>
          <span class="symbol" :class="`symbol--${z.t.symbol}`" aria-hidden="true"><AppIcon :name="SYMBOL[z.t.symbol]" :size="16" /></span>
          <span class="eintrag__text">{{ z.t.text }}</span>
          <span class="wert" :class="`wert--${z.t.ton}`">{{ z.t.wert }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.verlauf {
  display: grid;
  gap: var(--abstand-4);
}

.tag__titel {
  margin: 0 0 var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--raster-text-klein);
  font-weight: var(--gewicht-halbfett);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.tag__liste {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Feine senkrechte Linie durch die Zeichen: eine Zeitleiste */
.tag__liste::before {
  content: '';
  position: absolute;
  top: var(--abstand-3);
  bottom: var(--abstand-3);
  left: calc(var(--aktivitaet-zeit-breite) + var(--abstand-3) + var(--aktivitaet-symbol) / 2);
  width: var(--linie-duenn);
  background: var(--farbe-rand-sanft);
}

.eintrag {
  position: relative;
  display: grid;
  grid-template-columns: var(--aktivitaet-zeit-breite) var(--aktivitaet-symbol) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
}

.eintrag__zeit {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.eintrag__text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.symbol {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: var(--aktivitaet-symbol);
  height: var(--aktivitaet-symbol);
  border-radius: var(--radius-rund);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  background: var(--raster-kopf-flaeche);
  color: var(--farbe-text-leise);
}

.symbol--stern {
  color: var(--raster-stern);
}

.wert {
  justify-self: end;
  min-width: var(--aktivitaet-wert-min);
  padding: var(--abstand-1) var(--abstand-2);
  border-radius: var(--radius-klein);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.wert:empty {
  visibility: hidden;
}

.wert--gut {
  background: var(--raster-gut);
  color: var(--raster-gut-text);
}

.wert--mittel {
  background: var(--raster-mittel);
  color: var(--raster-mittel-text);
}

.wert--hilfe {
  background: var(--raster-hilfe);
  color: var(--raster-hilfe-text);
}

.wert--neutral {
  border: var(--linie-duenn) solid var(--raster-neutral-rand);
  color: var(--raster-neutral-text);
}

.wert--plus {
  color: var(--farbe-ok);
}

.wert--minus {
  color: var(--farbe-text-leise);
}
</style>
