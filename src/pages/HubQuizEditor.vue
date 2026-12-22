<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRouter } from 'vue-router'
import { ANTWORT_MAX, ERKLAERUNG_MAX, FRAGE_MAX, THEMENNAME_MAX, entwurfFehler, entwurfKopie, hubAufgabenLaden, hubAufgabeLoeschen, hubBilderAufraeumen, hubThemaLaden, hubThemaUmbenennen, leererEntwurf, quizFrageSpeichern, type AufgabenEntwurf, type HubThema } from '../api'
import AppIcon from '../icons/AppIcon.vue'
import AppButton from '../components/ui/AppButton.vue'
import HubBildFeld from '../components/hub/HubBildFeld.vue'

const props = defineProps<{ themaId: string }>()
const router = useRouter()
const thema = ref<HubThema>()
const titel = ref('')
const liste = ref<{ id?: string; frage: string }[]>([])
const daten = new Map<string, AufgabenEntwurf>()
const index = ref(0)
const e = ref(leererEntwurf())
const aktiv = computed(() => liste.value[index.value])
const mehrfach = computed(() => e.value.neu?.art === 'mehrfach' ? e.value.neu.d : null)
const antworten = computed(() => mehrfach.value?.antworten ?? e.value.antworten)
const laedt = ref(true)
const upload = ref(false)
const schreibt = ref(false)
const fehler = ref('')
const bilder = new Set<string>()
const letzteVersion = ref('')
const version = computed(() => JSON.stringify([titel.value, e.value]))
const offen = computed(() => !laedt.value && version.value !== letzteVersion.value)
const leer = computed(() => !aktiv.value?.id && !e.value.frage && !e.value.bild && !e.value.erklaerung && e.value.art === 'auswahl' && !antworten.value.some(Boolean))
let timer: number | undefined

