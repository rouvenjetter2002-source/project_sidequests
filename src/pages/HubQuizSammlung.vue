<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { hubKurseLaden, hubThemaLoeschen, hubThemaUmbenennen, quizKopieren, quizOrdnerAnlegen, quizSammlung, quizVerschieben, type QuizKarte, type QuizOrdner } from '../api'
import AppButton from '../components/ui/AppButton.vue'
import AppMenue from '../components/ui/AppMenue.vue'
import AppModal from '../components/ui/AppModal.vue'
import AppIcon from '../icons/AppIcon.vue'
import QuizMotiv from '../components/hub/QuizMotiv.vue'
import brueche from '../assets/design/quiz/brueche.svg'
import buch from '../assets/design/quiz/buch.svg'
import alpen from '../assets/design/hintergruende/alpen.webp'
import galaxie from '../assets/design/hintergruende/galaxie.webp'
import wald from '../assets/design/hintergruende/wald.webp'
import strand from '../assets/design/hintergruende/strand.webp'

const router = useRouter()
const kurs = ref<string>()
const liste = ref<QuizKarte[]>([])
const ordner = ref<QuizOrdner[]>([])
const filter = ref('')
const suche = ref('')
const sortierung = ref('zeit')
const laedt = ref(true)
const fehler = ref('')
const dialogFehler = ref('')
const offen = ref(false)
const aktion = ref('')
const ziel = ref<QuizKarte>()
const eingabe = ref('')
const speichert = ref(false)
const punkte = [
  { id: 'Umbenennen', text: 'Umbenennen', icon: 'stift' as const },
  { id: 'Duplizieren', text: 'Duplizieren', icon: 'kopieren' as const },
  { id: 'Verschieben', text: 'Verschieben' },
  { id: 'Löschen', text: 'Löschen', icon: 'papierkorb' as const, gefahr: true },
]
const sichtbar = computed(() => liste.value.filter(q =>
  (!filter.value || filter.value === q.ordner) && q.name.toLowerCase().includes(suche.value.trim().toLowerCase())
).sort((a,b) => {
  if (sortierung.value === 'zeit') return Date.parse(b.zeit)-Date.parse(a.zeit)
  if (sortierung.value === 'anzahl') return b.anzahl-a.anzahl
  return a.name.localeCompare(b.name,'de-CH',{numeric:true})
}))
const datum = new Intl.DateTimeFormat('de-CH',{day:'numeric',month:'short',year:'numeric'})
function motiv(q: QuizKarte) {
  if (/br[uü]ch|viertel|anteile/i.test(q.name)) return brueche
  if (/deutsch|fälle|grammatik|sprache|vokabel|lesen|englisch|französisch|wortart|verben/i.test(q.name)) return buch
  if (/schweiz|berg|alpen/i.test(q.name)) return alpen
  return [galaxie, wald, strand, alpen][q.id.charCodeAt(0)%4]
}
async function laden() {
  laedt.value = true
  fehler.value = ''
  try {
    kurs.value = (await hubKurseLaden()).find(k => k.name === 'Meine Quiz')?.id
    const daten = await quizSammlung(kurs.value)
    liste.value = daten.liste
    ordner.value = daten.ordner
  } catch { fehler.value = 'Die Sammlung konnte nicht geladen werden.' }
  finally { laedt.value = false }
}
onMounted(laden)
function oeffnen(id: string, q?: QuizKarte) {
  if (speichert.value) return
  ziel.value = q
  aktion.value = id
  eingabe.value = id === 'Duplizieren' ? q!.name.slice(0,32) + ' – Kopie' : id === 'Verschieben' ? q?.ordner ?? '' : q?.name ?? ''
  dialogFehler.value = ''
  offen.value = true
}
async function bestaetigen() {
  if (speichert.value) return
  const q = ziel.value
  const text = eingabe.value.trim().replace(/\s+/g,' ')
  const art = aktion.value
  if (!text && art !== 'Verschieben' && art !== 'Löschen') return
  speichert.value = true
  try {
    if (art === 'Ordner erstellen') filter.value = await quizOrdnerAnlegen(text)
    if (q) {
      if (art === 'Umbenennen') await hubThemaUmbenennen(q.id,text)
      if (art === 'Duplizieren') await quizKopieren(q.id,text)
      if (art === 'Löschen') await hubThemaLoeschen(q.id)
      if (art === 'Verschieben') {
        await quizVerschieben(q.id,text)
        filter.value = text
      }
    }
    offen.value = false
    suche.value = ''
    await laden()
  } catch (e) {
    dialogFehler.value = (e as {code?:string})?.code === '23505' ? 'Dieser Name ist bereits vergeben.' : e instanceof Error ? e.message : 'Das hat nicht geklappt. Versuche es nochmals.'
  } finally { speichert.value = false }
}
</script>

