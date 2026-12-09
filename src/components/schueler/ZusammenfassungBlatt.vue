<script setup lang="ts">
/* Das Lernplakat «Figurenfolgen weiterführen und darstellen» (leicht): alles Wichtige auf einer Seite, mit einem grossen Beispiel.
   Wird am Ende der Grundlage gezeigt und bei «Zusammenfassungen» zum Nachschlagen. */
import { hoelzchenAnzahl } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

defineProps<{ lernziel?: string }>()
const tab = [1, 2, 3, 4, 5].map((n) => hoelzchenAnzahl('quadrate', n))
</script>

<template>
  <article v-if="lernziel === 'tv-figurenfolgen-term'" class="zb" aria-label="Zusammenfassung: Figurenfolgen mit einer Rechnung beschreiben">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Jede Figur besteht aus <b>Gruppen</b>. Dazu kommt <b>1 graues Hölzchen</b>.</p>
    </header>

    <section class="zb__beispiel" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, gruppen: true, anzahl: false }" />
      <div class="zb__regel">Figur 3: <b>3</b> Gruppen mit je <b>3</b> Hölzchen, dazu 1 graues.</div>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">1</div>
      <h3>So liest du die Rechnung</h3>
      <HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :gruppen="true" />
      <div class="zb__teile" aria-label="Rechnung 3 mal 4 plus 1">
        <span class="zb__teil"><b>3</b><small>je Gruppe</small></span>
        <span class="zb__op">·</span>
        <span class="zb__teil"><b>4</b><small>Gruppen</small></span>
        <span class="zb__op">+</span>
        <span class="zb__teil zb__teil--grau"><b>1</b><small>grau</small></span>
      </div>
      <p class="zb__text">Lies die Rechnung so: «3 Hölzchen je Gruppe, mal 4 Gruppen, plus 1 graues». <b>3 mal 4</b> sind 12. Dazu kommt das graue Hölzchen: 12 + 1 = <b>13</b>.</p>
      <p class="zb__text">Wie bei 4 Schachteln mit je 3 Stiften und 1 Stift extra.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">2</div>
      <h3>Eine Figur weit weg: nichts legen, nur rechnen</h3>
      <p class="zb__text">Frage dich zwei Dinge:</p>
      <ol class="zb__schritte">
        <li>Wie viele Hölzchen hat <b>eine Gruppe</b>? Hier: 3.</li>
        <li>Wie viele <b>Gruppen</b> hat die Figur? Figur 6 hat 6 Gruppen.</li>
      </ol>
      <p class="zb__rechnung">3 · 6 + 1 = 18 + 1 = <b>19</b></p>
      <p class="zb__text">Die Nummer der Figur ist die Zahl der Gruppen. Rechne zuerst das Mal, dann + 1.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">3</div>
      <h3>Stimmt das? «Figur 5 hat 3 · 5 = 15 Hölzchen.»</h3>
      <p class="zb__text">Rechne selber und vergleiche:</p>
      <p class="zb__rechnung">3 · 5 + 1 = 15 + 1 = <b>16</b></p>
      <p class="zb__text">Es sind 16, nicht 15. Die Aussage ist <b class="zb__nein">falsch</b>. In der Aussage fehlt das graue Hölzchen.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">4</div>
      <h3>Tabelle mit Rechnung</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" :rechnung="true" />
      <p class="zb__text">Rechne jede Rechnung aus. Das Ergebnis schreibst du unter die Figur.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">5</div>
      <h3>Der Term für jede Figur</h3>
      <p class="zb__text">Eine Gruppe hat 3 Hölzchen. Es sind n Gruppen, dazu kommt 1 graues Hölzchen.</p>
      <p class="zb__rechnung"><b>3n+1</b></p>
      <p class="zb__text">In Worten: Hölzchen pro Gruppe, mal Nummer der Figur, plus 1.</p>
      <p class="zb__text">Für n setzt du die Nummer der Figur ein. Bei Figur 5: 3 · 5 + 1 = <b>16</b>.</p>
    </section>
  </article>

  <article v-else class="zb" aria-label="Zusammenfassung: Figurenfolgen weiterführen und darstellen">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Von Figur zu Figur kommt <b>immer gleich viel</b> dazu.</p>
    </header>

    <section class="zb__beispiel" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, plus: 3, anzahl: true }" />
      <div class="zb__regel">Hier kommen immer <b>3</b> Hölzchen dazu.</div>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">1</div>
      <h3>Die nächste Figur</h3>
      <div class="zb__schritt">
        <div class="zb__fig"><b>10 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="3" :skala="0.8" /><small>Figur 3</small></div>
        <span class="zb__plus zb__plus--gross">+3</span>
        <div class="zb__fig"><b>13 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :hell="4" /><small>Figur 4</small></div>
      </div>
      <p class="zb__text">Du nimmst die Zahl der Figur davor: <b>10</b>. Dazu kommen die neuen Hölzchen: <b>+3</b>.</p>
      <p class="zb__rechnung">10 + 3 = <b>13</b></p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">2</div>
      <h3>Eine Figur weit weg: Wie viele Hölzchen hat Figur 6?</h3>
      <p class="zb__text">Du musst nicht alle Figuren legen. Gehe Schritt für Schritt von Figur 3 aus. Jeder Schritt ist +3.</p>
      <div class="zb__kette">
        <template v-for="(n, k) in [3, 4, 5, 6]" :key="n">
          <span v-if="k > 0" class="zb__plus">+3</span>
          <span class="zb__zahl" :class="{ 'zb__zahl--ziel': n === 6 }"><b>{{ hoelzchenAnzahl('quadrate', n) }}</b><small>Figur {{ n }}</small></span>
        </template>
      </div>
      <p class="zb__text">Du hast 3 Schritte gemacht. Figur 6 hat <b>19 Hölzchen</b>.</p>
      <p class="zb__text">Eine Abkürzung für später: 3 Schritte mit je +3 sind 9. Dann 10 + 9 = 19.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">3</div>
      <h3>Stimmt das? «Figur 5 hat 16 Hölzchen.»</h3>
      <p class="zb__text">Rechne selber, bis du bei Figur 5 bist, und vergleiche:</p>
      <div class="zb__kette">
        <template v-for="(n, k) in [3, 4, 5]" :key="n">
          <span v-if="k > 0" class="zb__plus">+3</span>
          <span class="zb__zahl" :class="{ 'zb__zahl--ziel': n === 5 }"><b>{{ hoelzchenAnzahl('quadrate', n) }}</b><small>Figur {{ n }}</small></span>
        </template>
      </div>
      <p class="zb__text">Du hast 16 gerechnet. In der Aussage steht auch 16. Gleich: <b class="zb__ja">Ja</b></p>
      <p class="zb__text">Würde dort 15 stehen, wäre es nicht gleich: <b class="zb__nein">Nein</b>.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">4</div>
      <h3>Tabelle</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" />
      <p class="zb__text">Von Zahl zu Zahl kommt immer +3 dazu. Eine Zahl fehlt? Nimm die Zahl links davon und rechne +3.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">5</div>
      <h3>Auch ohne Bilder</h3>
      <div class="zb__kette">
        <template v-for="(w, k) in [3, 6, 9]" :key="w">
          <span v-if="k > 0" class="zb__plus">+3</span>
          <span class="zb__zahl"><b>{{ w }}</b><small>Figur {{ k + 1 }}</small></span>
        </template>
      </div>
      <p class="zb__text">Eine Zahlenfolge funktioniert gleich: Wie viel kommt dazu? Dann rechnest du weiter.</p>
    </section>

  </article>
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
</style>
