<script setup lang="ts">
/* Für die Lehrperson: Wer hat in der Lektion wo geübt oder die Lösung gesehen?
   Pro Kind eine Zeile (Schritte 1 bis 4); ein Klick zeigt die einzelnen Stationen. */
import { computed, ref } from 'vue'
import { lektionSchritte } from '../../api/lektionSchritte'
import type { HubSchueler } from '../../api/hubSchueler'
import type { LernenZeile } from '../../api/hubLernen'

const props = defineProps<{ kinder: HubSchueler[]; lernen: LernenZeile[] }>()
const LEKTIONEN = [
  { id: 'm6-1-figurenfolgen-terme', name: 'Muster und Terme' },
  { id: 'm6-2-wachsende-muster', name: 'Quadratische Muster' },
  { id: 'm6-5-terme-alltag', name: 'Terme im Alltag' },
  { id: 'm6-3-summen-klammern', name: 'Terme umformen' },
  { id: 'm6-6-rechtecke-zahlentricks', name: 'Rechtecke und Zahlentricks' },
  { id: 'm6-7-folgen-darstellen', name: 'Folgen darstellen (2. Sek)' },
  { id: 'm6-8-besondere-folgen', name: 'Besondere Folgen (2. Sek)' },
]
const lektion = ref(LEKTIONEN[0].id)
const lektionName = computed(() => LEKTIONEN.find((l) => l.id === lektion.value)?.name ?? '')
const NIVEAUS = [{ id: 'leicht', name: 'Leicht' }, { id: 'mittel', name: 'Mittel' }, { id: 'schwer', name: 'Schwer' }] as const
const niveau = ref<(typeof NIVEAUS)[number]['id']>('mittel')
const offen = ref<string | null>(null)

/** Schritte mit ihren Stationen (Namen aus der Lektion selbst) */
const schritte = computed(() => lektionSchritte(lektion.value, niveau.value, 'uebersicht', 1, undefined, undefined, {}).map((s, i) => ({ nr: i + 1, titel: s.titel, stationen: s.stationen.filter((st) => !st.theorie).map((st) => ({ id: st.id, titel: st.titel })) })))
const zeileVon = (kindId: string) => props.lernen.find((z) => z.schuelerId === kindId && z.lektion === lektion.value && z.niveau === niveau.value)

interface Zusammen { fertig: number; gesamt: number; schwer: number; ueben: number }
const zusammen = (kindId: string, nr: number): Zusammen => {
  const st = schritte.value[nr - 1]
  const z = zeileVon(kindId)?.stationen ?? {}
  let fertig = 0, schwer = 0, ueben = 0
  for (const s of st.stationen) {
    const x = z[s.id]
    if (!x) continue
    if (x.fertig) fertig += 1
    if (x.schwer) schwer += 1
    ueben += x.ueben
  }
  return { fertig, gesamt: st.stationen.length, schwer, ueben }
}
const hatDaten = (kindId: string) => Object.keys(zeileVon(kindId)?.stationen ?? {}).length > 0
const kinderMitDaten = computed(() => props.kinder.filter((k) => hatDaten(k.id)).length)
const name = (k: HubSchueler) => `${k.vorname} ${k.initial}.`
const umschalten = (id: string) => { offen.value = offen.value === id ? null : id }
</script>