<template>
  <section class="sammlung">
    <RouterLink to="/lehrperson/live-quiz"><AppIcon name="winkel-links"/> Live-Quiz</RouterLink>
    <header>
      <h1>Quizsammlung</h1>
      <AppButton icon="plus" text="Quiz erstellen" @click="router.push({query:{neu:'1', ausOrdner:filter || undefined, von:'sammlung'}})"/>
    </header>
    <div class="werkzeuge">
      <label><AppIcon name="suche"/><input v-model="suche" type="search" aria-label="Quiz suchen" placeholder="Quiz suchen"/></label>
      <select v-model="sortierung" aria-label="Sortierung">
        <option value="zeit">Zuletzt bearbeitet</option><option value="name">Titel A–Z</option><option value="anzahl">Meiste Fragen</option>
      </select>
    </div>
    <div class="ordner">
      <button v-if="ordner.length" :aria-pressed="!filter" @click="filter=''">Alle</button>
      <button v-for="o in ordner" :key="o.id" :aria-pressed="filter===o.id" @click="filter=filter===o.id?'':o.id">
        <QuizMotiv art="meine"/>{{ o.name }}
      </button>
      <AppButton text="Ordner" icon="plus" variante="sekundaer" @click="oeffnen('Ordner erstellen')"/>
    </div>
    <p v-if="fehler" role="alert">{{ fehler }} <button @click="laden">Erneut versuchen</button></p>
    <p v-else-if="laedt" role="status">Quiz werden geladen …</p>
    <p v-else-if="!sichtbar.length">{{ suche ? 'Keine Treffer für diese Suche.' : filter ? 'Dieser Ordner ist leer. Erstelle hier ein Quiz oder verschiebe eines aus «Alle».' : 'Hier findest du deine selbst erstellten Quiz.' }}</p>
    <div v-else class="raster">
      <article v-for="q in sichtbar" :key="q.id">
        <img :style="q.bild ? { objectFit: 'contain' } : {}" :src="q.bild || motiv(q)" alt="" loading="lazy" @error="q.bild=undefined"/>
        <h2>{{ q.name }}</h2>
        <p>{{ q.anzahl }} {{ q.anzahl===1?'Frage':'Fragen' }} · {{ datum.format(new Date(q.zeit)) }}</p>
        <footer>
          <AppButton v-if="q.anzahl" icon="abspielen" text="Spielen" @click="router.push({query:{kurs, thema:q.id}})"/>
          <AppButton v-else icon="plus" text="Frage" @click="router.push({query:{editor:q.id,von:'sammlung'}})"/>
          <AppButton icon="stift" :text="q.name+' bearbeiten'" nur-icon variante="sekundaer" @click="router.push({query:{editor:q.id,von:'sammlung'}})"/>
          <AppMenue :label="'Weitere Aktionen für '+q.name" :punkte="punkte" @waehle="oeffnen($event,q)"/>
        </footer>
      </article>
    </div>
    <AppModal v-model:offen="offen" :titel="aktion">
      <form class="aktion" @submit.prevent="bestaetigen">
        <p v-if="aktion==='Löschen'">«{{ ziel?.name }}» mit allen Fragen in den Papierkorb verschieben?</p>
        <select v-else-if="aktion==='Verschieben'" v-model="eingabe" aria-label="Zielordner">
          <option value="">Ohne Ordner</option><option v-for="o in ordner" :key="o.id" :value="o.id">{{ o.name }}</option>
        </select>
        <input v-else v-model="eingabe" required maxlength="40" :aria-label="ziel?'Quiztitel':'Ordnername'" :placeholder="ziel?'Quiztitel':'Ordnername'"/>
        <p v-if="dialogFehler" role="alert">{{ dialogFehler }}</p>
        <AppButton :text="aktion" typ="submit" :variante="aktion==='Löschen'?'gefahr':'primaer'" :gesperrt="speichert"/>
      </form>
    </AppModal>
  </section>
</template>

<style scoped>
.sammlung,.aktion { display:grid; gap:var(--abstand-5); grid-template-columns:minmax(0,1fr); max-width:var(--quiz-breite); }
header,footer,.werkzeuge,.ordner,label,button,a { display:flex; align-items:center; gap:var(--abstand-3); }
header,.werkzeuge,.ordner { flex-wrap:wrap; justify-content:space-between; }
a { justify-self:start; color:var(--farbe-text-leise); text-decoration:none; }
h1,h2,p { margin:0; }
h2 { font-size:clamp(1.25rem,2vw,1.65rem); line-height:1.2; overflow-wrap:anywhere; }
p { color:var(--farbe-text-leise); }
label,button,input,select,article { color:inherit; background:var(--flaeche-verlauf); border:1px solid var(--farbe-rand); border-radius:var(--radius-flaeche); }
label,button,input,select { padding:var(--abstand-3) var(--abstand-4); font:inherit; font-weight:var(--gewicht-halbfett); min-height:var(--hoehe-bedienelement); }
label { flex:1 1 16rem; color:var(--farbe-text-leise); min-width:0; }
label input { background:none; border:0; padding:0; min-height:0; flex:1; min-width:0; color:var(--farbe-text); }
button,select { cursor:pointer; max-width:100%; overflow-wrap:anywhere; }
button:is(:hover,[aria-pressed=true]),label:focus-within { border-color:var(--farbe-akzent); color:var(--farbe-akzent); }
.ordner { justify-content:flex-start; }
.ordner svg { width:2rem; flex:none; }
.ordner button { padding-block:var(--abstand-2); }
.raster { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--abstand-4); }
article { display:flex; flex-direction:column; gap:var(--abstand-2); padding:var(--abstand-4); box-shadow:var(--schatten-flaeche); }
img { width:calc(100% + 2 * var(--abstand-4)); margin:calc(-1 * var(--abstand-4)) calc(-1 * var(--abstand-4)) var(--abstand-2); aspect-ratio:2/1; object-fit:cover; border-radius:var(--radius-flaeche) var(--radius-flaeche) 0 0; }
footer { margin-top:auto; padding-top:var(--abstand-3); gap:var(--abstand-2); }
footer > :first-child { margin-right:auto; }
@media(max-width:64rem) { .raster { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media(max-width:42rem) { .raster { grid-template-columns:minmax(0,1fr); } .werkzeuge select { width:100%; } }
</style>