function richtig(i: number) {
  if (mehrfach.value) return mehrfach.value.richtig[i]
  if (e.value.art === 'stimmt') return e.value.stimmt === (i === 0)
  return e.value.richtig === i
}
function markieren(i: number) {
  if (mehrfach.value) mehrfach.value.richtig[i] = !mehrfach.value.richtig[i]
  else {
    e.value.richtig = i
    if (e.value.art === 'stimmt') e.value.stimmt = i === 0
  }
}
function artWechsel(feld: HTMLSelectElement) {
  const art = feld.value as AufgabenEntwurf['art']
  feld.value = e.value.art
  if (aktiv.value?.id || schreibt.value) return
  if (art === 'stimmt' && antworten.value.some(Boolean) && !window.confirm('Antworttexte durch «Stimmt» und «Stimmt nicht» ersetzen?')) return
  const alt = e.value
  const neu = leererEntwurf(art)
  neu.frage = alt.frage
  neu.bild = alt.bild
  neu.erklaerung = alt.erklaerung
  const texte = alt.art === 'stimmt' ? ['', '', '', ''] : [...antworten.value]
  if (neu.neu?.art === 'mehrfach') {
    neu.neu.d.antworten = texte
    neu.neu.d.richtig = texte.map(() => false)
  } else if (art === 'auswahl') {
    neu.antworten = texte
    neu.richtig = -1
  }
  e.value = neu
}
function entfernen(i: number) {
  antworten.value.splice(i, 1)
  if (mehrfach.value) mehrfach.value.richtig.splice(i, 1)
  else if (e.value.richtig === i) e.value.richtig = -1
  else if (e.value.richtig > i) e.value.richtig--
}
function automatisch() {
  const loesungen = antworten.value.filter((_,i) => richtig(i))
  const text = 'Richtig: ' + loesungen.join(' · ')
  return text.length <= ERKLAERUNG_MAX ? text : 'Richtig sind ' + loesungen.length + ' Antworten.'
}
const entwurf = computed(() => {
  const kopie = entwurfKopie(e.value)
  if (!kopie.erklaerung.trim()) kopie.erklaerung = automatisch()
  return kopie
})
const hinweis = computed(() => {
  if (!titel.value.trim()) return 'Gib deinem Quiz einen Titel.'
  const f = entwurfFehler(entwurf.value)
  const wert = Object.values(f)[0]
  return typeof wert === 'object' ? String(Object.values(wert)[0]) : String(wert ?? '')
})
function laden(i: number) {
  clearTimeout(timer)
  index.value = i
  const id = aktiv.value?.id
  if (id) {
    e.value = entwurfKopie(daten.get(id)!)
    if (e.value.erklaerung === automatisch()) e.value.erklaerung = ''
  } else {
    e.value = leererEntwurf()
    e.value.antworten = ['', '', '', '']
    e.value.richtig = -1
  }
  letzteVersion.value = version.value
  fehler.value = ''
}
async function sichern() {
  if (schreibt.value || upload.value || !thema.value) return false
  if (!offen.value) return true
  if ((hinweis.value && !leer.value) || !titel.value.trim()) return false
  clearTimeout(timer)
  schreibt.value = true
  fehler.value = ''
  const stand = version.value
  const name = titel.value.trim()
  const datenstand = entwurf.value
  const nurTitel = leer.value
  try {
    if (name !== thema.value.name) {
      await hubThemaUmbenennen(props.themaId, name)
      thema.value.name = name
    }
    if (!nurTitel) {
      const id = await quizFrageSpeichern(props.themaId, datenstand, aktiv.value.id)
      aktiv.value.id = id
      aktiv.value.frage = datenstand.frage
      daten.set(id, datenstand)
    }
    letzteVersion.value = stand
    return version.value === stand
  } catch (err) {
    fehler.value = err instanceof Error ? err.message : 'Speichern fehlgeschlagen.'
    return false
  } finally {
    schreibt.value = false
    if (stand !== version.value) planen()
  }
}
function planen() {
  clearTimeout(timer)
  if (offen.value && !upload.value && !schreibt.value) timer = window.setTimeout(sichern, 800)
}
watch([version, upload], planen)
async function wechseln(i: number) {
  if (i === index.value || !await sichern()) return
  if (!aktiv.value.id) liste.value.pop()
  if (i >= liste.value.length) liste.value.push({ frage: '' })
  laden(Math.min(i, liste.value.length-1))
}
async function loeschen() {
  if (!window.confirm('Diese Frage wirklich entfernen?')) return
  clearTimeout(timer)
  schreibt.value = true
  try {
    const id = aktiv.value.id
    if (id) await hubAufgabeLoeschen(id)
    if (thema.value) titel.value = thema.value.name
    liste.value.splice(index.value, 1)
    if (!liste.value.length) liste.value.push({ frage: '' })
    laden(Math.min(index.value, liste.value.length-1))
  } catch { fehler.value = 'Die Frage konnte nicht entfernt werden.' }
  finally { schreibt.value = false }
}
async function verlassen() {
  if (schreibt.value || upload.value) return false
  if (!offen.value || await sichern()) return true
  return window.confirm('Ungespeicherte Änderungen verwerfen?')
}
onBeforeRouteLeave(verlassen)
onBeforeRouteUpdate(verlassen)
function warnen(event: BeforeUnloadEvent) {
  if (offen.value || upload.value || schreibt.value) { event.preventDefault(); event.returnValue = '' }
}
onMounted(async () => {
  window.addEventListener('beforeunload', warnen)
  try {
    const [t, aufgaben] = await Promise.all([hubThemaLaden(props.themaId), hubAufgabenLaden(props.themaId)])
    if (!t) throw new Error()
    for (const a of aufgaben) {
      if (!['auswahl','stimmt','mehrfach'].includes(a.art)) continue
      daten.set(a.id, a)
      liste.value.push({ id: a.id, frage: a.frage })
    }
    if (!liste.value.length) liste.value.push({ frage: '' })
    thema.value = t
    titel.value = t.name
    laden(0)
  } catch { fehler.value = 'Das Quiz konnte nicht geladen werden.' }
  finally { laedt.value = false }
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', warnen)
  clearTimeout(timer)
  if (bilder.size) void hubBilderAufraeumen([...bilder]).catch(() => undefined)
})
</script>

