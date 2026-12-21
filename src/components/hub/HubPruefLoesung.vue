<script setup lang="ts">
/* Aufgaben-Prüfer, rechte Spalte: Lösung, was das Kind zu jeder Antwort liest, und die Hinweise */
import { computed } from 'vue'
import type { Aufgabe, AufgabeTeil } from '../../api'

const props = defineProps<{ aufgabe: Aufgabe }>()
const a = computed(() => props.aufgabe)

/** Auswahlaufgaben: Es gibt mehrere Antworten, und das Kind tippt nichts selbst ein */
const istAuswahl = computed(() => {
  const x = a.value
  return x.antworten.length > 1 && !x.teile && !x.zahl && !x.eingabe && !x.eingabe2 && !x.freieZahl && !x.eigeneArt && !x.faerben && !x.strahl && !x.ordnen && !x.legen
})
/** Bruch «{3|4}» als 3/4 lesen */
const klar = (t: string | undefined) => (t ?? '').replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

function teilLoesung(teil: AufgabeTeil): string | undefined {
  if (teil.art === 'wahl') return teil.antworten?.[Number(teil.richtig)]
  if (teil.art === 'karten') return teil.richtig.split(',').map((i) => teil.karten?.[Number(i)]).join(' und ')
  return teil.richtig
}
</script>

<template>
  <div class="loesung">
    <template v-if="istAuswahl">
      <h3>Das liest das Kind</h3>
      <ul>
        <li v-for="(x, i) in a.antworten" :key="i" class="antwort">
          <span :class="i === a.richtig ? 'gut' : 'schlecht'" :aria-label="i === a.richtig ? 'richtig' : 'falsch'">{{ i === a.richtig ? '✓' : '✗' }}</span>
          <div>
            <img v-if="x.svg" class="bild" :src="svgUrl(x.svg)" :alt="x.alt ?? ''" />
            <strong v-if="x.text">{{ klar(x.text) }}</strong>
            <p v-if="x.feedback">{{ klar(x.feedback) }}</p>
          </div>
        </li>
      </ul>
    </template>

    <template v-else>
      <h3>Lösung</h3>
      <ol v-if="a.teile" class="teile">
        <li v-for="(t, i) in a.teile.teile" :key="i">
          <p>{{ klar(t.frage) }}</p>
          <p v-if="t.text">{{ klar(t.text.replace(/\{\d+\}/g, '□')) }}</p>
          <p class="gut">✓ {{ klar(teilLoesung(t)) }}</p>
        </li>
      </ol>
      <p v-else-if="a.strahl?.skala" class="gut">✓ {{ a.strahl.skala.start + a.strahl.z * a.strahl.skala.schritt }}</p>
      <template v-else-if="a.zahl">
        <p v-if="a.zahl.rechnung">{{ a.zahl.rechnung.vor }} □ {{ a.zahl.rechnung.nach }}</p>
        <p class="gut">✓ {{ a.zahl.term?.richtig ?? a.zahl.wert }}</p>
        <p v-if="a.zahl.weg">{{ klar(a.zahl.weg) }}</p>
      </template>
      <template v-else>
        <p class="gut">✓ {{ klar(a.antworten[a.richtig]?.text) }}</p>
        <p v-if="a.spiel && a.antworten[a.richtig]?.feedback">{{ klar(a.antworten[a.richtig]?.feedback) }}</p>
      </template>

      <template v-if="a.zahl?.fehler?.length">
        <h3>Tipp bei typischen Fehlern</h3>
        <ul>
          <li v-for="f in a.zahl.fehler" :key="f.wert" class="antwort">
            <span class="schlecht" aria-label="falsch">✗</span>
            <div>
              <strong>{{ f.wert }}</strong>
              <p>{{ klar(f.text) }}</p>
            </div>
          </li>
        </ul>
      </template>
    </template>

    <template v-if="a.hinweise.length">
      <h3>Hinweise</h3>
      <ol class="hinweise">
        <li v-for="(h, i) in a.hinweise" :key="i">{{ klar(h) }}</li>
      </ol>
    </template>
  </div>
</template>

<style scoped>
.loesung {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  font-size: var(--text-klein);
  overflow-wrap: anywhere;
}

h3 {
  margin: var(--abstand-2) 0 0;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

h3:first-child {
  margin-top: 0;
}

p,
ul,
ol {
  margin: 0;
}

ul {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  padding: 0;
  list-style: none;
}

.hinweise,
.teile {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  padding-left: var(--abstand-4);
}

.antwort {
  display: flex;
  gap: var(--abstand-2);
}

.antwort p {
  color: var(--farbe-text-leise);
}

.bild {
  display: block;
  max-width: 100%;
  max-height: 5rem;
  border-radius: var(--radius-klein);
  background: var(--farbe-text);
}

.gut {
  color: var(--farbe-ok);
  font-weight: var(--gewicht-halbfett);
}

.schlecht {
  color: var(--farbe-fehler);
}
</style>
