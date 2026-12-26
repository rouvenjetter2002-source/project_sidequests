<script setup lang="ts">
/* Abrechnung: Käufe eintragen, das Budget rechnet mit, daneben das Blatt zum Drucken. Handynummer und TWINT kommen nur von Hand auf das Papier. */
import { computed } from 'vue'
import { abrechnung, belegeAus, franken, rappen, type Beleg } from '../../api'
import { useProjekt, useProjektBlatt } from '../../composables/projektBlatt'
import PuDruck from './PuDruck.vue'
import PuZeilenBlatt from './PuZeilenBlatt.vue'

const MAX = 12
const p = useProjekt()
const { daten, statusText } = useProjektBlatt<{ name: string; belege: Beleg[] }>('abrechnung', { name: p.value.name, belege: [] })
if (daten.belege.length < 4) daten.belege = belegeAus({ belege: daten.belege })
const stand = computed(() => abrechnung(daten.belege))
const zuViel = computed(() => stand.value !== null && stand.value.rest < 0)
const betragText = (b: Beleg) => { const r = rappen(b.betrag); return b.betrag.trim() === '' ? '' : r === null ? b.betrag : franken(r) }
const UNTER = ['Handynummer für TWINT', 'Name bei TWINT', 'Unterschrift Mentorin oder Mentor']
</script>

<template>
  <section class="pu-tafel pu-zwei">
    <div class="felder">
      <label class="pu-marke">Name<input v-model="daten.name" class="pu-feld" type="text" maxlength="80" /></label>
      <div class="belege">
        <span>Artikel</span><span>Franken</span>
        <template v-for="(b, i) in daten.belege" :key="i">
          <input v-model="b.artikel" class="pu-feld" type="text" maxlength="80" :aria-label="`Artikel ${i + 1}`" />
          <input v-model="b.betrag" class="pu-feld" type="text" inputmode="decimal" maxlength="9" :aria-label="`Betrag ${i + 1}`" :aria-invalid="rappen(b.betrag) === null" />
        </template>
      </div>
      <button v-if="daten.belege.length < MAX" type="button" class="pu-chip mehr" @click="daten.belege.push({ artikel: '', betrag: '' })">Weitere Zeile</button>
      <div role="status" class="rest" :class="{ 'rest--minus': zuViel }">
        <span class="rest__zahl">{{ stand ? franken(Math.abs(stand.rest)) : '?' }}</span>
        <span class="rest__fuss">{{ !stand ? 'Prüfe die Beträge' : zuViel ? 'Franken zu viel ausgegeben' : 'Franken bleiben dir' }}</span>
      </div>
      <span class="pu-hilfe" role="status">{{ statusText }}</span>
    </div>
    <div class="felder">
      <template v-for="druck in [false, true]" :key="String(druck)">
        <component :is="druck ? PuDruck : 'div'">
          <PuZeilenBlatt titel="Abrechnung" :zeilen="[['Name', daten.name]]" :unterschriften="UNTER">
            <table class="tabelle">
              <thead><tr><th>Beleg</th><th>Artikel</th><th>Betrag</th></tr></thead>
              <tbody>
                <tr v-for="(b, i) in daten.belege" :key="i"><td>{{ i + 1 }}</td><td>{{ b.artikel }}</td><td>{{ betragText(b) }}</td></tr>
                <tr class="total"><td /><td>Total</td><td>{{ stand ? franken(stand.summe) : '?' }}</td></tr>
              </tbody>
            </table>
          </PuZeilenBlatt>
        </component>
      </template>
    </div>
  </section>
</template>

<style scoped>
.felder { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.belege { display: grid; grid-template-columns: minmax(0, 1fr) 108px; gap: 10px; font-size: 18px; font-weight: 600; }
.belege .pu-feld { padding: 10px 12px; }
.belege .pu-feld[aria-invalid='true'] { border-color: var(--farbe-warn); }
.mehr { align-self: flex-start; }
.rest { display: flex; flex-direction: column; margin-bottom: 6px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%); box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000); font-weight: 700; }
.rest__zahl { padding: 20px 22px 16px; font-size: 44px; line-height: 1; text-shadow: var(--stein-text-schatten); }
.rest__fuss { display: flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 0 0 var(--stein-radius) var(--stein-radius); background: color-mix(in srgb, var(--k3) 84%, #000); font-size: 19px; }
.rest--minus { background: linear-gradient(var(--stein-winkel), var(--pu-minus-1) 0 57%, var(--pu-minus-2) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--pu-minus-kante); }
.rest--minus .rest__fuss { background: var(--pu-minus-fuss); }
.tabelle { width: 100%; margin-top: 14px; border-collapse: collapse; font-size: 16px; }
.tabelle th { padding: 8px 0; border-bottom: 2px solid var(--pu-papier-text); text-align: left; }
.tabelle td { height: 24px; padding: 8px 0; border-bottom: 1px solid var(--pu-papier-linie); overflow-wrap: anywhere; }
.tabelle th:first-child { width: 58px; }
.tabelle th:last-child, .tabelle td:last-child { width: 90px; text-align: right; }
.tabelle .total td { border: 0; font-weight: 700; }
</style>
