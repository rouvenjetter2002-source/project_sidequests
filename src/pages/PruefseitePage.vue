<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api'
import type { Aufgabe, AufgabenTyp } from '../api'

/* Prüfseite für die Lehrperson: alle Aufgaben eines Aufgabentyps als Liste, zum schnellen Durchlesen.
   Sie zeigt Frage, Antworten (richtige markiert), Rückmeldung zu jeder Antwort und die Hinweise. Sie ändert nichts. */
const route = useRoute()
const router = useRouter()
const typen = ref<AufgabenTyp[]>([])
const aufgaben = ref<Aufgabe[]>([])
const laedt = ref(false)
const vorlage = ref(typeof route.query.vorlage === 'string' ? route.query.vorlage : '')
const schwere = ref<0 | 1 | 2 | 3>(0)

const gruppen = computed(() => {
  const m = new Map<string, AufgabenTyp[]>()
  for (const t of typen.value) {
    const k = `Level ${t.ohneLevel ? '?' : t.stufe} · ${t.lernziel ?? 'ohne Lernziel'}`
    m.set(k, [...(m.get(k) ?? []), t])
  }
  return [...m].sort((a, b) => a[0].localeCompare(b[0], 'de'))
})
const aktuellerTyp = computed(() => typen.value.find((t) => t.vorlage === vorlage.value))
const sichtbar = computed(() => aufgaben.value.filter((a) => !schwere.value || (a.schwierigkeit ?? 2) === schwere.value))
const SCHWER_NAME: Record<number, string> = { 1: 'leicht', 2: 'mittel', 3: 'schwer' }

function svgUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
/** Auswahlaufgaben: Es gibt mehrere Antworten, und das Kind tippt nichts selbst ein */
function istAuswahl(a: Aufgabe) {
  return a.antworten.length > 1 && !a.zahl && !a.eingabe && !a.eingabe2 && !a.freieZahl && !a.eigeneArt && !a.faerben && !a.strahl && !a.ordnen && !a.legen
}
async function lade() {
  aufgaben.value = []
  if (!vorlage.value) return
  laedt.value = true
  aufgaben.value = await api.getAufgabenZurPruefung(vorlage.value)
  laedt.value = false
}
function waehle(e: Event) {
  vorlage.value = (e.target as HTMLSelectElement).value
  router.replace({ query: vorlage.value ? { vorlage: vorlage.value } : {} })
}
watch(vorlage, lade)
onMounted(async () => {
  typen.value = await api.getAufgabenTypen()
  await lade()
})
</script>

