<script setup lang="ts">
/* «Mein Dossier»: alle Zusammenfassungen einer Lektion als ein Ausdruck.
   Titelblatt mit Name, Inhalt und Selbsteinschätzung, danach pro Schritt eine A4-Seite: das Plakat und darunter Platz für ein eigenes Beispiel und Notizen.
   Aussehen im Druck (weisser Grund, dunkle Farben) kommt aus ZusammenfassungBlatt.vue (Klasse zb-druck). */
import { nextTick, ref } from 'vue'
import Lernplakat from './Lernplakat.vue'
import type { Schritt } from '../../api/lernenL1'
import { ICH_KANN } from '../../api/lernenKontrolle'
import { hatPlakatFuer } from '../../api/plakatZiele'

const props = defineProps<{ titel: string; fach: string; schritte: Schritt[] }>()
const druckt = ref(false)
const wurzel = ref<HTMLElement | null>(null)
const theorie = (s: Schritt) => s.stationen[0]?.theorie
const kann = (s: Schritt) => ICH_KANN[s.lernziel] ?? s.titel
/** Mehrere Schritte können zum selben Lernziel gehören: Der Satz steht nur einmal auf dem Titelblatt */
const ziele = () => [...new Set(props.schritte.map(kann))]

/** Jedes Plakat wird nur so weit verkleinert, dass darunter noch Platz zum Schreiben bleibt */
function einpassen() {
  for (const seite of wurzel.value?.querySelectorAll<HTMLElement>('.do__seite--plakat') ?? []) {
    const plakat = seite.querySelector<HTMLElement>('.do__plakat')
    const frei = seite.querySelector<HTMLElement>('.do__schreiben')
    if (!plakat || !frei) continue
    for (let z = 1; z >= 0.7; z -= 0.03) {
      plakat.style.setProperty('zoom', z.toFixed(2))
      if (seite.scrollHeight <= seite.clientHeight + 1) break
    }
  }
}
async function drucken() {
  druckt.value = true
  await nextTick()
  await document.fonts?.ready
  einpassen()
  /* Der Titel der Seite wird zum Namen der PDF-Datei */
  const vorher = document.title
  document.title = `Dossier ${props.titel}`
  const fertig = () => { druckt.value = false; document.title = vorher; window.removeEventListener('afterprint', fertig) }
  window.addEventListener('afterprint', fertig)
  window.print()
}
</script>

<template>
  <button type="button" class="do__knopf" @click="drucken">Dossier drucken</button>
  <Teleport v-if="druckt" to="body">
    <div ref="wurzel" class="zb-druck do" aria-hidden="true">
      <section class="do__seite">
        <p class="do__fach">{{ fach }}</p>
        <h1 class="do__titel">Mein Dossier</h1>
        <p class="do__lektion">{{ titel }}</p>
        <div class="do__felder"><span>Name</span><i /><span>Klasse</span><i /></div>
        <h2 class="do__h">Inhalt</h2>
        <ol class="do__inhalt"><li v-for="(s, i) in schritte" :key="s.id"><b>{{ s.titel }}</b><i /><span>Seite {{ i + 2 }}</span></li></ol>
        <h2 class="do__h">Wie sicher bin ich?</h2>
        <table class="do__kann">
          <thead><tr><th /><th>Das kann ich</th><th>Ich übe noch</th></tr></thead>
          <tbody><tr v-for="z in ziele()" :key="z"><td>{{ z }}</td><td><i /></td><td><i /></td></tr></tbody>
        </table>
      </section>
      <section v-for="(s, i) in schritte" :key="s.id" class="do__seite do__seite--plakat">
        <div class="do__plakat">
          <Lernplakat v-if="theorie(s) || hatPlakatFuer(s.lernziel)" :lernziel="s.lernziel" :theorie="theorie(s)" druck />
          <template v-else><h2 class="do__h">{{ s.titel }}</h2><ul class="do__saetze"><li v-for="z in s.zusammenfassung" :key="z">{{ z }}</li></ul></template>
        </div>
        <div class="do__schreiben">
          <div><h2 class="do__h">Mein eigenes Beispiel</h2><div class="do__feld" /></div>
          <div><h2 class="do__h">Meine Notizen</h2><div class="do__linien"><i v-for="k in 14" :key="k" /></div></div>
        </div>
        <p class="do__fuss"><span>{{ titel }}</span><span>Seite {{ i + 2 }} von {{ schritte.length + 1 }}</span></p>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.do__knopf { display: inline-flex; align-items: center; justify-content: center; min-height: 56px; padding: 10px 24px; border: 0; border-radius: 12px; background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--aufg-chip-text); font: inherit; font-size: 20px; font-weight: 700; }
