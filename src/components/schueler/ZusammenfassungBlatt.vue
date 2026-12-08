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
  <article v-if="lernziel === 'tv-figurenfolgen-term'" class="zb" aria-label="Zusammenfassung: Figurenfolgen mit einem Term beschreiben">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Jede Figur besteht aus <b>Gruppen</b>, dazu kommt <b>1 Hölzchen</b> am Anfang.</p>
    </header>

    <section class="zb__beispiel" aria-label="Beispiel">
      <HoelzchenReihe :folge="{ form: 'quadrate', bis: 3, gruppen: true, anzahl: false }" />
      <div class="zb__regel">Figur 3: <b>3</b> Gruppen mit je <b>3</b> Hölzchen, dazu 1 (grau).</div>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">1</div>
      <h3>Die Rechnung</h3>
      <HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :gruppen="true" />
      <p class="zb__rechnung">4 · 3 + 1 = <b>13</b></p>
      <p class="zb__text">Figur 4 hat 4 Gruppen mit je 3 Hölzchen. Dazu kommt das graue Hölzchen.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">2</div>
      <h3>Eine weit entfernte Figur</h3>
      <p class="zb__rechnung">Figur 9: 3 · 9 + 1 = <b>28</b></p>
      <p class="zb__text">Du musst nichts legen. Zuerst malnehmen, dann 1 dazu.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">3</div>
      <h3>Stimmt das? «Figur 8 hat 3 · 8 = 24 Hölzchen.»</h3>
      <p class="zb__rechnung">3 · 8 + 1 = <b>25</b></p>
      <p class="zb__text">Nein, das stimmt nicht. Es fehlt das 1 Hölzchen am Anfang.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">4</div>
      <h3>Tabelle mit Rechnung</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" :rechnung="true" />
      <p class="zb__text">Rechne jede Rechnung aus, dann hast du die Zahl.</p>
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
      <h3>Wie viele Hölzchen hat die nächste Figur?</h3>
      <div class="zb__schritt">
        <div class="zb__fig"><b>10 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="3" :skala="0.8" /><small>Figur 3</small></div>
        <span class="zb__plus zb__plus--gross">+3</span>
        <div class="zb__fig"><b>13 Hölzchen</b><HoelzchenRaster form="quadrate" :figur="4" :skala="0.8" :hell="4" /><small>Figur 4</small></div>
      </div>
      <p class="zb__text">Figur 3 hat 10 Hölzchen. Es kommen 3 dazu.</p>
      <p class="zb__rechnung">10 + 3 = <b>13</b></p>
      <p class="zb__text">Figur 4 hat <b>13 Hölzchen</b>.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">2</div>
      <h3>Wie viele Hölzchen hat Figur 10?</h3>
      <p class="zb__text">Du musst nicht alle Figuren legen. Rechne in Schritten weiter:</p>
      <div class="zb__kette">
        <template v-for="(n, k) in [3, 4, 5, 6, 7, 8, 9, 10]" :key="n">
          <span v-if="k > 0" class="zb__plus">+3</span>
          <span class="zb__zahl" :class="{ 'zb__zahl--ziel': n === 10 }"><b>{{ hoelzchenAnzahl('quadrate', n) }}</b><small>Figur {{ n }}</small></span>
        </template>
      </div>
      <p class="zb__text">Von Figur 3 bis Figur 10 sind es 7 Schritte.</p>
      <p class="zb__rechnung">10 + 7 · 3 = <b>31</b></p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">3</div>
      <h3>Stimmt das? «Figur 6 hat 19 Hölzchen.»</h3>
      <p class="zb__text">Prüfe es selber. Rechne bis Figur 6 weiter:</p>
      <div class="zb__kette">
        <template v-for="(n, k) in [3, 4, 5, 6]" :key="n">
          <span v-if="k > 0" class="zb__plus">+3</span>
          <span class="zb__zahl" :class="{ 'zb__zahl--ziel': n === 6 }"><b>{{ hoelzchenAnzahl('quadrate', n) }}</b><small>Figur {{ n }}</small></span>
        </template>
      </div>
      <p class="zb__text">Figur 6 hat 19 Hölzchen. Die Aussage ist richtig: <b class="zb__ja">Ja</b></p>
      <p class="zb__text">Wäre die Zahl eine andere, wäre die Antwort <b class="zb__nein">Nein</b>.</p>
    </section>

    <section class="zb__breit">
      <div class="zb__nr">4</div>
      <h3>Tabelle</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" />
      <p class="zb__text">Von Zahl zu Zahl kommt immer gleich viel dazu. So füllst du Lücken aus.</p>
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
</style>