<template>
  <section class="pruef">
    <div class="box">
      <h2>Prüfseite: alle Aufgaben lesen</h2>
      <p>Wähle einen Aufgabentyp. Du siehst alle seine Aufgaben mit Antworten, Rückmeldungen und Hinweisen. Wenn dir ein Fehler auffällt, schreib mir einfach die Kennung der Aufgabe (die graue Zeile) und was nicht stimmt.</p>

      <label class="wahl">
        <span>Aufgabentyp</span>
        <select :value="vorlage" @change="waehle">
          <option value="">Bitte wählen …</option>
          <optgroup v-for="[name, liste] in gruppen" :key="name" :label="name">
            <option v-for="t in liste" :key="t.vorlage" :value="t.vorlage">{{ t.name }} ({{ t.anzahl }})</option>
          </optgroup>
        </select>
      </label>

      <div v-if="aufgaben.length" class="filter" role="group" aria-label="Schwierigkeit">
        <button v-for="s in ([0, 1, 2, 3] as const)" :key="s" type="button" class="filter__knopf" :class="{ 'filter__knopf--aktiv': schwere === s }" @click="schwere = s">
          {{ s ? SCHWER_NAME[s] : 'alle' }}
        </button>
        <span class="leise">{{ sichtbar.length }} von {{ aufgaben.length }} Aufgaben{{ aktuellerTyp?.lernziel ? ` · Lernziel: ${aktuellerTyp.lernziel}` : '' }}</span>
      </div>
      <p v-if="laedt" class="leise">Lade …</p>

      <ol class="karten">
        <li v-for="a in sichtbar" :key="a.id" class="karte">
          <p class="karte__id">{{ a.id }} · {{ SCHWER_NAME[a.schwierigkeit ?? 2] }}</p>
          <p class="karte__frage">{{ a.frage }}</p>
          <img v-if="a.bild?.svg" class="karte__bild" :src="svgUrl(a.bild.svg)" :alt="a.bild.alt" />

          <ul v-if="istAuswahl(a)" class="antworten">
            <li v-for="(x, i) in a.antworten" :key="i" class="antwort" :class="{ 'antwort--richtig': i === a.richtig }">
              <span class="antwort__zeichen" aria-hidden="true">{{ i === a.richtig ? '✓' : '✗' }}</span>
              <div class="antwort__inhalt">
                <img v-if="x.svg" class="antwort__bild" :src="svgUrl(x.svg)" :alt="x.alt ?? ''" />
                <strong v-if="x.text">{{ x.text }}</strong>
                <span v-if="x.feedback" class="antwort__rueck">{{ x.feedback }}</span>
              </div>
            </li>
          </ul>
          <div v-else-if="a.zahl" class="zahl">
            <p><strong>Richtige Antwort:</strong> {{ a.zahl.wert }}</p>
            <p v-if="a.zahl.weg"><strong>Lösungsweg:</strong> {{ a.zahl.weg }}</p>
            <ul v-if="a.zahl.fehler?.length" class="fehler">
              <li v-for="f in a.zahl.fehler" :key="f.wert"><strong>{{ f.wert }}</strong> → {{ f.text }}</li>
            </ul>
          </div>
          <p v-else class="zahl"><strong>Richtige Antwort:</strong> {{ a.antworten[a.richtig]?.text }}</p>

          <ol v-if="a.hinweise.length" class="hinweise">
            <li v-for="(h, i) in a.hinweise" :key="i"><strong>Hinweis {{ i + 1 }}:</strong> {{ h }}</li>
          </ol>
        </li>
      </ol>
      <p v-if="vorlage && !laedt && !aufgaben.length" class="leise">Zu diesem Typ gibt es keine Aufgaben.</p>
    </div>
  </section>
</template>

<style scoped>
.pruef { max-width: 900px; }
.box { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius); border: 1px solid var(--farbe-rand); background: var(--farbe-flaeche); }
h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.leise { color: var(--farbe-text-leise); }
.wahl { display: flex; flex-direction: column; gap: var(--abstand-1); font-weight: var(--gewicht-fett, 700); }
.wahl select { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: 2px solid var(--farbe-rand); border-radius: var(--radius); background: var(--farbe-hintergrund, transparent); color: inherit; font: inherit; font-weight: normal; }
.filter { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2); }
.filter__knopf { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius-rund); background: none; color: inherit; font: inherit; cursor: pointer; }
.filter__knopf--aktiv { background: var(--farbe-akzent); border-color: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
.karten { display: flex; flex-direction: column; gap: var(--abstand-3); margin: 0; padding: 0; list-style: none; }
.karte { display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius); }
.karte__id { color: var(--farbe-text-leise); font-size: var(--text-klein, 0.85em); user-select: all; word-break: break-all; }
.karte__frage { font-weight: 700; font-size: var(--text-normal); }
.karte__bild { max-width: 100%; max-height: 220px; align-self: flex-start; background: #fff; border-radius: var(--radius); }
.antworten, .fehler, .hinweise { display: flex; flex-direction: column; gap: var(--abstand-1); margin: 0; padding: 0; list-style: none; }
.antwort { display: flex; gap: var(--abstand-2); padding: var(--abstand-2); border-radius: var(--radius); border: 1px solid var(--farbe-rand); }
.antwort--richtig { border-color: var(--farbe-akzent); background: var(--farbe-akzent-hinter, transparent); }
.antwort__zeichen { flex: none; width: 1.4em; font-weight: 800; }
.antwort--richtig .antwort__zeichen { color: var(--farbe-akzent); }
.antwort__inhalt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.antwort__bild { max-width: 220px; background: #fff; border-radius: var(--radius); }
.antwort__rueck { color: var(--farbe-text-leise); }
.zahl { display: flex; flex-direction: column; gap: var(--abstand-1); }
.fehler li { color: var(--farbe-text-leise); }
.hinweise li { color: var(--farbe-text-leise); }
</style>