/* Vor dem Drucken kurz unsichtbar aufgebaut, damit die Höhen gemessen werden können */
.do.zb-druck { display: block; position: fixed; top: 0; left: -300mm; width: 210mm; min-height: 0; padding: 0; visibility: hidden; }
.do__seite { display: flex; flex-direction: column; gap: 5mm; box-sizing: border-box; width: 210mm; height: 296.5mm; padding: 10mm 12mm; overflow: hidden; break-after: page; break-inside: avoid; }
.do__seite:last-child { break-after: auto; }
.do__fach { margin: 14mm 0 0; font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.do__titel { margin: 0; font-size: 60px; line-height: 1.1; }
.do__lektion { margin: 0 0 6mm; padding-bottom: 6mm; border-bottom: 3px double var(--farbe-akzent-dunkel); font-size: 28px; font-weight: 700; color: var(--farbe-akzent-dunkel); }
.do__felder { display: grid; grid-template-columns: auto 2fr auto 1fr; align-items: end; gap: 4mm; margin-bottom: 8mm; font-size: 18px; font-weight: 700; }
.do__felder i { height: 9mm; border-bottom: 1.5px solid var(--aufg-text-klein); }
.do__h { margin: 0 0 2mm; font-size: 17px; font-weight: 700; color: var(--farbe-akzent-dunkel); }
.do__inhalt { display: grid; gap: 3mm; margin: 0 0 8mm; padding: 0 0 0 7mm; font-size: 19px; }
.do__inhalt li { padding-left: 1mm; }
.do__inhalt li::marker { font-weight: 700; color: var(--farbe-akzent-dunkel); }
.do__inhalt span { float: right; }
.do__kann { width: 100%; border-collapse: collapse; font-size: 18px; }
.do__kann th { padding: 0 2mm 2mm; font-size: 15px; white-space: nowrap; }
.do__kann td { padding: 3mm 2mm 3mm 0; border-top: 1px solid var(--aufg-chip-rand); line-height: 1.3; }
.do__kann td + td { width: 28mm; padding: 0; text-align: center; vertical-align: middle; }
.do__kann td i { display: inline-block; width: 6mm; height: 6mm; border: 1.5px solid var(--aufg-text-klein); border-radius: 1mm; vertical-align: middle; }
.do__saetze { display: grid; gap: 3mm; margin: 0; font-size: 19px; }
.do__schreiben { flex: 1 0 58mm; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; }
.do__schreiben > div { display: flex; flex-direction: column; }
.do__feld { flex: 1; border: 1.5px solid var(--aufg-chip-rand); border-radius: 3mm; }
.do__linien { flex: 1 1 0; min-height: 0; overflow: hidden; }
.do__linien i { display: block; box-sizing: border-box; height: 9mm; border-bottom: 1.5px solid var(--aufg-chip-rand); }
.do__fuss { display: flex; justify-content: space-between; margin: 0; font-size: 14px; color: var(--aufg-text-klein); }
@media (max-width: 760px) { .do__knopf { width: 100%; } }
@media print { .do.zb-druck { position: static; visibility: visible; } }
</style>
