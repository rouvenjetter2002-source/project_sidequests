<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GrundSpiel from '../components/schueler/GrundSpiel.vue'
import { api, hatErklaerung, hatMitmachErklaerung, spielStart } from '../api'
import type { Aufgabe, AufgabeTeil, AufgabenTyp, Erklaerung } from '../api'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import AufgabenErklaerung from '../components/schueler/AufgabenErklaerung.vue'
import PlaettchenFolge from '../components/schueler/PlaettchenFolge.vue'
import HoelzchenFolge from '../components/schueler/HoelzchenFolge.vue'

/* Prüfseite für die Lehrperson: alle Aufgaben eines Aufgabentyps als Liste, zum schnellen Durchlesen.
   Sie zeigt Frage, Antworten (richtige markiert), Rückmeldung zu jeder Antwort, die Hinweise und die Erklärung (bei «Terme und Variablen» die neue Mitmach-Erklärung).
   Oben wählt man das Thema, dann den Aufgabentyp (nach Level und Lernziel geordnet). Sie ändert nichts. */
const route = useRoute()
const router = useRouter()
const typen = ref<AufgabenTyp[]>([])
const aufgaben = ref<Aufgabe[]>([])
const laedt = ref(false)
const vorlage = ref(typeof route.query.vorlage === 'string' ? route.query.vorlage : '')
const thema = ref('')
const schwere = ref<0 | 1 | 2 | 3>(0)
const SCHWER_NAME: Record<number, string> = { 1: 'leicht', 2: 'mittel', 3: 'schwer' }

const themen = computed(() => {
  const m = new Map<string, string>()
  for (const t of typen.value) m.set(t.themaId, t.themaName)
  return [...m].map(([id, name]) => ({ id, name }))
})
const aktivesThema = computed(() => thema.value || themen.value[0]?.id || '')
/** Aufgabentypen des Themas, nach Level und Lernziel geordnet */
const stufen = computed(() => {
  const liste: { titel: string; lernziele: { name: string; typen: AufgabenTyp[] }[] }[] = []
  const ts = typen.value.filter((t) => t.themaId === aktivesThema.value)
  const stufenNr = [...new Set(ts.map((t) => (t.ohneLevel ? 0 : t.stufe)))].sort((p, q) => (p || 99) - (q || 99))
  for (const nr of stufenNr) {
    const inStufe = ts.filter((t) => (t.ohneLevel ? 0 : t.stufe) === nr)
    const ziele = new Map<string, AufgabenTyp[]>()
    for (const t of inStufe) ziele.set(t.lernziel ?? 'Ohne Lernziel', [...(ziele.get(t.lernziel ?? 'Ohne Lernziel') ?? []), t])
    liste.push({ titel: nr ? `Level ${nr}` : 'Noch ohne Level', lernziele: [...ziele].map(([name, typen]) => ({ name, typen })) })
  }
  return liste
})
const aktuellerTyp = computed(() => typen.value.find((t) => t.vorlage === vorlage.value))
const sichtbar = computed(() => aufgaben.value.filter((a) => !schwere.value || (a.schwierigkeit ?? 2) === schwere.value))

function svgUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
/** Auswahlaufgaben: Es gibt mehrere Antworten, und das Kind tippt nichts selbst ein */
function istAuswahl(a: Aufgabe) {
  return a.antworten.length > 1 && !a.teile && !a.zahl && !a.eingabe && !a.eingabe2 && !a.freieZahl && !a.eigeneArt && !a.faerben && !a.strahl && !a.ordnen && !a.legen
}
function teilLoesung(teil: AufgabeTeil): string | undefined {
  if (teil.art === 'wahl') return teil.antworten?.[Number(teil.richtig)]
  if (teil.art === 'karten') return teil.richtig.split(',').map(i => teil.karten?.[Number(i)]).join(' und ')
  return teil.richtig
}
async function lade() {
  aufgaben.value = []
  schwere.value = 0
  if (!vorlage.value) return
  laedt.value = true
  aufgaben.value = await api.getAufgabenZurPruefung(vorlage.value)
  laedt.value = false
}
function waehleThema(id: string) {
  thema.value = id
}
function waehleTyp(v: string) {
  vorlage.value = v
  router.replace({ query: { vorlage: v } })
}
watch(vorlage, lade)

