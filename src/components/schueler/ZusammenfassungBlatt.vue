<script setup lang="ts">
/* Das Lernplakat «Figurenfolgen weiterführen und darstellen» (leicht): alles Wichtige auf einer Seite, mit einem grossen Beispiel.
   Wird am Ende der Grundlage gezeigt und bei «Zusammenfassungen» zum Nachschlagen. */
import { hoelzchenAnzahl } from '../../api/hoelzchen'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

const tab = [1, 2, 3, 4, 5].map((n) => hoelzchenAnzahl('quadrate', n))
</script>

<template>
  <article class="zb" aria-label="Zusammenfassung: Figurenfolgen weiterführen und darstellen">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Von Figur zu Figur kommt <b>immer gleich viel</b> dazu.</p>
    </header>

    <section class="zb__beispiel" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, plus: 3, anzahl: true }" />
      <div class="zb__regel">Hier kommen immer <b>3</b> Hölzchen dazu.</div>
    </section>

    <div class="zb__raster">
      <section class="zb__feld">
        <div class="zb__nr">1</div>
        <h3>Nächste Figur</h3>
        <p class="zb__rechnung">13 + 3 = <b>16</b></p>
        <p class="zb__text">Letzte Figur plus das, was dazukommt.</p>
      </section>
      <section class="zb__feld">
        <div class="zb__nr">2</div>
        <h3>Weit entfernte Figur</h3>
        <p class="zb__rechnung">3 · 10 + 1 = <b>31</b></p>
        <p class="zb__text">Figur 10: dazukommend mal 10, plus der Anfang.</p>
      </section>
      <section class="zb__feld">
        <div class="zb__nr">3</div>
        <h3>Stimmt das?</h3>
        <p class="zb__rechnung">3 · 6 + 1 = <b>19</b></p>
        <p class="zb__text">Hat Figur 6 wirklich 19 Hölzchen? Rechne aus und vergleiche.</p>
      </section>
      <section class="zb__feld">
        <div class="zb__nr">4</div>
        <h3>Rückwärts</h3>
        <p class="zb__rechnung">31 − 1 = 30<br />30 : 3 = <b>10</b></p>
        <p class="zb__text">Erst 1 abziehen, dann teilen: Figur 10.</p>
      </section>
    </div>

    <section class="zb__breit">
      <div class="zb__nr">5</div>
      <h3>Tabelle</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" />
      <p class="zb__text">Von Zahl zu Zahl kommt immer gleich viel dazu. So füllst du Lücken aus.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">6</div>
      <h3>Auch nur mit Zahlen</h3>
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 0, werte: [5, 8, 11, 14], plus: 3, gesucht: 10 }" />
      <p class="zb__text">Schau, wie viel dazukommt, und rechne weiter.</p>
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
</style>
