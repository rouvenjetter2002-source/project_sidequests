<script setup lang="ts">
/* Arbeitsjournal: ein fertiges Beispiel im Aussehen von Word, daneben, was beurteilt wird */
import { JOURNAL_ALLGEMEIN, JOURNAL_KRITERIEN } from '../../api'
import saegen from '../../assets/schlussprojekt-journal-saegen.svg'
import leimen from '../../assets/schlussprojekt-journal-leimen.svg'
const KAPITEL: { name: string; art?: 'jetzt' | 'tief' | 'tief-jetzt' }[] = [{ name: 'Titelblatt' }, { name: 'Inhaltsverzeichnis' }, { name: 'Projektidee' }, { name: 'Projektanmeldung' }, { name: 'Planung' }, { name: 'Arbeitsjournal', art: 'jetzt' }, { name: '14. Januar', art: 'tief' }, { name: '21. Januar', art: 'tief-jetzt' }, { name: 'Quellenverzeichnis' }, { name: 'Projektauswertung' }, { name: 'Abrechnung' }]
</script>

<template>
  <div class="journal">
    <div class="word" role="group" aria-label="Beispiel für einen Eintrag im Arbeitsjournal">
      <div class="word__leiste">
        <strong>Dokumentation</strong>
        <ul><li v-for="k in KAPITEL" :key="k.name" :class="k.art">{{ k.name }}</li></ul>
      </div>
      <div class="word__flaeche">
        <article class="papierseite">
          <h2>Arbeitsjournal</h2>
          <div class="datum"><div><strong>Donnerstag, 21. Januar 2027</strong><span>Werkraum, 13.30 bis 16.00 Uhr (2.5 Stunden)</span></div><b class="nr">1</b></div>
          <div class="abschnitt">
            <h3>Das habe ich heute gearbeitet<b class="nr">2</b></h3>
            <p>Zuerst habe ich auf jedem der vier Holzbeine 42 cm abgemessen und die Linie mit dem Winkel angezeichnet. Dann habe ich die Beine mit der Handsäge gekürzt. Die Schnittkanten waren rau, darum habe ich sie mit Schleifpapier geglättet.</p>
            <p>Nach der Pause habe ich die Beine mit den Querlatten verleimt. Damit nichts verrutscht, habe ich das Gestell mit zwei Schraubzwingen fixiert. Beim Halten hat mir Luca geholfen.</p>
          </div>
          <div class="bilder">
            <b class="nr">3</b>
            <figure><img :src="saegen" alt="Holzlatte mit Handsäge und Massstab auf der Werkbank" /><figcaption>Abbildung 1: Die Beine kürze ich auf 42 cm.</figcaption></figure>
            <figure><img :src="leimen" alt="Verleimtes Sesselgestell mit Schraubzwinge" /><figcaption>Abbildung 2: Das Gestell trocknet.</figcaption></figure>
          </div>
          <div class="abschnitt"><h3>Das ist mir heute gelungen<b class="nr">4</b></h3><p>Alle Beine sind genau gleich lang, darum wackelt das Gestell nicht. Ich habe zweimal gemessen, bevor ich gesägt habe. Das hat sich gelohnt.</p></div>
          <div class="abschnitt"><h3>Dabei hatte ich Probleme</h3><p>Ich weiss noch nicht, welches Scharnier den Klapptisch trägt. Das erste hat sich unter dem Gewicht des Laptops verbogen.</p></div>
          <div class="abschnitt"><h3>Das ist mein nächster Schritt<b class="nr">5</b></h3><p>Am nächsten Donnerstag schleife ich die Armlehnen und montiere sie. Dafür brauche ich Schleifpapier und acht Schrauben.</p></div>
          <div class="abschnitt"><h3>Meine Hausaufgabe</h3><p>Ich vergleiche drei stärkere Scharniere und schreibe die Preise auf.</p></div>
          <div class="fuss">Seite 8</div>
        </article>
      </div>
    </div>
    <aside class="kriterien">
      <h2>Das wird beurteilt</h2>
      <ol><li v-for="(k, i) in JOURNAL_KRITERIEN" :key="k"><b class="nr">{{ i + 1 }}</b><span>{{ k }}</span></li></ol>
      <hr />
      <ul><li v-for="k in JOURNAL_ALLGEMEIN" :key="k">{{ k }}</li></ul>
    </aside>
  </div>