/* Erklärung mit Animation ansehen */
const erklaerung = ref<Erklaerung | null>(null)
const mitmachAufgabe = ref<Aufgabe | null>(null)
const erklaerungNr = ref(0)
/** Gibt es für diese Aufgabe eine Erklärung, so wie ein Kind sie sieht? (neue Mitmach-Erklärung oder alte, falls das Thema sie noch zeigt) */
const hatErkl = (a: Aufgabe) => hatMitmachErklaerung(a) || hatErklaerung(a.themaId)
function zeigeErklaerung(a: Aufgabe) {
  erklaerungNr.value += 1
  if (hatMitmachErklaerung(a)) { mitmachAufgabe.value = a; erklaerung.value = null } else { mitmachAufgabe.value = null; erklaerung.value = a.erklaerung }
}
function schliesse() {
  erklaerung.value = null
  mitmachAufgabe.value = null
}
function taste(e: KeyboardEvent) {
  if (e.key === 'Escape') schliesse()
}
watch([erklaerung, mitmachAufgabe], ([e, m]) => {
  document.documentElement.style.overflow = e || m ? 'hidden' : ''
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', taste)
  document.documentElement.style.overflow = ''
})
onMounted(async () => {
  window.addEventListener('keydown', taste)
  typen.value = await api.getAufgabenTypen()
  const t = typen.value.find((x) => x.vorlage === vorlage.value)
  if (t) thema.value = t.themaId
  await lade()
})
</script>

<template>
  <section class="pruef">
    <div class="box">
      <h2>Prüfseite: alle Aufgaben lesen</h2>
      <p>Wähle ein Thema und einen Aufgabentyp. Du siehst alle seine Aufgaben mit Antworten, Rückmeldungen und Hinweisen und kannst die Erklärung mit Animation ansehen. Wenn dir ein Fehler auffällt, schreib mir die Kennung der Aufgabe (die graue Zeile) und was nicht stimmt.</p>

      <div class="reiter" role="tablist" aria-label="Thema">
        <button v-for="t in themen" :key="t.id" type="button" role="tab" class="reiter__knopf" :class="{ 'reiter__knopf--aktiv': t.id === aktivesThema }" :aria-selected="t.id === aktivesThema" @click="waehleThema(t.id)">{{ t.name }}</button>
      </div>

      <section v-for="st in stufen" :key="st.titel" class="stufe">
        <h3>{{ st.titel }}</h3>
        <div v-for="z in st.lernziele" :key="z.name" class="ziel">
          <p class="ziel__name">{{ z.name }}</p>
          <div class="typen">
            <button v-for="t in z.typen" :key="t.vorlage" type="button" class="typ" :class="{ 'typ--aktiv': t.vorlage === vorlage }" @click="waehleTyp(t.vorlage)">
              {{ t.name.replace(/\s*\([^)]*\)\s*$/, '') }} <small>{{ t.anzahl }}</small>
            </button>
          </div>
        </div>
      </section>
    </div>

    <div v-if="vorlage" class="box">
      <div class="kopf">
        <h2>{{ aktuellerTyp?.name ?? vorlage }}</h2>
        <div class="kopf__links">
          <RouterLink v-if="aktuellerTyp" class="link" :to="{ path: `/schueler/aufgabe/${aktuellerTyp.fachId}/${aktuellerTyp.themaId}`, query: { vorlage } }">Als Kind ausprobieren</RouterLink>
          <button v-if="aufgaben.length && hatErkl(aufgaben[0])" type="button" class="link link--knopf" @click="zeigeErklaerung(aufgaben[0])">Erklärung ansehen</button>
        </div>
      </div>
      <div v-if="aufgaben.length" class="filter" role="group" aria-label="Schwierigkeit">
        <button v-for="s in ([0, 1, 2, 3] as const)" :key="s" type="button" class="filter__knopf" :class="{ 'filter__knopf--aktiv': schwere === s }" @click="schwere = s">{{ s ? SCHWER_NAME[s] : 'alle' }}</button>
        <span class="leise">{{ sichtbar.length }} von {{ aufgaben.length }} Aufgaben</span>
      </div>
      <p v-if="laedt" class="leise">Lade …</p>

      <ol class="karten">
        <li v-for="a in sichtbar" :key="a.id" class="karte">
          <div class="karte__kopf">
            <p class="karte__id">{{ a.id }} · {{ SCHWER_NAME[a.schwierigkeit ?? 2] }}</p>
            <button v-if="hatErkl(a)" type="button" class="link link--knopf link--klein" @click="zeigeErklaerung(a)">Erklärung ansehen</button>
          </div>
          <p class="karte__frage">{{ a.frage }}</p>
          <img v-if="a.bild?.svg" class="karte__bild" :src="svgUrl(a.bild.svg)" :alt="a.bild.alt" />
          <div v-if="a.plaettchenFolge || a.folge" class="karte__folge" data-thema="schueler">
            <PlaettchenFolge v-if="a.plaettchenFolge" :folge="a.plaettchenFolge" />
            <HoelzchenFolge v-if="a.folge" :folge="a.folge" :ohne-gesucht="!a.zahl" />
          </div>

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
          <ol v-else-if="a.teile" class="hinweise">
            <li v-for="(t, i) in a.teile.teile" :key="i">
              <p>{{ t.frage }}</p>
              <p v-if="t.text">{{ t.text.replace(/\{\d+\}/g, '□') }}</p>
              <p><strong>Richtige Antwort</strong> {{ teilLoesung(t) }}</p>
            </li>
          </ol>
          <div v-else-if="a.strahl?.skala" class="zahl">
            <p><strong>Zahlenstrahl</strong> {{ a.strahl.skala.start }} bis {{ a.strahl.skala.start + a.strahl.n * a.strahl.skala.schritt }} in {{ a.strahl.skala.schritt }}er-Schritten</p>
            <p><strong>Richtige Zahl</strong> {{ a.strahl.skala.start + a.strahl.z * a.strahl.skala.schritt }}</p>
          </div>
          <div v-else-if="a.zahl" class="zahl">
            <p v-if="a.zahl.rechnung">{{ a.zahl.rechnung.vor }} □ {{ a.zahl.rechnung.nach }}</p>
            <p><strong>Richtige Antwort:</strong> {{ a.zahl.term?.richtig ?? a.zahl.wert }}</p>
            <p v-if="a.zahl.weg"><strong>Lösungsweg:</strong> {{ a.zahl.weg }}</p>
            <ul v-if="a.zahl.fehler?.length" class="fehler">
              <li v-for="f in a.zahl.fehler" :key="f.wert"><strong>{{ f.wert }}</strong> → {{ f.text }}</li>
            </ul>
          </div>
          <template v-else>
            <div v-if="a.spiel" class="karte__folge" data-thema="schueler"><GrundSpiel :spiel="a.spiel" :ein="spielStart(a.spiel)" :marken="[]" gesperrt /></div>
            <p class="zahl"><strong>Richtige Antwort:</strong> {{ a.antworten[a.richtig]?.text }}</p>
            <p v-if="a.spiel" class="zahl"><strong>Lösungsweg:</strong> {{ a.antworten[a.richtig]?.feedback }}</p>
          </template>

          <ol v-if="a.hinweise.length" class="hinweise">
            <li v-for="(h, i) in a.hinweise" :key="i"><strong>Hinweis {{ i + 1 }}:</strong> {{ h }}</li>
          </ol>
        </li>
      </ol>
      <p v-if="!laedt && !aufgaben.length" class="leise">Zu diesem Typ gibt es keine Aufgaben.</p>
    </div>

    <Teleport to="body">
      <div v-if="erklaerung || mitmachAufgabe" class="erklaerungsdialog" data-thema="schueler" role="dialog" aria-modal="true" aria-label="Erklärung" @click.self="schliesse">
        <div class="erklaerungsdialog__fenster erklaerung-kompakt">
          <button type="button" class="erklaerungsdialog__schliessen" aria-label="Erklärung schliessen" title="Schliessen (Esc)" @click="schliesse">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <AufgabenErklaerung v-if="mitmachAufgabe" :key="erklaerungNr" :aufgabe="mitmachAufgabe" @fertig="schliesse" />
          <ErklaerungsKarten v-else-if="erklaerung" :key="erklaerungNr" :erklaerung="erklaerung" :faktor="1" :ohne-sperre="true" @fertig="schliesse" />
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.karte__folge { margin: var(--abstand-2) 0; border-radius: 16px; background: var(--aufg-karte); }
.pruef { max-width: 900px; }
.box { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius); border: 1px solid var(--farbe-rand); background: var(--farbe-flaeche); }
h2, p { margin: 0; }
h2 { font-size: var(--text-gross); }
.leise { color: var(--farbe-text-leise); }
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

