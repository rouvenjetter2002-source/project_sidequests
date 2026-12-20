<script setup lang="ts">
/* Lernplakat «Zahlen einsetzen» (Muster für alle Plakate): eine Seite, kein Blättern.
   Aufbau immer gleich: Titel, Merke dir, So geht es (mit Bild), Pass auf (häufigster Fehler), Probier es selbst. */
import { computed, ref } from 'vue'
import SchachtelBild from './SchachtelBild.vue'

const props = defineProps<{ druck?: boolean }>()
const emit = defineEmits<{ drucken: [] }>()
const loesungOffen = ref(false)
const zeigeLoesung = computed(() => loesungOffen.value || !!props.druck)
</script>

<template>
  <article class="lp" :class="{ 'lp--druck': druck }" aria-label="Lernplakat: Zahlen einsetzen">
    <header class="lp__kopf">
      <p class="lp__klein">Lernplakat</p>
      <h3 class="lp__titel">Zahlen einsetzen</h3>
    </header>

    <section class="lp__merke">
      <p class="lp__klein">Merke dir</p>
      <p class="lp__satz">Im Term steht <b>n</b> für eine Zahl. Du setzt die Zahl für n ein und rechnest.</p>
      <p class="lp__term"><span>3n+1</span> mit <span>n = 6</span></p>
    </section>

    <section class="lp__geht">
      <p class="lp__klein">So geht es</p>
      <div class="lp__bild"><SchachtelBild :anzahl="3" :stifte="6" :lose="1" offen still /></div>
      <p class="lp__unter">3 Schachteln mit je n Stiften und 1 einzelner Stift</p>
      <ol class="lp__schritte">
        <li><span class="lp__nr">1</span><p><b>3n</b> heisst: 3 Schachteln mit je n Stiften. Für n steht 6, also <b>3 ⋅ 6</b>.</p></li>
        <li><span class="lp__nr">2</span><p>Rechne die Stifte in den Schachteln: <b>3 ⋅ 6 = 18</b>.</p></li>
        <li><span class="lp__nr">3</span><p>Dazu kommt der einzelne Stift: <b>18 + 1 = 19</b>.</p></li>
      </ol>
    </section>

    <section class="lp__achtung">
      <p class="lp__klein lp__klein--rot">Pass auf</p>
      <p class="lp__nein"><b>3n</b> ist bei n = 6 nicht 36.</p>
      <p class="lp__ja">Richtig: 3n heisst <b>3 ⋅ 6 = 18</b>. Das Malzeichen zwischen 3 und n schreibt man nur nicht hin.</p>
    </section>

    <section class="lp__probe">
      <p class="lp__klein">Probier es selbst</p>
      <p class="lp__frage">Wie viel ist <b>2n+5</b> für <b>n = 4</b>?</p>
      <button v-if="!druck" type="button" class="lp__loesung" :aria-expanded="loesungOffen" @click="loesungOffen = !loesungOffen">{{ loesungOffen ? 'Lösung verbergen' : 'Lösung zeigen' }}</button>
      <p v-if="zeigeLoesung" class="lp__ergebnis">2 ⋅ 4 + 5 = 8 + 5 = <b>13</b></p>
    </section>

    <button v-if="!druck" type="button" class="lp__drucken" @click="emit('drucken')">Drucken</button>
  </article>
</template>

<style scoped>
.lp { display: grid; gap: var(--abstand-3); width: 100%; max-width: 820px; margin: 0 auto; padding: var(--abstand-4); box-sizing: border-box; border-radius: var(--radius-gross); background: var(--aufg-karte); border: 2px solid var(--aufg-gold-rand); box-shadow: var(--aufg-buehne-schatten); color: var(--aufg-frage-text); text-align: left; }
.lp__kopf { text-align: center; }
.lp__titel { margin: 0; font-size: 32px; line-height: 1.15; }
.lp__klein { margin: 0 0 6px; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-gold-text); }
.lp__klein--rot { color: var(--aufg-falsch); }
.lp__merke, .lp__geht, .lp__achtung, .lp__probe { padding: var(--abstand-3); border-radius: var(--radius-gross); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); min-width: 0; }
.lp__merke { text-align: center; }
.lp__satz { margin: 0 0 var(--abstand-2); font-size: 22px; font-weight: 700; line-height: 1.3; }
.lp__term { margin: 0; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px; font-size: 20px; font-weight: 700; }
.lp__term span { padding: 6px 18px; border-radius: var(--radius-rund); border: 2px solid var(--aufg-gold-rand); }
.lp__bild { display: flex; justify-content: center; }
.lp__unter { margin: 4px 0 var(--abstand-3); text-align: center; font-size: 14px; color: var(--aufg-text-klein); }
.lp__schritte { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--abstand-2); }
.lp__schritte li { display: grid; grid-template-columns: 32px 1fr; gap: 12px; align-items: center; }
.lp__schritte p { margin: 0; font-size: 18px; line-height: 1.4; }
.lp__nr { width: 32px; height: 32px; border-radius: var(--radius-rund); display: grid; place-items: center; font-weight: 700; color: var(--farbe-kopf); background: linear-gradient(160deg, var(--aufg-chip-akzent), var(--farbe-akzent-dunkel)); }
.lp__achtung { border-color: var(--aufg-falsch); }
.lp__nein, .lp__ja { margin: 0 0 6px; font-size: 18px; line-height: 1.4; }
.lp__nein { color: var(--aufg-falsch); }
.lp__ja { color: var(--aufg-richtig); }
.lp__frage { margin: 0 0 var(--abstand-2); font-size: 20px; }
.lp__loesung { min-height: 40px; padding: 0 14px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-gold-text); font: inherit; font-size: 15px; font-weight: 700; }
.lp__ergebnis { margin: var(--abstand-2) 0 0; font-size: 18px; }
.lp__drucken { justify-self: center; min-height: 48px; padding: 0 22px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-gold-text); font: inherit; font-size: 16px; font-weight: 700; }
/* Computer: Merksatz und Beispiel nebeneinander, Fehler und Selbsttest nebeneinander */
@media (min-width: 760px) {
  .lp { grid-template-columns: 1fr 1fr; }
  .lp__kopf, .lp__merke, .lp__geht, .lp__drucken { grid-column: 1 / -1; }
}
@media print { .lp { -webkit-print-color-adjust: exact; print-color-adjust: exact; max-width: none; } }
</style>
