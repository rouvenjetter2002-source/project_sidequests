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
      <h3 class="lp__titel">Zahlen einsetzen</h3>
      <p class="lp__satz">Im Term steht <b>n</b> für eine Zahl. Du setzt die Zahl ein und rechnest.</p>
      <p class="lp__term"><span>3n+1</span><i>für</i><span>n = 6</span></p>
    </header>

    <section class="lp__teil" aria-label="So geht es">
      <h4 class="lp__h">So geht es</h4>
      <div class="lp__bild"><SchachtelBild :anzahl="3" :stifte="6" :lose="1" offen still klein /></div>
      <ol class="lp__schritte">
        <li><span class="lp__nr">1</span><p>3n heisst: 3 Schachteln mit je n Stiften. Für n steht 6.</p><b class="lp__rechnung">3 ⋅ 6</b></li>
        <li><span class="lp__nr">2</span><p>Rechne die Stifte in den Schachteln.</p><b class="lp__rechnung">3 ⋅ 6 = 18</b></li>
        <li><span class="lp__nr">3</span><p>Dazu kommt der einzelne Stift.</p><b class="lp__rechnung">18 + 1 = 19</b></li>
      </ol>
    </section>

    <section class="lp__achtung" aria-label="Pass auf">
      <h4 class="lp__h lp__h--rot">Pass auf</h4>
      <p><span class="lp__nein">3n ist bei n = 6 nicht 36.</span> <span class="lp__ja">3n heisst 3 ⋅ 6 = 18.</span> Das Malzeichen zwischen 3 und n schreibt man nur nicht hin.</p>
    </section>

    <section class="lp__probe" aria-label="Probier es selbst">
      <h4 class="lp__h">Probier es selbst</h4>
      <p class="lp__frage">Wie viel ist <b>2n+5</b> für <b>n = 4</b>?</p>
      <button v-if="!druck" type="button" class="lp__loesung" :aria-expanded="loesungOffen" @click="loesungOffen = !loesungOffen">{{ loesungOffen ? 'Lösung verbergen' : 'Lösung zeigen' }}</button>
      <p v-if="zeigeLoesung" class="lp__ergebnis">2 ⋅ 4 + 5 = 8 + 5 = <b>13</b></p>
    </section>

    <button v-if="!druck" type="button" class="lp__drucken" @click="emit('drucken')">Drucken</button>
  </article>
</template>

<style scoped>
.lp { display: grid; gap: var(--abstand-4); width: 100%; max-width: 680px; margin: 0 auto; padding: var(--abstand-5) var(--abstand-4); box-sizing: border-box; border-radius: var(--radius-gross); background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); box-shadow: var(--aufg-buehne-schatten); color: var(--aufg-frage-text); text-align: left; }
.lp__kopf { display: grid; justify-items: center; gap: var(--abstand-2); text-align: center; }
.lp__titel { margin: 0; font-size: 34px; line-height: 1.15; }
.lp__satz { margin: 0; max-width: 30em; font-size: 19px; line-height: 1.45; color: var(--aufg-text-klein); }
.lp__satz b { color: var(--aufg-gold-text); }
.lp__term { margin: var(--abstand-1) 0 0; display: flex; align-items: center; gap: 12px; font-size: 22px; font-weight: 700; }
.lp__term span { padding: 6px 18px; border-radius: var(--radius-rund); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-gold-rand); }
.lp__term i { font-style: normal; font-weight: 500; font-size: 17px; color: var(--aufg-text-klein); }
.lp__teil, .lp__achtung, .lp__probe { padding-top: var(--abstand-4); border-top: 1px solid var(--aufg-chip-rand); min-width: 0; }
.lp__h { margin: 0 0 var(--abstand-3); font-size: 15px; font-weight: 700; color: var(--aufg-gold-text); }
.lp__h--rot { color: var(--aufg-falsch); margin-bottom: var(--abstand-2); }
.lp__bild { display: flex; justify-content: center; margin-bottom: var(--abstand-3); }
.lp__schritte { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--abstand-3); }
.lp__schritte li { display: grid; grid-template-columns: 32px 1fr auto; gap: 14px; align-items: center; }
.lp__schritte p { margin: 0; font-size: 17px; line-height: 1.4; }
.lp__nr { width: 32px; height: 32px; border-radius: var(--radius-rund); display: grid; place-items: center; font-weight: 700; color: var(--farbe-kopf); background: linear-gradient(160deg, var(--aufg-chip-akzent), var(--farbe-akzent-dunkel)); }
.lp__rechnung { font-size: 20px; white-space: nowrap; }
.lp__achtung p { margin: 0; padding-left: var(--abstand-3); border-left: 4px solid var(--aufg-falsch); font-size: 17px; line-height: 1.5; }
.lp__nein { display: block; color: var(--aufg-falsch); font-weight: 700; }
.lp__ja { display: block; color: var(--aufg-richtig); font-weight: 700; }
.lp__frage { margin: 0 0 var(--abstand-2); font-size: 19px; }
.lp__loesung { min-height: 40px; padding: 0 16px; border-radius: 12px; border: 1px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-gold-text); font: inherit; font-size: 15px; font-weight: 700; }
.lp__ergebnis { margin: var(--abstand-2) 0 0; font-size: 19px; }
.lp__drucken { justify-self: center; min-height: 44px; padding: 0 22px; border-radius: 12px; border: 1px solid var(--aufg-chip-rand); background: transparent; color: var(--aufg-text-klein); font: inherit; font-size: 15px; font-weight: 700; }
@media (max-width: 520px) {
  .lp { padding: var(--abstand-4) var(--abstand-3); }
  .lp__titel { font-size: 28px; }
  .lp__schritte li { grid-template-columns: 32px 1fr; align-items: start; row-gap: 2px; }
  .lp__rechnung { grid-column: 2; }
}
@media print { .lp { max-width: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
