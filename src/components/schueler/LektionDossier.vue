<script setup lang="ts">
/* Dossier: alle Zusammenfassungen einer Lektion als ein Ausdruck.
   Titelblatt mit Name, Inhalt und Selbsteinschätzung, danach pro Schritt das Plakat mit Platz zum Schreiben und (auf Wunsch) eine Übungsseite. Am Schluss die Lösungen.
   Aussehen im Druck (weisser Grund, dunkle Farben) kommt aus ZusammenfassungBlatt.vue (Klasse zb-druck). */
import { computed, nextTick, ref } from 'vue'
import DossierAufgabeBlatt from './DossierAufgabeBlatt.vue'
import TermText from './TermText.vue'
import Lernplakat from './Lernplakat.vue'
import { dossierUebungen, type DossierAufgabe } from '../../api/dossier'
import type { Schritt } from '../../api/lernenL1'
import { ICH_KANN } from '../../api/lernenKontrolle'
import { hatPlakatFuer } from '../../api/plakatZiele'

const props = defineProps<{ titel: string; fach: string; schritte: Schritt[]; /** Gleicher Samen = gleiche Aufgaben */ samen: string; kindId: string }>()
const druckt = ref(false)
const wahlOffen = ref(false)
const wahlEl = ref<HTMLElement | null>(null)
async function wahlZeigen() {
  wahlOffen.value = !wahlOffen.value
  await nextTick()
  wahlEl.value?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}
const uebungen = ref<DossierAufgabe[][]>([])
const STUFEN = ['Leicht', 'Mittel', 'Schwer']
const hatUebung = (i: number) => (uebungen.value[i]?.length ?? 0) > 0
/** Seitenzahl des Plakats; die Übungsseite folgt direkt danach */
const seiteVon = (i: number) => 2 + i + uebungen.value.slice(0, i).filter((u) => u.length).length
const mitAufgaben = computed(() => uebungen.value.some((u) => u.length))
const seiten = computed(() => seiteVon(props.schritte.length) - 1 + (mitAufgaben.value ? 1 : 0))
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
/** Übungsseiten und Lösungen: Bilder in die Spalte einpassen, dann das Ganze, falls die Seite sonst überläuft */
async function uebungenEinpassen() {
  const bild = () => new Promise<void>((f) => { const t = setTimeout(f, 60); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); f() })) })
  for (const b of wurzel.value?.querySelectorAll<HTMLElement>('.da__bild') ?? []) {
    const innen = b.firstElementChild as HTMLElement | null
    if (innen && innen.offsetWidth > b.clientWidth) innen.style.setProperty('zoom', ((b.clientWidth - 1) / innen.offsetWidth).toFixed(3))
  }
  /* Plättchen-Bilder passen sich nach jedem Verkleinern selbst nochmals an. Darum in kleinen Schritten, bis nichts mehr übersteht. */
  const seiten = [...(wurzel.value?.querySelectorAll<HTMLElement>('.do__seite--eng') ?? [])]
  for (let z = 1; z >= 0.6; z -= 0.04) {
    await bild()
    const zuHoch = seiten.map((s) => s.querySelector<HTMLElement>('.do__einpassen')).filter((e): e is HTMLElement => !!e && e.scrollHeight > e.clientHeight + 1)
    if (!zuHoch.length) break
    for (const e of zuHoch) e.style.setProperty('zoom', (Number(e.style.getPropertyValue('zoom') || 1) - 0.04).toFixed(2))
  }
}
async function drucken(aufgaben: boolean) {
  wahlOffen.value = false
  uebungen.value = aufgaben ? dossierUebungen(props.schritte.map((s) => s.lernziel), props.samen, props.kindId) : []
  druckt.value = true
  await nextTick()
  await nextTick()
  await document.fonts?.ready
  einpassen()
  await uebungenEinpassen()
  /* Der Titel der Seite wird zum Namen der PDF-Datei */
  const vorher = document.title
  document.title = `Dossier ${props.titel}`
  const fertig = () => { druckt.value = false; document.title = vorher; window.removeEventListener('afterprint', fertig) }
  window.addEventListener('afterprint', fertig)
  window.print()
}
</script>