<template>
  <section class="editor">
    <header>
      <RouterLink :to="$route.query.von === 'sammlung' ? '/lehrperson/live-quiz?sammlung=1' : '/lehrperson/live-quiz'"><AppIcon name="winkel-links"/> Zurück</RouterLink>
      <label v-if="thema" class="titel"><input v-model="titel" :maxlength="THEMENNAME_MAX" aria-label="Quiztitel" /><AppIcon name="stift" :size="18"/></label>
      <span role="status">{{ laedt ? 'Laden …' : schreibt || upload ? 'Speichern …' : offen ? 'Ungespeichert' : aktiv?.id ? '✓ Gespeichert' : '' }}</span>
      <AppButton v-if="thema" text="Weiter" icon="pfeil-rechts" icon-rechts :gesperrt="schreibt || upload || !!hinweis || !!fehler" @click="router.push({query:{kurs:thema.kursId,thema:thema.id}})"/>
    </header>
    <p v-if="fehler" role="alert">{{ fehler }} <button v-if="offen" @click="sichern">Erneut speichern</button></p>
    <div v-if="thema" class="raster">
      <aside>
        <h2>Fragen</h2>
        <button v-for="(q,i) in liste" :key="i" class="mini" :aria-current="i===index" :disabled="schreibt || upload" @click="wechseln(i)">
          <b>{{ i+1 }}</b> {{ (i===index ? e.frage : q.frage) || 'Neue Frage' }}
        </button>
        <AppButton text="+ Frage" variante="sekundaer" :gesperrt="!!hinweis || upload || schreibt" @click="wechseln(liste.length)"/>
      </aside>
      <article>
        <strong class="nummer">Frage {{ index+1 }} von {{ liste.length }}</strong>
        <textarea v-model="e.frage" :maxlength="FRAGE_MAX" rows="1" aria-label="Frage" placeholder="Schreibe deine Frage …"/>
        <HubBildFeld :key="index + ':' + (aktiv?.id || 'neu')" v-model="e.bild" label="Bild zur Frage" @laden="upload = $event" @hochgeladen="bilder.add($event)"/>
        <div class="antworten" data-thema="schueler">
          <div v-for="(_,i) in antworten" :key="i" class="antwort" :class="['antwort--' + 'abcdef'[i], { korrekt: richtig(i) }]">
            <span class="antwort__buchstabe" aria-hidden="true">{{ 'ABCDEF'[i] }}</span>
            <textarea v-model="antworten[i]" :readonly="e.art==='stimmt'" :aria-label="'Antwort '+(i+1)" :maxlength="ANTWORT_MAX" rows="1" :placeholder="'Antwort '+(i+1)"/>
            <button :aria-pressed="richtig(i)" :aria-label="'Antwort '+(i+1)+' als richtig markieren'" @click="markieren(i)">{{ richtig(i) ? '✓' : '' }}</button>
            <button v-if="antworten.length>2" :aria-label="'Antwort '+(i+1)+' entfernen'" @click="entfernen(i)" title="Antwort entfernen"><AppIcon name="papierkorb" :size="17"/></button>
          </div>
        </div>
        <AppButton variante="sekundaer" text="+ Antwort" v-if="e.art!=='stimmt' && antworten.length<6" @click="antworten.push(''); mehrfach?.richtig.push(false)"/>
        <p v-if="hinweis" role="status">{{ hinweis }}</p>
      </article>
      <aside>
        <label>Fragetyp
          <select :value="e.art" :disabled="!!aktiv.id || schreibt" @change="artWechsel($event.target as HTMLSelectElement)">
            <option value="auswahl">Eine Antwort</option>
            <option value="mehrfach">Mehrere Antworten</option>
            <option value="stimmt">Stimmt / Stimmt nicht</option>
          </select>
        </label>
        <p>Tippe auf den Kreis neben jeder richtigen Antwort.</p>
        <label>Erklärung (optional)
          <textarea v-model="e.erklaerung" rows="4" :maxlength="ERKLAERUNG_MAX" placeholder="Warum ist die Antwort richtig?"/>
        </label>
        <AppButton text="Frage entfernen" variante="sekundaer" icon="papierkorb" :gesperrt="schreibt || upload" @click="loeschen"/>
      </aside>
    </div>
  </section>
</template>

