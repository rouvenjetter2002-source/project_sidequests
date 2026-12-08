<script setup lang="ts">
/* Das Lernblatt «Figurenfolgen weiterführen und darstellen» (leicht): alles Wichtige mit Bildern auf einen Blick.
   Wird am Ende der Grundlage gezeigt und bei «Zusammenfassungen» zum Nachschlagen. */
import { hoelzchenAnzahl } from '../../api/hoelzchen'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

const tab = [1, 2, 3, 4, 5].map((n) => hoelzchenAnzahl('quadrate', n))
</script>

<template>
  <article class="zb" aria-label="Zusammenfassung: Figurenfolgen weiterführen und darstellen">
    <p class="zb__merke"><span class="zb__merke-zeichen" aria-hidden="true">★</span> Bei einer Figurenfolge kommt von Figur zu Figur <b>immer gleich viel</b> dazu.</p>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">1</span><h3>Das ist eine Figurenfolge</h3></header>
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, anzahl: true }" />
      <p class="zb__text">Jede Figur ist ein bisschen grösser als die davor.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">2</span><h3>Was kommt dazu?</h3></header>
      <HoelzchenReihe :folge="{ form: 'dreiecke', bis: 3, hell: 3, plus: 2, anzahl: true }" />
      <p class="zb__text">Die leuchtenden Hölzchen sind neu. Es sind <b>immer 2</b>.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">3</span><h3>Die nächste Figur</h3></header>
      <HoelzchenReihe :folge="{ form: 'sechsecke', bis: 3, plus: 5, gesucht: 4, anzahl: true }" />
      <p class="zb__rechnung">16 + 5 = <b>21</b></p>
      <p class="zb__text">Hölzchen der letzten Figur plus das, was dazukommt.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">4</span><h3>Eine weit entfernte Figur</h3></header>
      <HoelzchenReihe :folge="{ form: 'dreiecke', bis: 3, plus: 2, gesucht: 10, anzahl: true }" />
      <p class="zb__rechnung">2 · 10 + 1 = <b>21</b></p>
      <p class="zb__text">Du musst nicht alles legen. Das Dazukommende mal die Nummer der Figur, plus die Hölzchen vom Anfang.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">5</span><h3>Die Tabelle</h3></header>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" />
      <p class="zb__text">Von Zahl zu Zahl kommt immer gleich viel dazu. So füllst du Lücken aus.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">6</span><h3>Stimmt das? Und rückwärts</h3></header>
      <div class="zb__paar">
        <div class="zb__box">
          <div class="zb__frage">Stimmt das? Figur 6 hat 19 Hölzchen.</div>
          <p class="zb__rechnung">3 · 6 + 1 = 19</p>
          <div class="zb__ja">Ja, das stimmt</div>
        </div>
        <div class="zb__box">
          <div class="zb__frage">Welche Figur hat 22 Hölzchen?</div>
          <p class="zb__rechnung">22 − 1 = 21<br />21 : 3 = 7</p>
          <div class="zb__ja">Figur 7</div>
        </div>
      </div>
      <p class="zb__text">Zum Prüfen rechnest du die Figur aus. Rückwärts: erst 1 abziehen, dann durch das Dazukommende teilen.</p>
    </section>

    <section class="zb__karte">
      <header class="zb__kopf"><span class="zb__nr">7</span><h3>Auch nur mit Zahlen</h3></header>
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 0, werte: [5, 8, 11, 14], plus: 3, gesucht: 10 }" />
      <p class="zb__rechnung">3 · 10 + 2 = <b>32</b></p>
      <p class="zb__text">Schau, wie viel dazukommt, und rechne weiter. Das geht auch ohne Bilder.</p>
    </section>
  </article>
</template>

<style scoped>
.zb { display: grid; gap: var(--abstand-4); width: 100%; max-width: 760px; margin: 0 auto; text-align: center; }
.zb__merke { margin: 0; padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius-gross); background: linear-gradient(160deg, var(--aufg-gold-flaeche, var(--aufg-chip-flaeche)), var(--aufg-chip-flaeche)); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-frage-text); font-size: 20px; line-height: 1.4; box-shadow: var(--aufg-buehne-schatten); }
.zb__merke b { color: var(--aufg-gold-text); }
.zb__merke-zeichen { color: var(--aufg-gold-text); margin-right: 6px; }
.zb__karte { display: grid; justify-items: center; gap: var(--abstand-3); padding: var(--abstand-4); border-radius: var(--radius-gross); background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); box-shadow: var(--aufg-buehne-schatten); min-width: 0; }
.zb__kopf { display: flex; align-items: center; justify-content: center; gap: 12px; }
.zb__kopf h3 { margin: 0; font-size: 20px; color: var(--aufg-frage-text); }
.zb__nr { flex: none; width: 34px; height: 34px; border-radius: var(--radius-rund); display: grid; place-items: center; font-weight: 700; color: var(--farbe-kopf); background: linear-gradient(160deg, var(--aufg-chip-akzent), var(--farbe-akzent-dunkel)); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.3); }
.zb__text { margin: 0; max-width: 520px; font-size: 17px; line-height: 1.4; color: var(--aufg-text-klein); }
.zb__text b { color: var(--aufg-gold-text); }
.zb__rechnung { margin: 0; padding: 6px 18px; border-radius: var(--radius); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); line-height: 1.4; }
.zb__rechnung b { color: var(--aufg-chip-akzent); }
.zb__paar { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--abstand-3); width: 100%; }
.zb__box { display: grid; gap: var(--abstand-2); justify-items: center; align-content: start; padding: var(--abstand-3); border-radius: var(--radius); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); }
.zb__frage { font-weight: 700; color: var(--aufg-frage-text); }
.zb__ja { padding: 4px 14px; border-radius: var(--radius-rund); border: 2px solid var(--aufg-richtig); color: var(--aufg-richtig); font-weight: 700; }
</style>