<template>
  <section class="su" aria-labelledby="su-titel">
    <h3 id="su-titel" class="su__titel">{{ lektionName }}: Stationen, Lösungen und Übungen</h3>
    <p class="su__hilfe">Pro Kind und Schritt: wie viele Stationen fertig sind, wo die Lösung gesehen wurde («schwierig») und wie oft das Kind mit neuen Zahlen geübt hat. Ein Klick auf den Namen zeigt die einzelnen Stationen.</p>
    <div class="su__niveau" role="group" aria-label="Lektion wählen">
      <button v-for="l in LEKTIONEN" :key="l.id" type="button" class="su__knopf" :class="{ 'su__knopf--an': lektion === l.id }" :aria-pressed="lektion === l.id" @click="lektion = l.id; offen = null">{{ l.name }}</button>
    </div>
    <div class="su__niveau" role="group" aria-label="Niveau wählen">
      <button v-for="n in NIVEAUS" :key="n.id" type="button" class="su__knopf" :class="{ 'su__knopf--an': niveau === n.id }" :aria-pressed="niveau === n.id" @click="niveau = n.id">{{ n.name }}</button>
    </div>
    <p v-if="kinderMitDaten === 0" class="su__leer">In diesem Niveau hat noch kein Kind eine Station gemacht.</p>
    <div v-else class="su__scroll">
      <table class="su__tabelle">
        <thead>
          <tr>
            <th scope="col">Kind</th>
            <th v-for="s in schritte" :key="s.nr" scope="col">Schritt {{ s.nr }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="k in kinder.filter((x) => hatDaten(x.id))" :key="k.id">
            <tr>
              <th scope="row"><button type="button" class="su__name" :aria-expanded="offen === k.id" @click="umschalten(k.id)">{{ name(k) }}</button></th>
              <td v-for="s in schritte" :key="s.nr">
                <span class="su__fertig">{{ zusammen(k.id, s.nr).fertig }}/{{ zusammen(k.id, s.nr).gesamt }}</span>
                <span v-if="zusammen(k.id, s.nr).schwer" class="su__marke su__marke--schwer" title="Stationen, bei denen die Lösung gezeigt wurde">schwierig: {{ zusammen(k.id, s.nr).schwer }}</span>
                <span v-if="zusammen(k.id, s.nr).ueben" class="su__marke su__marke--ueben" title="Übungen mit neuen Zahlen">geübt: {{ zusammen(k.id, s.nr).ueben }}</span>
              </td>
            </tr>
            <tr v-if="offen === k.id" class="su__detail">
              <td :colspan="schritte.length + 1">
                <div v-for="s in schritte" :key="s.nr" class="su__block">
                  <b>Schritt {{ s.nr }}: {{ s.titel }}</b>
                  <ul>
                    <li v-for="st in s.stationen" :key="st.id">
                      <span class="su__stname">{{ st.titel }}</span>
                      <template v-for="x in [zeileVon(k.id)?.stationen?.[st.id]]" :key="st.id">
                        <span v-if="!x" class="su__aus">noch nicht gemacht</span>
                        <template v-else>
                          <span>{{ x.fertig ? 'fertig' : 'angefangen' }}</span>
                          <span v-if="x.schwer" class="su__marke su__marke--schwer">Lösung gesehen</span>
                          <span v-if="x.ueben" class="su__marke su__marke--ueben">{{ x.ueben }}× geübt</span>
                        </template>
                      </template>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.su { margin-top: var(--abstand-6); display: grid; gap: var(--abstand-3); }
.su__titel { margin: 0; font-size: var(--text-gross); }
.su__hilfe, .su__leer { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-klein); }
.su__niveau { display: flex; gap: var(--abstand-2); flex-wrap: wrap; }
.su__knopf { padding: var(--abstand-1) var(--abstand-3);    color: var(--farbe-text); cursor: pointer; font: inherit;
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}
.su__knopf--an {  font-weight: var(--gewicht-halbfett);
  background: var(--hub-knopf-flaeche);
  box-shadow: var(--hub-knopf-schatten);
  color: var(--hub-knopf-text);
}
.su__scroll { overflow-x: auto; }
.su__tabelle { border-collapse: collapse; width: 100%; font-size: var(--text-klein); }
.su__tabelle th, .su__tabelle td { text-align: left; padding: var(--abstand-2); border-bottom: var(--linie-duenn) solid var(--farbe-rand-sanft); vertical-align: top; }
.su__name { background: none; border: 0; color: var(--farbe-text); font: inherit; font-weight: var(--gewicht-halbfett); cursor: pointer; text-decoration: underline; padding: 0; }
.su__fertig { font-weight: var(--gewicht-halbfett); margin-right: var(--abstand-2); }
.su__marke { display: inline-block; margin: 0 var(--abstand-1) var(--abstand-1) 0; padding: 0 var(--abstand-2); border-radius: var(--radius-klein); border: var(--linie-duenn) solid var(--farbe-rand-sanft); white-space: nowrap; }
.su__marke--schwer { background: var(--raster-hilfe); color: var(--raster-hilfe-text); border-color: transparent; }
.su__marke--ueben { background: var(--raster-mittel); color: var(--raster-mittel-text); border-color: transparent; }
.su__detail td { background: var(--flaeche-glanz); }
.su__block { margin-bottom: var(--abstand-3); }
.su__block ul { margin: var(--abstand-1) 0 0; padding: 0; list-style: none; display: grid; gap: var(--abstand-1); }
.su__block li { display: flex; flex-wrap: wrap; gap: var(--abstand-2); align-items: center; }
.su__stname { min-width: 12rem; color: var(--farbe-text-leise); }
.su__aus { color: var(--farbe-text-leise); }
</style>
