<script setup lang="ts">
/* Der Inhalt der Zusammenfassung (Lernplakat). «aktiv» = Nummer des sichtbaren Teils, -1 = alle Teile (Druck). */
import { hoelzchenAnzahl } from '../../api/hoelzchen'
import PlaettchenFigur from './PlaettchenFigur.vue'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenTabelle from './HoelzchenTabelle.vue'

const props = defineProps<{ lernziel?: string; aktiv: number; niveau?: string }>()
const sichtbar = (k: number) => ({ 'zb__aus': props.aktiv !== -1 && props.aktiv !== k })
const tab = [1, 2, 3, 4, 5].map((n) => hoelzchenAnzahl('quadrate', n))
/* Plakat «mittel»: Startstück 2, Zuwachs 3. Plakat «schwer»: Startstück 3, Zuwachs 4. Figur x hat s + k ⋅ x Plättchen. */
const PM = { s: 2, k: 3 }
const PS = { s: 3, k: 4 }
const plaettchen = (p: { s: number; k: number }, x: number) => p.s + p.k * x
</script>

<template>
  <article v-if="lernziel === 'tv-3-2'" class="zb" aria-label="Zusammenfassung: Figurenfolgen mit einer Rechnung beschreiben">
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

    <section class="zb__breit" :class="sichtbar(2)">
      <div class="zb__nr">2</div>
      <h3>Der Term</h3>
      <p class="zb__rechnung"><b>3n+1</b></p>
      <p class="zb__text">n ist die Nummer der Figur. Figur 5: 3 ⋅ 5 + 1 = <b>16</b></p>
    </section>

    <section class="zb__breit" :class="[sichtbar(3), 'zb__voll']">
      <div class="zb__nr">3</div>
      <h3>Tabelle mit Rechnung</h3>
      <HoelzchenTabelle form="quadrate" :zahlen="tab" :plus="3" name="Hölzchen" :rechnung="true" />
    </section>
  </article>

  <article v-else-if="lernziel === 'tv-1-1' && niveau === 'mittel'" class="zb" aria-label="Zusammenfassung: Reihen mit Startstück und Zuwachs">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Das <b>Startstück</b> bleibt gleich. Bei jeder Figur kommt der <b>Zuwachs</b> dazu.</p>
    </header>

    <section class="zb__beispiel" :class="sichtbar(0)" aria-label="Beispiel">
      <div class="zb__figreihe">
        <div v-for="m in [1, 2, 3]" :key="m" class="zb__fig"><b>{{ plaettchen(PM, m) }} Plättchen</b><PlaettchenFigur :p="PM" :n="m" :platz-n="3" klein /><small>Figur {{ m }}</small></div>
      </div>
      <div class="zb__regel">Startstück: <b>2</b> graue Plättchen. Zuwachs: <b>3</b> Plättchen.</div>
    </section>

    <section class="zb__breit zb__voll" :class="sichtbar(1)">
      <div class="zb__nr">1</div>
      <h3>Die nächste Figur</h3>
      <div class="zb__schritt">
        <div class="zb__fig"><b>11 Plättchen</b><PlaettchenFigur :p="PM" :n="3" :platz-n="4" klein /><small>Figur 3</small></div>
        <span class="zb__plus zb__plus--gross">+3</span>
        <div class="zb__fig"><b>14 Plättchen</b><PlaettchenFigur :p="PM" :n="4" klein /><small>Figur 4</small></div>
      </div>
      <p class="zb__rechnung">11 + 3 = <b>14</b></p>
    </section>

    <section class="zb__breit" :class="sichtbar(2)">
      <div class="zb__nr">2</div>
      <h3>Eine weit entfernte Figur</h3>
      <div class="zb__teile" aria-label="Rechnung 2 + 10 ⋅ 3">
        <span class="zb__teil zb__teil--grau"><b>2</b><small>Startstück</small></span>
        <span class="zb__op">+</span>
        <span class="zb__teil"><b>10</b><small>Figurnummer</small></span>
        <span class="zb__op">⋅</span>
        <span class="zb__teil"><b>3</b><small>Zuwachs</small></span>
      </div>
      <p class="zb__rechnung">2 + 10 ⋅ 3 = 2 + 30 = <b>32</b></p>
      <p class="zb__text">Der Zuwachs kommt so oft dazu, wie die Figurnummer sagt.</p>
    </section>

    <section class="zb__breit zb__voll" :class="sichtbar(3)">
      <div class="zb__nr">3</div>
      <h3>Tabelle</h3>
      <table class="zb__tab">
        <thead><tr><th>Figur</th><th>Rechnung</th><th>Plättchen</th></tr></thead>
        <tbody>
          <tr v-for="x in 5" :key="x"><td>{{ x }}</td><td>2 + {{ x }} ⋅ 3</td><td class="zb__tab--ziel">{{ plaettchen(PM, x) }}</td></tr>
        </tbody>
      </table>
    </section>
  </article>

  <article v-else-if="lernziel === 'tv-1-1' && niveau === 'schwer'" class="zb" aria-label="Zusammenfassung: Figuren berechnen und rückwärts denken">
    <header class="zb__titel">
      <div class="zb__klein">Merke dir</div>
      <p class="zb__merke">Mit <b>Startstück</b> und <b>Zuwachs</b> berechnest du jede Figur, auch rückwärts.</p>
    </header>

    <section class="zb__beispiel" :class="sichtbar(0)" aria-label="Beispiel">
      <div class="zb__figreihe">
        <div v-for="m in [1, 2, 3]" :key="m" class="zb__fig"><b>{{ plaettchen(PS, m) }} Plättchen</b><PlaettchenFigur :p="PS" :n="m" :platz-n="3" klein /><small>Figur {{ m }}</small></div>
      </div>
      <div class="zb__regel">Startstück: <b>3</b> graue Plättchen. Zuwachs: <b>4</b> Plättchen.</div>
    </section>

    <section class="zb__breit" :class="sichtbar(1)">
      <div class="zb__nr">1</div>
      <h3>Vorwärts: Figur 25</h3>
      <div class="zb__teile" aria-label="Rechnung 3 + 25 ⋅ 4">
        <span class="zb__teil zb__teil--grau"><b>3</b><small>Startstück</small></span>
        <span class="zb__op">+</span>
        <span class="zb__teil"><b>25</b><small>Figurnummer</small></span>
        <span class="zb__op">⋅</span>
        <span class="zb__teil"><b>4</b><small>Zuwachs</small></span>
      </div>
      <p class="zb__rechnung">3 + 25 ⋅ 4 = 3 + 100 = <b>103</b></p>
    </section>

    <section class="zb__breit" :class="sichtbar(2)">
      <div class="zb__nr">2</div>
      <h3>Rückwärts: 47 Plättchen</h3>
      <ol class="zb__schritte">
        <li>Zuerst das <b>Startstück</b> abziehen: 47 − 3 = 44</li>
        <li>Dann durch den <b>Zuwachs</b> teilen: 44 : 4 = 11</li>
      </ol>
      <p class="zb__rechnung">Das ist <b>Figur 11</b>.</p>
    </section>

    <section class="zb__breit zb__voll" :class="sichtbar(3)">
      <div class="zb__nr">3</div>
      <h3>Gehört die Zahl zur Reihe?</h3>
      <div class="zb__vergleich">
        <p class="zb__text"><b class="zb__ja">51 Plättchen:</b> 51 − 3 = 48 und 48 : 4 = 12. Es bleibt <b>kein Rest</b>. Das ist Figur 12.</p>
        <p class="zb__text"><b class="zb__nein">50 Plättchen:</b> 50 − 3 = 47 und 47 : 4 = 11 Rest 3. Es bleibt <b>ein Rest</b>. Diese Figur gibt es nicht.</p>
      </div>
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

    <section class="zb__breit" :class="[sichtbar(1), 'zb__voll']">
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
.zb__aus { display: none; }
.zb__figreihe { display: flex; gap: 16px; justify-content: center; align-items: flex-end; width: 100%; }
.zb__figreihe .zb__fig { flex: 1 1 0; max-width: 190px; min-width: 0; }
.zb__tab { width: 100%; border-collapse: collapse; }
.zb__tab th, .zb__tab td { padding: 6px 4px; border: 1px solid var(--aufg-chip-rand); font-size: 16px; font-weight: 700; color: var(--aufg-frage-text); line-height: 1.25; text-align: center; }
.zb__tab th { font-size: 13px; color: var(--aufg-text-klein); background: var(--aufg-karte); }
.zb__tab td.zb__tab--ziel { font-size: 20px; color: var(--aufg-gold-text); }
.zb__vergleich { display: grid; gap: var(--abstand-2); text-align: left; width: 100%; }
.zb__vergleich .zb__text { font-size: 17px; }
@media (max-width: 700px) { .zb__tab td { font-size: 14px; } .zb__figreihe { gap: 8px; } }
</style>