<template>
  <button type="button" class="do__knopf" :aria-expanded="wahlOffen" @click="wahlZeigen">Dossier drucken</button>
  <div v-if="wahlOffen" ref="wahlEl" class="do__wahl" role="group" aria-label="Was soll ins Dossier?">
    <p>Was soll ins Dossier?</p>
    <button type="button" class="do__knopf" @click="drucken(true)">Mit Aufgaben</button>
    <button type="button" class="do__knopf" @click="drucken(false)">Nur Zusammenfassungen</button>
  </div>
  <Teleport v-if="druckt" to="body">
    <div ref="wurzel" class="zb-druck do" aria-hidden="true">
      <section class="do__seite">
        <p class="do__fach">{{ fach }}</p>
        <h1 class="do__titel">{{ titel }}</h1>
        <div class="do__felder"><span>Name</span><i /><span>Klasse</span><i /></div>
        <h2 class="do__h">Inhalt</h2>
        <ol class="do__inhalt"><li v-for="(s, i) in schritte" :key="s.id"><b>{{ s.titel }}</b><i /><span>Seite {{ seiteVon(i) }}{{ hatUebung(i) ? ` und ${seiteVon(i) + 1}` : '' }}</span></li><li v-if="mitAufgaben" class="do__loes"><b>Lösungen</b><i /><span>Seite {{ seiten }}</span></li></ol>
        <h2 class="do__h">Wie sicher bin ich?</h2>
        <table class="do__kann">
          <thead><tr><th /><th>Das kann ich</th><th>Ich übe noch</th></tr></thead>
          <tbody><tr v-for="z in ziele()" :key="z"><td>{{ z }}</td><td><i /></td><td><i /></td></tr></tbody>
        </table>
      </section>
      <template v-for="(s, i) in schritte" :key="s.id">
      <section class="do__seite do__seite--plakat">
        <div class="do__plakat">
          <Lernplakat v-if="theorie(s) || hatPlakatFuer(s.lernziel)" :lernziel="s.lernziel" :theorie="theorie(s)" druck />
          <template v-else><h2 class="do__h">{{ s.titel }}</h2><ul class="do__saetze"><li v-for="z in s.zusammenfassung" :key="z">{{ z }}</li></ul></template>
        </div>
        <div class="do__schreiben">
          <div><h2 class="do__h">Mein eigenes Beispiel</h2><div class="do__feld" /></div>
          <div><h2 class="do__h">Meine Notizen</h2><div class="do__linien"><i v-for="k in 14" :key="k" /></div></div>
        </div>
        <p class="do__fuss"><span>{{ titel }}</span><span>Seite {{ seiteVon(i) }} von {{ seiten }}</span></p>
      </section>
      <section v-if="hatUebung(i)" class="do__seite do__seite--eng">
        <h2 class="do__ueben"><small>Üben</small>{{ s.titel }}</h2>
        <div class="do__einpassen do__reihen">
          <div v-for="st in ([1, 2, 3] as const)" :key="st" class="do__reihe">
            <h3 class="do__h">{{ STUFEN[st - 1] }}</h3>
            <div class="do__paar"><DossierAufgabeBlatt v-for="a in uebungen[i].filter((x) => x.stufe === st)" :key="a.id" :aufgabe="a" :nr="uebungen[i].indexOf(a) + 1" /></div>
          </div>
        </div>
        <p class="do__fuss"><span>{{ titel }}</span><span>Seite {{ seiteVon(i) + 1 }} von {{ seiten }}</span></p>
      </section>
      </template>
      <section v-if="mitAufgaben" class="do__seite do__seite--eng">
        <h2 class="do__ueben"><small>{{ titel }}</small>Lösungen</h2>
        <div class="do__einpassen do__loesungen">
          <div v-for="(s, i) in schritte" v-show="hatUebung(i)" :key="s.id" class="do__block">
            <h3 class="do__h">{{ s.titel }} (Seite {{ seiteVon(i) + 1 }})</h3>
            <ol><li v-for="a in uebungen[i]" :key="a.id"><b><TermText :text="a.loesung" /></b><span v-if="a.weg"><TermText :text="a.weg" /></span></li></ol>
          </div>
        </div>
        <p class="do__fuss"><span>{{ titel }}</span><span>Seite {{ seiten }} von {{ seiten }}</span></p>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.do__knopf { display: inline-flex; align-items: center; justify-content: center; min-height: 56px; padding: 10px 24px; border: 0; border-radius: 12px; background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--aufg-chip-text); font: inherit; font-size: 20px; font-weight: 700; }
.do__wahl { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); flex-basis: 100%; }
.do__wahl p { flex-basis: 100%; margin: 0; text-align: center; font-size: 18px; font-weight: 700; }
/* Vor dem Drucken kurz unsichtbar aufgebaut, damit die Höhen gemessen werden können */
.do.zb-druck { display: block; position: fixed; top: 0; left: -300mm; width: 210mm; min-height: 0; padding: 0; visibility: hidden; }
.do__seite { display: flex; flex-direction: column; gap: 5mm; box-sizing: border-box; width: 210mm; height: 296.5mm; padding: 10mm 12mm; overflow: hidden; break-after: page; break-inside: avoid; }
.do__seite:last-child { break-after: auto; }
.do__fach { margin: 14mm 0 0; font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); }
.do__titel { margin: 0 0 6mm; padding-bottom: 6mm; border-bottom: 3px double var(--farbe-akzent-dunkel); font-size: 54px; line-height: 1.1; }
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
.do__ueben { margin: 0; padding-bottom: 3mm; border-bottom: 3px double var(--farbe-akzent-dunkel); font-size: 28px; line-height: 1.15; }
.do__ueben small { display: block; font-size: 15px; color: var(--farbe-akzent-dunkel); }
.do__einpassen { flex: 1 1 0; min-height: 0; }
.do__reihen { display: grid; grid-auto-rows: minmax(min-content, 1fr); gap: 4mm; }
.do__reihe { display: flex; flex-direction: column; min-width: 0; }
.do__paar { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5mm; }
.do__loes { list-style: none; }
.do__loesungen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 6mm 8mm; font-size: 16px; line-height: 1.35; }
.do__loesungen ol { display: grid; gap: 2mm; margin: 0; padding-left: 6mm; }
.do__loesungen span { display: block; color: var(--aufg-text-klein); }
.do__fuss { display: flex; justify-content: space-between; margin: 0; font-size: 14px; color: var(--aufg-text-klein); }
@media (max-width: 760px) { .do__knopf { width: 100%; } }
@media print { .do.zb-druck { position: static; visibility: visible; } }
</style>