<style scoped src="../styles/quizAntwort.css"></style>
<style scoped>
.editor,aside,article,label { display:flex; flex-direction:column; gap:var(--abstand-4); min-width:0; }
header { display:flex; align-items:center; gap:var(--abstand-3); }
header { flex-wrap:wrap; }
header input { flex:1; min-width:10rem; font-size:var(--text-abschnitt); }
.raster,.antworten { display:grid; gap:var(--abstand-4); }
.raster { grid-template-columns:minmax(11rem,1fr) minmax(0,3fr) minmax(13rem,1fr); align-items:start; }
.antworten { grid-template-columns:repeat(2,minmax(0,1fr)); }
aside,article { background:var(--flaeche-verlauf); padding:var(--abstand-4); border:1px solid var(--flaeche-rand); border-radius:var(--radius-flaeche); }
aside:first-child { max-height:75vh; overflow:auto; }
h2,p { margin:0; }
p,header span,a { color:var(--farbe-text-leise); }
button.mini,input,textarea,select { font:inherit; font-weight:var(--gewicht-halbfett); color:inherit; background:var(--hub-knopf-ruhig); border:1px solid transparent; border-radius:var(--hub-knopf-radius); padding:var(--abstand-3); }
button,select { cursor:pointer; }
button:disabled { opacity:.6; cursor:default; }
.mini { text-align:left; overflow-wrap:anywhere; }
.mini[aria-current=true],button:hover { border-color:var(--farbe-akzent); }
article > textarea { font-size:var(--text-abschnitt); font-weight:var(--gewicht-fett); }
textarea { resize:vertical; min-width:0; }
textarea::placeholder,input::placeholder { color:inherit; opacity:.8; }
header a,.titel { display:flex; flex-direction:row; align-items:center; gap:var(--abstand-2); text-decoration:none; }
.titel { flex:1; color:var(--farbe-text-leise); }
.titel input { min-width:0; flex:1; color:var(--farbe-text); background:transparent; font-size:clamp(1.25rem,2.4vw,2rem); font-weight:var(--gewicht-fett); }
.titel input:hover,.titel input:focus { background:var(--hub-knopf-ruhig); }
.mini { display:flex; align-items:center; gap:var(--abstand-2); font-size:var(--text-klein); }
.mini b { display:grid; place-items:center; flex:none; width:1.8rem; height:1.8rem; border-radius:var(--radius-klein); background:var(--farbe-flaeche); }
.mini[aria-current=true] b { background:var(--farbe-akzent); color:var(--farbe-auf-akzent); }
.nummer { color:var(--farbe-akzent); text-align:center; }
article { padding:var(--abstand-5); gap:var(--abstand-5); }
article textarea { resize:none; field-sizing:content; max-height:12rem; }
article > textarea { font-size:clamp(1.45rem,2.25vw,2rem); text-align:center; line-height:1.2; padding:var(--abstand-2); background:transparent; }
article > textarea:is(:hover,:focus,:placeholder-shown) { background:var(--hub-knopf-ruhig); }
article :deep(.bildfeld legend),article :deep(.ablage .klein) { display:none; }
article :deep(.ablage) { flex-direction:row; min-height:var(--hoehe-bedienelement); padding:var(--abstand-3); }
.antworten { gap:var(--abstand-5); }
.antworten .antwort { position:relative; padding:var(--abstand-3); cursor:default; gap:var(--abstand-2); height:auto; min-height:5.4rem; font-size:clamp(1.2rem,1.7vw,1.6rem); }
.antwort:last-child:nth-child(odd) { grid-column:1/-1; }
.antwort .antwort__buchstabe { width:2.25rem; height:2.25rem; font-size:1.25rem; }
.antwort textarea { flex:1; padding:var(--abstand-1); background:transparent; font:inherit; line-height:1.25; }
.antwort textarea:focus { outline:2px solid currentColor; }
.antwort button { display:grid; place-items:center; padding:0; font:inherit; color:inherit; border:none; background:transparent; }
.antwort button[aria-pressed] { flex:none; width:2rem; height:2rem; border:2px solid currentColor; border-radius:50%; }
.antwort button[aria-pressed=true] { color:var(--aufg-knopf-text); background:var(--aufg-richtig-ring); border-color:var(--aufg-frage-text); }
.antwort.korrekt { outline:3px solid var(--aufg-richtig-ring); outline-offset:3px; }
.antwort button[title] { position:absolute; top:-.55rem; right:-.5rem; border-radius:50%; background:var(--aufg-karte); width:1.75rem; height:1.75rem; color:var(--aufg-frage-text); }
@media (hover:hover) {
  .antwort:not(:hover,:focus-within) button[title] { opacity:0; }
}
aside:last-child label { font-weight:var(--gewicht-halbfett); gap:var(--abstand-2); }
aside:last-child p { font-size:var(--text-klein); }
aside:last-child select:disabled { opacity:1; }
@media(max-width:64rem) {
  .raster { grid-template-columns:1fr; }
  aside:first-child { flex-direction:row; align-items:center; max-width:100%; }
  aside:first-child > * { flex-shrink:0; max-width:12rem; }
  aside:last-child { display:contents; }
  aside:last-child label:first-child { grid-row:2; flex-direction:row; align-items:center; justify-content:space-between; }
  aside:first-child h2 { display:none; }
  aside:first-child > :last-child { position:sticky; right:0; }
  aside:last-child p { display:none; }
}
@media(max-width:40rem) {
  .antworten { grid-template-columns:1fr; }
  .titel { order:1; flex-basis:100%; }
  article { padding:var(--abstand-3); }
  article :deep(.ablage .leise) { display:none; }
}
</style>