.pruef { display: flex; flex-direction: column; gap: var(--abstand-4); }
.reiter { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.reiter__knopf { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius-rund); background: none; color: inherit; font: inherit; cursor: pointer; }
.reiter__knopf:hover { border-color: var(--farbe-akzent); }
.reiter__knopf--aktiv { background: var(--farbe-akzent); border-color: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
.stufe { display: flex; flex-direction: column; gap: var(--abstand-2); }
h3 { margin: 0; font-size: var(--text-normal); color: var(--farbe-akzent); }
.ziel { display: flex; flex-direction: column; gap: var(--abstand-1); }
.ziel__name { color: var(--farbe-text-leise); font-size: var(--text-klein, 0.9em); }
.typen { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.typ { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-3); border: 2px solid var(--farbe-rand); border-radius: var(--radius); background: none; color: inherit; font: inherit; cursor: pointer; text-align: left; }
.typ small { color: var(--farbe-text-leise); margin-left: var(--abstand-1); }
.typ:hover { border-color: var(--farbe-akzent); }
.typ--aktiv { border-color: var(--farbe-akzent); background: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
.typ--aktiv small { color: inherit; }
.kopf { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2); }
.kopf__links { display: flex; flex-wrap: wrap; gap: var(--abstand-3); }
.link { color: var(--farbe-akzent); font-weight: 700; text-decoration: underline; }
.link--knopf { background: none; border: 0; padding: 0; font: inherit; font-weight: 700; cursor: pointer; text-decoration: underline; }
.link--klein { font-size: var(--text-klein, 0.9em); }
.karte__kopf { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--abstand-2); }
</style>
