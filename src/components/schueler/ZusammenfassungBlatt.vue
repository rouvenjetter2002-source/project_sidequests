<script setup lang="ts">
/* Das Lernplakat «Figurenfolgen weiterführen und darstellen» (leicht): alles Wichtige auf einer Seite, mit einem grossen Beispiel.
   Wird am Ende der Grundlage gezeigt und bei «Zusammenfassungen» zum Nachschlagen. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { hoelzchenAnzahl } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

const props = defineProps<{ lernziel?: string }>()
/* Am Bildschirm ist nur ein Teil sichtbar (Pfeil-Tasten blättern), gedruckt steht alles auf einer A4-Seite */
const anzahl = computed(() => (props.lernziel === 'tv-figurenfolgen-term' ? 4 : 3))
const aktiv = ref(0)
const sichtbar = (k: number) => ({ 'zb__aus': aktiv.value !== k })
const blaettern = (d: number) => { aktiv.value = Math.max(0, Math.min(anzahl.value - 1, aktiv.value + d)) }
function taste(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { blaettern(1); e.preventDefault() }
  else if (e.key === 'ArrowLeft') { blaettern(-1); e.preventDefault() }
}
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
const drucken = () => window.print()
const tab = [1, 2, 3, 4, 5].map((n) => hoelzchenAnzahl('quadrate', n))
</script>

<template>
  <div class="zbw">
  <article v-if="lernziel === 'tv-figurenfolgen-term'" class="zb" aria-label="Zusammenfassung: Figurenfolgen mit einer Rechnung beschreiben">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Jede Figur besteht aus <b>Gruppen</b>. Dazu kommt <b>1 graues Hölzchen</b>.</p>
    </header>

    <section class="zb__beispiel" :class="sichtbar(0)" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, gruppen: true, anzahl: false }" />
      <div class="zb__regel">Figur 3: <b>3</b> Gruppen mit je <b>3</b> Hölzchen, dazu 1 graues.</div>
    </section>

    <section class="zb__breit" :class="sichtbar(1)">
      <div class="zb__nr">1</div>
      <h3>Die Rechnung für Figur 4</h3>
      <HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :gruppen="true" />
      <div class="zb__teile" aria-label="Rechnung 3 ⋅ 4 + 1">
        <span class="zb__teil"><b>3</b><small>je Gruppe</small></span>
        <span class="zb__op">⋅</span>
        <span class="zb__teil"><b>4</b><small>Gruppen</small></span>
        <span class="zb__op">+</span>
        <span class="zb__teil zb__teil--grau"><b>1</b><small>grau</small></span>
      </div>
      <p class="zb__rechnung">3 ⋅ 4 + 1 = 12 + 1 = <b>13</b></p>
    </section>

    <section class="zb__breit" :class="[sichtbar(2), 'zb__voll']">
      <div class="zb__nr">2</div>
      <h3>Tabelle mit Rechnung</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" :rechnung="true" />
    </section>

    <section class="zb__breit" :class="sichtbar(3)">
      <div class="zb__nr">3</div>
      <h3>Der Term</h3>
      <p class="zb__rechnung"><b>3n+1</b></p>
      <p class="zb__text">n ist die Nummer der Figur. Figur 5: 3 ⋅ 5 + 1 = <b>16</b></p>
    </section>
  </article>

  <article v-else class="zb" aria-label="Zusammenfassung: Figurenfolgen weiterführen und darstellen">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Von Figur zu Figur kommt <b>immer gleich viel</b> dazu.</p>
    </header>

    <section class="zb__beispiel" :class="sichtbar(0)" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, plus: 3, anzahl: true }" />
      <div class="zb__regel">Hier kommen immer <b>3</b> Hölzchen dazu.</div>
    </section>

    <section class="zb__breit" :class="sichtbar(1)">
      <div class="zb__nr">1</div>
      <h3>Die nächste Figur</h3>
      <div class="zb__schritt">
        <div class="zb__fig"><b>10 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="3" :skala="0.8" /><small>Figur 3</small></div>
        <span class="zb__plus zb__plus--gross">+3</span>
        <div class="zb__fig"><b>13 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :hell="4" /><small>Figur 4</small></div>
      </div>
      <p class="zb__rechnung">10 + 3 = <b>13</b></p>
    </section>

    <section class="zb__breit" :class="[sichtbar(2), 'zb__voll']">
      <div class="zb__nr">2</div>
      <h3>Tabelle</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" />
    </section>

  </article>

  <nav class="zb__nav zb__keindruck" aria-label="Zusammenfassung durchblättern">
    <button type="button" class="zb__pfeil" :disabled="aktiv === 0" aria-label="Vorheriger Teil" @click="blaettern(-1)">←</button>
    <span class="zb__punkte" aria-hidden="true"><i v-for="k in anzahl" :key="k" :class="{ 'zb__punkt--jetzt': k - 1 === aktiv }" /></span>
    <button type="button" class="zb__pfeil" :disabled="aktiv === anzahl - 1" aria-label="Nächster Teil" @click="blaettern(1)">→</button>
    <button type="button" class="zb__drucken" @click="drucken">Drucken</button>
  </nav>
  </div>
</template>

