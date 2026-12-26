<script setup lang="ts">
/* Das Formular der Projektanmeldung mit Satzanfängen, Lernvereinbarung und «Einreichen» */
import { computed, nextTick, ref } from 'vue'
import { anmeldungFehlt, freieSaetze, PRODUKTE, satzanfaenge, satzEinfuegen, vereinbarungFuer, type SatzFeld } from '../../api'
import { useProjektBlatt } from '../../composables/projektBlatt'
import PuRegeln from './PuRegeln.vue'
import PuReihe from './PuReihe.vue'

const { daten, blatt, statusText, fehler, einreichen, projekt } = useProjektBlatt('anmeldung', { art: '', titel: '', kurz: '', ziel: '', schritte: '', risiken: '', einverstanden: false })
const saetze = (n: SatzFeld) => satzanfaenge(daten.art, n)
const frei = (n: SatzFeld) => freieSaetze(saetze(n), daten[n])
async function einfuegen(n: SatzFeld, satz: string) {
  daten[n] = satzEinfuegen(saetze(n), daten[n], satz)
  if (!satz.includes('…')) return
  await nextTick()
  const feld = document.getElementById(`pu-${n}`) as HTMLTextAreaElement | null
  feld?.focus()
  feld?.setSelectionRange(feld.value.length, feld.value.length)
}
const wer = computed(() => [projekt.value.name, projekt.value.klasse].filter(Boolean).join(', '))
const versucht = ref(false)
const laeuft = ref(false)
const fehlt = computed(() => (versucht.value ? anmeldungFehlt(daten) || fehler.value : ''))
async function senden() {
  versucht.value = true
  fehler.value = ''
  if (laeuft.value || anmeldungFehlt(daten)) return
  laeuft.value = true
  await einreichen()
  laeuft.value = false
}
</script>

<template>
  <div class="pu-stapel">
    <div v-if="blatt?.stand === 'zurueck'" class="pu-warnung" role="status"><strong>Bitte überarbeiten</strong><span>{{ blatt.rueckmeldung }}</span></div>
    <section class="pu-tafel pu-tafel--formular">
      <div class="pu-formkopf"><h2>Meine Anmeldung</h2><span class="pu-hilfe">{{ wer }}</span></div>
      <PuReihe titel="Was machst du?">
        <div role="group" aria-label="Produkt" class="pu-chips"><button v-for="(_, t) in PRODUKTE" :key="t" type="button" class="pu-chip" :aria-pressed="daten.art === t" @click="daten.art = String(t)">{{ t }}</button></div>
      </PuReihe>
      <PuReihe titel="Projekttitel" fuer="pu-titel"><input id="pu-titel" v-model="daten.titel" class="pu-feld" type="text" maxlength="120" /></PuReihe>
      <PuReihe titel="Kurzbeschrieb" hilfe="Erzähl in zwei bis drei Sätzen, was du vorhast." fuer="pu-kurz">
        <div v-if="frei('kurz').length" role="group" aria-label="Satzanfänge" class="pu-chips"><button v-for="s in frei('kurz')" :key="s" type="button" class="pu-chip pu-chip--satz" @click="einfuegen('kurz', s)">{{ s }}</button></div>
        <textarea id="pu-kurz" v-model="daten.kurz" class="pu-feld" rows="4" maxlength="3000" />
      </PuReihe>
      <PuReihe titel="Projektziel" hilfe="Auf was willst du besonders achten? Schreib es so, dass man es am Schluss überprüfen kann." fuer="pu-ziel">
        <div v-if="frei('ziel').length" role="group" aria-label="Vorschläge" class="pu-chips"><button v-for="s in frei('ziel')" :key="s" type="button" class="pu-chip pu-chip--satz" @click="einfuegen('ziel', s)">{{ s }}</button></div>
        <textarea id="pu-ziel" v-model="daten.ziel" class="pu-feld" rows="3" maxlength="1000" />
      </PuReihe>
      <PuReihe titel="Arbeitsschritte" hilfe="Was musst du alles machen? Stichworte reichen." fuer="pu-schritte"><textarea id="pu-schritte" v-model="daten.schritte" class="pu-feld" rows="5" maxlength="3000" /></PuReihe>
      <PuReihe titel="Risiken und Unsicherheiten" hilfe="Wo bist du noch unsicher?" fuer="pu-risiken">
        <div v-if="frei('risiken').length" role="group" aria-label="Satzanfänge" class="pu-chips"><button v-for="s in frei('risiken')" :key="s" type="button" class="pu-chip pu-chip--satz" @click="einfuegen('risiken', s)">{{ s }}</button></div>
        <textarea id="pu-risiken" v-model="daten.risiken" class="pu-feld" rows="3" maxlength="3000" />
      </PuReihe>
    </section>
    <PuRegeln titel="Lernvereinbarung" :regeln="vereinbarungFuer(daten.art)" />
    <section class="pu-tafel">
      <button type="button" role="checkbox" :aria-checked="daten.einverstanden" class="pu-haken" @click="daten.einverstanden = !daten.einverstanden"><span aria-hidden="true">{{ daten.einverstanden ? '✓' : '' }}</span><span>Ich habe die Lernvereinbarung gelesen und halte mich daran.</span></button>
      <div class="pu-senden">
        <button type="button" class="stein-knopf" :disabled="laeuft" @click="senden">Einreichen</button>
        <span class="pu-hilfe" role="status">{{ statusText }}</span>
        <p v-if="fehlt" class="pu-fehlt" role="alert">{{ fehlt }}</p>
      </div>
    </section>
  </div>
</template>