</template>

<style scoped>
.journal { display: grid; grid-template-columns: minmax(0, 2.7fr) minmax(0, 1fr); gap: 22px; align-items: start; }
.word { display: flex; overflow: hidden; border-radius: var(--stein-radius); background: var(--pu-word-grund); box-shadow: 0 var(--stein-kante) 0 var(--pu-flaeche-kante); color: var(--pu-papier-text); font-family: var(--pu-word-schrift); }
.word__leiste { flex: none; width: 186px; box-sizing: border-box; padding: 18px 10px; border-right: 1px solid var(--pu-word-linie); background: var(--pu-word-leiste); }
.word__leiste strong { display: block; padding: 0 8px 8px; font-size: 16px; }
.word__leiste li { padding: 6px 8px; border-radius: 4px; font-size: 15px; line-height: 1.25; }
.word__leiste .jetzt { background: var(--pu-word-an); font-weight: 700; }
.word__leiste .tief, .word__leiste .tief-jetzt { padding-left: 22px; }
.word__leiste .tief-jetzt { font-weight: 700; }
.word__flaeche { flex: 1; min-width: 0; padding: 22px; }
.papierseite { box-sizing: border-box; display: flex; flex-direction: column; gap: 18px; padding: 34px 44px 22px; background: var(--pu-papier); box-shadow: var(--pu-word-schatten); }
.papierseite h2 { font-size: 30px; line-height: 1.15; font-weight: 600; color: var(--pu-word-blau); }
.papierseite h3 { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 19px; line-height: 1.3; font-weight: 600; color: var(--pu-word-blau); }
.papierseite p { font-size: 17px; line-height: 1.5; }
.datum { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; background: var(--pu-word-hell); }
.datum div { display: flex; flex-direction: column; gap: 2px; }
.datum strong { font-size: 20px; line-height: 1.25; }
.datum span { font-size: 16px; }
.abschnitt { display: flex; flex-direction: column; gap: 5px; }
.nr { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--k2); color: var(--farbe-text-hell); font-size: 15px; font-weight: 700; }
.bilder { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 14px; }
.bilder .nr { grid-column: 1 / -1; justify-self: end; }
.bilder figure { display: flex; flex-direction: column; gap: 5px; margin: 0; }
.bilder img { display: block; width: 100%; }
.bilder figcaption { font-size: 14px; font-style: italic; color: var(--pu-papier-leise); }
.fuss { padding-top: 10px; border-top: 1px solid var(--pu-word-linie); font-size: 14px; text-align: center; color: var(--pu-papier-leise); }
.kriterien { position: sticky; top: 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 18px; padding: 22px; border-radius: var(--stein-radius); background: linear-gradient(var(--stein-winkel), var(--pu-ruhig-1) 0 57%, var(--pu-ruhig-2) 57.2%); box-shadow: 0 var(--stein-kante) 0 var(--pu-ruhig-kante); }
.kriterien h2 { font-size: 23px; }
.kriterien ol, .kriterien ul { display: flex; flex-direction: column; gap: 14px; }
.kriterien li { display: flex; align-items: flex-start; gap: 12px; font-size: 18px; line-height: 1.32; font-weight: 600; }
.kriterien li span { padding-top: 2px; }
.kriterien .nr { width: 28px; height: 28px; font-size: 16px; }
.kriterien hr { width: 100%; height: 2px; margin: 0; border: 0; background: var(--pu-chip-rand); }
@media (max-width: 760px) {
  .journal { grid-template-columns: minmax(0, 1fr); }
  .word__leiste { display: none; }
  .word__flaeche { padding: 10px; }
  .papierseite { padding: 20px 16px; }
  .bilder { grid-template-columns: minmax(0, 1fr); }
  .kriterien { position: static; }
}
</style>
