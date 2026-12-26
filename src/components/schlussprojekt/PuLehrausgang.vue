<script setup lang="ts">
/* Lehrausgang: ausfüllen, daneben entsteht das Blatt zum Drucken und Unterschreiben. Das Datum ist immer der nächste Donnerstag. */
import { computed } from 'vue'
import { blattText, naechsterLehrausgang, datumLang } from '../../api'
import { useProjekt, useProjektBlatt } from '../../composables/projektBlatt'
import PuDruck from './PuDruck.vue'
import PuZeilenBlatt from './PuZeilenBlatt.vue'

const p = useProjekt()
const { daten, statusText } = useProjektBlatt('lehrausgang', {
  name: [p.value.name, p.value.klasse].filter(Boolean).join(', '),
  projekt: blattText(p.value.blaetter.anmeldung, 'titel'),
  mittwoch: false, ort: '', arbeit: '',
})
const termin = naechsterLehrausgang(new Date())
const datum = computed(() => (termin ? `${datumLang(termin.tag)} ${termin.tag.getFullYear()}` : ''))
const wann = computed(() => (!termin ? '' : daten.mittwoch ? `Mittwochnachmittag, ${datumLang(termin.mittwoch).split(', ')[1]}` : datumLang(termin.tag)))
const zeilen = computed(() => [['Name und Klasse', daten.name], ['Projekt', daten.projekt], ['Lehrausgang vom', datum.value], ['Ich arbeite am', wann.value], ['Hier arbeite ich', daten.ort], ['Daran arbeite ich', daten.arbeit]] as [string, string][])
const UNTER = ['Unterschrift Eltern', 'Unterschrift Mentorin oder Mentor']
</script>

<template>
  <section v-if="!termin" class="pu-tafel"><h2>Kein Lehrausgang mehr</h2><p class="pu-lauftext">Die letzte Anmeldefrist ist vorbei.</p></section>
  <section v-else class="pu-tafel pu-zwei">
    <div class="felder">
      <div class="termin"><strong>{{ datumLang(termin.tag) }}</strong><span>Abgeben bis {{ datumLang(termin.frist) }}, 12 Uhr</span></div>
      <label class="pu-marke">Name und Klasse<input v-model="daten.name" class="pu-feld" type="text" maxlength="80" /></label>
      <label class="pu-marke">Projekt<input v-model="daten.projekt" class="pu-feld" type="text" maxlength="120" /></label>
      <div role="group" aria-label="Wann arbeitest du?" class="pu-marke">
        <span>Wann arbeitest du?</span>
        <div class="wann">
          <button type="button" class="wann__knopf" :aria-pressed="daten.mittwoch" @click="daten.mittwoch = true">Mittwoch<span class="lang">nachmittag</span></button>
          <button type="button" class="wann__knopf" :aria-pressed="!daten.mittwoch" @click="daten.mittwoch = false">Donnerstag</button>
        </div>
      </div>
      <label class="pu-marke">Wo arbeitest du?<input v-model="daten.ort" class="pu-feld" type="text" maxlength="120" /></label>
      <label class="pu-marke">Woran arbeitest du?<input v-model="daten.arbeit" class="pu-feld" type="text" maxlength="200" /></label>
      <span class="pu-hilfe" role="status">{{ statusText }}</span>
    </div>
    <div class="felder">
      <PuZeilenBlatt titel="Lehrausgang" :zeilen="zeilen" :unterschriften="UNTER" />
      <PuDruck><PuZeilenBlatt titel="Lehrausgang" :zeilen="zeilen" :unterschriften="UNTER" /></PuDruck>
    </div>
  </section>
</template>

<style scoped>
.felder { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.termin { display: flex; flex-direction: column; gap: 4px; padding: 16px 20px; border-radius: var(--stein-radius); background: color-mix(in srgb, var(--k3) 84%, #000); font-size: 18px; font-weight: 600; }
.termin strong { font-size: 23px; line-height: 1.25; }
.wann { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding-bottom: 5px; }
.wann__knopf { min-height: 52px; padding: 6px 10px; border: 0; border-radius: var(--stein-radius); background: var(--pu-chip); box-shadow: 0 5px 0 var(--pu-chip-kante); color: var(--farbe-text-hell); font-family: inherit; font-size: 18px; line-height: 1.2; font-weight: 700; cursor: pointer; }
.wann__knopf[aria-pressed='true'] { background: var(--k2); box-shadow: 0 5px 0 color-mix(in srgb, var(--k3) 55%, #000); }
.wann__knopf:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
@media (max-width: 760px) { .wann__knopf { font-size: 16px; } .lang { display: none; } }
</style>