<style scoped>
.zb { display: grid; gap: var(--abstand-4); width: 100%; max-width: 820px; margin: 0 auto; text-align: center; padding: var(--abstand-4); border-radius: var(--radius-gross); background: var(--aufg-karte); border: 2px solid var(--aufg-gold-rand); box-shadow: var(--aufg-buehne-schatten); }
.zb__titel { display: grid; gap: 6px; justify-items: center; }
.zb__klein { font-size: 14px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--aufg-gold-text); }
.zb__merke { margin: 0; font-size: 26px; font-weight: 700; line-height: 1.25; color: var(--aufg-frage-text); }
.zb__merke b { color: var(--aufg-gold-text); }
.zb__beispiel { display: grid; justify-items: center; gap: var(--abstand-3); padding: var(--abstand-4) var(--abstand-3); border-radius: var(--radius-gross); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); min-width: 0; }
.zb__regel { padding: 6px 18px; border-radius: var(--radius-rund); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-frage-text); font-size: 18px; font-weight: 700; }
.zb__regel b { color: var(--aufg-gold-text); }
.zb__raster { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: var(--abstand-3); }
.zb__feld, .zb__breit { display: grid; justify-items: center; align-content: start; gap: var(--abstand-2); padding: var(--abstand-3); border-radius: var(--radius); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); min-width: 0; }
.zb h3 { margin: 0; font-size: 18px; color: var(--aufg-frage-text); }
.zb__nr { width: 30px; height: 30px; border-radius: var(--radius-rund); display: grid; place-items: center; font-weight: 700; color: var(--farbe-kopf); background: linear-gradient(160deg, var(--aufg-chip-akzent), var(--farbe-akzent-dunkel)); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.3); }
.zb__rechnung { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.4; color: var(--aufg-frage-text); }
.zb__rechnung b { color: var(--aufg-chip-akzent); }
.zb__text { margin: 0; font-size: 15px; line-height: 1.4; color: var(--aufg-text-klein); }
@media (max-width: 700px) { .zb { padding: var(--abstand-3); } .zb__merke { font-size: 22px; } }
.zb__kette { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 6px; }
.zb__zahl { display: grid; justify-items: center; gap: 2px; min-width: 64px; padding: 8px 6px; border-radius: var(--radius); background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); }
.zb__zahl b { font-size: 22px; color: var(--aufg-frage-text); }
.zb__zahl small { font-size: 12px; color: var(--aufg-text-klein); }
.zb__zahl--ziel { border: 2px solid var(--aufg-gold-rand); }
.zb__zahl--ziel b { color: var(--aufg-gold-text); }
.zb__plus { font-size: 15px; font-weight: 700; color: var(--aufg-gold-text); }
.zb__text b { color: var(--aufg-gold-text); }
.zb__ja { color: var(--aufg-richtig) !important; }
.zb__nein { color: var(--aufg-falsch) !important; }
.zb__schritt { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px 20px; }
.zb__fig { display: grid; justify-items: center; gap: 6px; }
.zb__fig b { font-size: 18px; color: var(--aufg-gold-text); }
.zb__fig small { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); }
.zb__plus--gross { font-size: 24px; }
.zb__teile { display: flex; flex-wrap: nowrap; justify-content: center; align-items: stretch; gap: 6px; width: 100%; }
.zb__teil { display: grid; justify-items: center; gap: 2px; flex: 1 1 0; min-width: 0; max-width: 130px; align-content: start; padding: 8px 4px; border-radius: var(--radius); background: var(--aufg-karte); border: 2px solid var(--aufg-gold-rand); }
.zb__teil b { font-size: 24px; color: var(--aufg-gold-text); }
.zb__teil small { font-size: 12px; line-height: 1.2; color: var(--aufg-text-klein); }
.zb__teil--grau { border-color: var(--aufg-chip-rand); }
.zb__teil--grau b { color: var(--aufg-frage-text); }
.zb__op { align-self: center; flex: none; font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.zb__schritte { margin: 0; padding-left: 22px; text-align: left; display: grid; gap: 4px; font-size: 15px; line-height: 1.4; color: var(--aufg-text-klein); }
.zb__schritte b { color: var(--aufg-gold-text); }
.zbw { display: grid; gap: var(--abstand-3); width: 100%; }
.zb__aus { display: none; }
.zb__nav { display: flex; justify-content: center; align-items: center; gap: var(--abstand-3); }
.zb__pfeil { width: 56px; height: 48px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 700; cursor: pointer; }
.zb__pfeil:disabled { opacity: 0.35; cursor: default; }
.zb__punkte { display: inline-flex; gap: 8px; }
.zb__punkte i { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-chip-rand); }
.zb__punkte i.zb__punkt--jetzt { background: var(--aufg-gold-text); }
.zb__drucken { margin-left: var(--abstand-3); height: 48px; padding: 0 18px; border-radius: 12px; border: 2px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-gold-text); font: inherit; font-size: 16px; font-weight: 700; cursor: pointer; }
</style>

<style>
/* Drucken: nur die Zusammenfassung, alle Teile auf einer A4-Seite */
@media print {
  @page { size: A4; margin: 8mm; }
  html, body { background: #fff !important; }
  body * { visibility: hidden; }
  .zbw, .zbw * { visibility: visible; }
  .zbw { position: fixed; left: 0; right: 0; top: 0; width: auto; }
  .zb__keindruck { display: none !important; }
  /* Papierfreundlich: dunkle Farben werden hell (und umgekehrt), die Farbtöne bleiben */
  .zb { max-width: none; margin: 0; gap: 8px; padding: 10px; box-shadow: none; grid-template-columns: 1fr 1fr; filter: invert(1) hue-rotate(180deg); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .zb .zb__aus { display: grid !important; }
  .zb__titel, .zb__beispiel, .zb__voll { grid-column: 1 / -1; }
}
</style>
