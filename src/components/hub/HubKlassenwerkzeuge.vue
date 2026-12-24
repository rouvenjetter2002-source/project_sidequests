<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { anzahlGruppen, gruppenAnpassen, gruppenNamen, gruppeWechseln, neuEinteilen, plaeneLaden, planLoeschen, planSpeichern, type Gruppenplan, type HubKlasse } from '../../api'
import AppIcon from '../../icons/AppIcon.vue'
import AppButton from '../ui/AppButton.vue'
import AppMenue from '../ui/AppMenue.vue'
import AppInput from '../ui/AppInput.vue'
import HubZufall from './HubZufall.vue'
import HubWhiteboardReiter from './HubWhiteboardReiter.vue'
import HubAktuellesReiter from './HubAktuellesReiter.vue'
import HubBeamerReiter from './HubBeamerReiter.vue'

const symbole = ['raute', 'stern', 'abzeichen', 'gluehbirne', 'buch', 'zufall'] as const
const props = defineProps<{ klasse: HubKlasse }>()
const route = useRoute()
const router = useRouter()
const dialog = ref<HTMLDialogElement>()

const werkzeuge = [
  { id: 'gruppen', name: 'Gruppen bilden', icon: 'gruppe' },
  { id: 'zufall', name: 'Zufallsauswahl', icon: 'zufall' },
  { id: 'whiteboard', name: 'Whiteboard', icon: 'tafel' },
  { id: 'beamer', name: 'Einstieg am Beamer', icon: 'vollbild' },
  { id: 'aktuelles', name: 'Aktuelles', icon: 'glocke' },
] as const
type Werkzeug = typeof werkzeuge[number]['id']
const werkzeug = ref<Werkzeug>('gruppen')
const mitKlassenliste = computed(() => werkzeug.value === 'gruppen' || werkzeug.value === 'zufall')
const beamer = ref(false)

// Alte Lesezeichen öffnen dasselbe Fenster wie der Knopf in der Klasse.
const startblatt = ref(route.meta.reiter === 'whiteboard' && typeof route.query.blatt === 'string' ? route.query.blatt : '')
/** Aus einem anderen Bereich der Klasse direkt ein Blatt öffnen */
function blattOeffnen(id: string) {
  startblatt.value = id
  direktOeffnen('whiteboard')
}
defineExpose({ blattOeffnen })
onMounted(() => {
  const ziel = route.meta.reiter
  if (ziel === 'whiteboard' || ziel === 'aktuelles') {
    werkzeug.value = ziel
    void oeffnen()
    void router.replace(`/lehrperson/klasse/${props.klasse.id}`)
  }
})

function waehlen(id: Werkzeug) {
  if (arbeitet.value || id === werkzeug.value) return
  wechsel('')
  werkzeug.value = id
  dialog.value?.scrollTo(0, 0)
}

/* Der Knopf zeigt zuerst die Werkzeuge, ein Klick öffnet das Fenster gleich beim richtigen */
const menuePunkte = werkzeuge.map((w) => ({ id: w.id, text: w.name, icon: w.icon }))
function direktOeffnen(id: string) {
  const w = werkzeuge.find((x) => x.id === id)
  if (w) waehlen(w.id)
  void oeffnen()
}

const panel = ref<'anwesenheit' | 'speichern' | 'laden' | ''>('')
const personen = ref<{ id: string; name: string }[]>([])
const namen = computed(() => new Map(personen.value.map(p => [p.id, p.name])))
const abwesend = ref<string[]>([])
const dabei = computed(() => personen.value.filter(p => !abwesend.value.includes(p.id)).map(p => p.id))
const gruppen = ref<string[][]>([])
const modus = ref('groesse')
const groesse = ref(3)
const anzahl = ref(3)
const zahl = computed(() => anzahlGruppen(dabei.value.length, modus.value, modus.value === 'anzahl' ? anzahl.value : groesse.value))
const manuell = ref(false)
const aktiv = ref('')
const ziel = ref(-1)
const planName = ref('')
const plaene = ref<Gruppenplan[]>([])
const loeschId = ref('')
const meldung = ref('')
const fehler = ref('')
const laedt = ref(false)
const arbeitet = ref(false)

function schliessen() {
  if (arbeitet.value) return
  if (beamer.value) beamer.value = false
  else if (aktiv.value) aktiv.value = ''
  else if (panel.value) wechsel('')
  else dialog.value?.close()
}
function wechsel(wert: typeof panel.value) {
  if (arbeitet.value) return
  panel.value = panel.value === wert ? '' : wert
  fehler.value = meldung.value = aktiv.value = loeschId.value = ''
}
function mischen() {
  wechsel('')
  manuell.value = false
  gruppen.value = neuEinteilen(dabei.value, zahl.value)
}
function einstellung(art: string, n: number) {
  modus.value = art
  if (art === 'anzahl') anzahl.value = n
  else groesse.value = n
  mischen()
}
function modusWechseln(event: Event) {
  const art = (event.target as HTMLSelectElement).value
  einstellung(art, art === 'anzahl' ? Math.min(anzahl.value, dabei.value.length) : groesse.value)
}
function anwesenheit() {
  if (modus.value === 'anzahl') anzahl.value = Math.min(anzahl.value, Math.max(1, dabei.value.length))
  if (dabei.value.length < 2) manuell.value = false
  const angepasst = gruppenAnpassen(gruppen.value, dabei.value)
  const groessen = angepasst.map(g => g.length)
  const ungleich = Math.max(...groessen) - Math.min(...groessen) > 1
  gruppen.value = !manuell.value && (zahl.value !== angepasst.length || ungleich)
    ? neuEinteilen(dabei.value, zahl.value)
    : angepasst
  if (modus.value === 'anzahl' && gruppen.value.length) anzahl.value = gruppen.value.length
  aktiv.value = ''
}
async function oeffnen() {
  wechsel('')
  beamer.value = false
  dialog.value?.showModal()
  dialog.value?.scrollTo(0, 0)
  if (laedt.value) return
  laedt.value = true
  try {
    const neu = await gruppenNamen(props.klasse.id)
    const bisher = personen.value.map(p => p.id).join()
    personen.value = neu
    abwesend.value = abwesend.value.filter(id => namen.value.has(id))
    if (!gruppen.value.length) mischen()
    else if (bisher !== neu.map(p => p.id).join()) anwesenheit()
  } catch (e) {
    personen.value = []
    fehler.value = (e as Error).message
  } finally {
    laedt.value = false
  }
}
function bewegen(index: number) {
  ziel.value = -1
  if (!aktiv.value) return
  if (!gruppen.value[index]?.includes(aktiv.value)) {
    gruppen.value = gruppeWechseln(gruppen.value, aktiv.value, index)
    manuell.value = true
    if (modus.value === 'anzahl') anzahl.value = gruppen.value.length
  }
  aktiv.value = meldung.value = ''
}
function ziehen(e: DragEvent, id: string) {
  aktiv.value = id
  e.dataTransfer?.setData('text/plain', namen.value.get(id) ?? '')
}
function auswaehlen(id: string, index: number) {
  if (aktiv.value && !gruppen.value[index]?.includes(aktiv.value)) bewegen(index)
  else aktiv.value = aktiv.value === id ? '' : id
}
watch(beamer, () => { aktiv.value = ''; dialog.value?.scrollTo(0, 0) })

async function ausfuehren(fn: () => Promise<void>) {
  if (arbeitet.value) return
  arbeitet.value = true
  fehler.value = ''
  try { await fn() }
  catch (e) { fehler.value = (e as Error).message }
  finally { arbeitet.value = false }
}
function speichern() {
  const name = planName.value.trim()
  if (!name || name.length > 60) return
  void ausfuehren(async () => {
    await planSpeichern(props.klasse.id, name, gruppen.value)
    meldung.value = `«${name}» gespeichert.`
    panel.value = ''
    planName.value = ''
  })
}
function laden() {
  wechsel('laden')
  if (panel.value !== 'laden') return
  plaene.value = []
  void ausfuehren(async () => { plaene.value = await plaeneLaden(props.klasse.id) })
}
function oeffnePlan(p: Gruppenplan) {
  wechsel('')
  const alt = new Set(p.gruppen.flat())
  const neu = dabei.value.filter(id => !alt.has(id))
  manuell.value = true
  gruppen.value = gruppenAnpassen(p.gruppen, dabei.value)
  modus.value = 'anzahl'
  anzahl.value = gruppen.value.length || 1
  meldung.value = `«${p.name}» geladen.` + (neu.length ? ` Zusätzlich eingeteilt: ${neu.map(id => namen.value.get(id)).join(', ')}.` : '')
}
function loeschen(id: string) {
  void ausfuehren(async () => {
    await planLoeschen(props.klasse.id, id)
    plaene.value = plaene.value.filter(p => p.id !== id)
    loeschId.value = ''
  })
}
</script>

<template>
  <AppMenue :punkte="menuePunkte" label="Klassenwerkzeuge" knopf-text="Klassenwerkzeuge" knopf-icon="art-gruppen" knopf-art="neben" @waehle="direktOeffnen" />
  <dialog ref="dialog" class="werkzeuge" :class="{ beamer, kompakt: gruppen.length > 8 }" aria-label="Klassenwerkzeuge" @cancel.prevent="schliessen">
    <div class="rahmen">
      <header class="zeile">
        <div class="titel">
          <p>{{ klasse.name }}</p>
          <h2>{{ beamer ? (werkzeug === 'zufall' ? 'Zufallsauswahl' : 'Gruppeneinteilung') : 'Klassenwerkzeuge' }}</h2>
        </div>
        <div class="zeile">
          <AppButton v-if="mitKlassenliste && !beamer && !laedt && personen.length" :text="`${dabei.length} von ${personen.length} anwesend`" icon="personen"
            variante="sekundaer" :gesperrt="arbeitet" :aria-expanded="panel === 'anwesenheit'" @click="wechsel('anwesenheit')" />
          <AppButton v-if="mitKlassenliste && !laedt && dabei.length" :icon="beamer ? 'vollbild-aus' : 'vollbild'" :text="beamer ? 'Beameransicht beenden' : 'Beameransicht'"
            variante="sekundaer" :gesperrt="arbeitet" @click="wechsel(''); beamer = !beamer" />
          <AppButton v-if="!beamer" class="schliessen" text="Schliessen" icon="schliessen" nur-icon variante="sekundaer" :gesperrt="arbeitet" @click="dialog?.close()" />
        </div>
      </header>
      <div v-if="!beamer" class="zeile navigation">
        <div class="tabs" role="group" aria-label="Werkzeug wählen">
          <button v-for="tab in werkzeuge" :key="tab.id" type="button" :aria-pressed="werkzeug === tab.id" :disabled="arbeitet" @click="waehlen(tab.id)">
            <AppIcon :name="tab.icon" />{{ tab.name }}
          </button>
        </div>
        <div v-if="werkzeug === 'gruppen' && !laedt && personen.length" class="zeile">
          <AppButton text="Gespeicherte Gruppen" icon="verlauf" variante="sekundaer" groesse="klein" :gesperrt="arbeitet" @click="laden" />
          <AppButton text="Speichern" icon="merken" variante="sekundaer" groesse="klein" :gesperrt="arbeitet || !dabei.length" @click="wechsel('speichern')" />
        </div>
      </div>
      <KeepAlive>
        <HubWhiteboardReiter v-if="werkzeug === 'whiteboard'" :key="startblatt" :klasse="klasse" :startblatt="startblatt" />
        <HubBeamerReiter v-else-if="werkzeug === 'beamer'" @oeffnen="dialog?.close()" />
        <HubAktuellesReiter v-else-if="werkzeug === 'aktuelles'" :klasse="klasse" />
      </KeepAlive>
      <p v-if="mitKlassenliste && laedt" role="status">Klassenliste wird geladen …</p>
      <p v-else-if="mitKlassenliste && !personen.length && !fehler">Füge zuerst Schüler zur Klasse hinzu.</p>
      <div v-if="personen.length" v-show="mitKlassenliste && !laedt" class="werkzeug-inhalt">
        <section v-if="panel === 'anwesenheit'" class="box">
          <div class="zeile">
            <h3>Wer ist heute dabei?</h3>
            <AppButton text="Alle anwesend" variante="sekundaer" groesse="klein" @click="abwesend = []; anwesenheit()" />
            <AppButton text="Fertig" groesse="klein" @click="wechsel('')" />
          </div>
          <div class="zeile">
            <button v-for="p in personen" :key="p.id" class="person" :aria-pressed="!abwesend.includes(p.id)"
              @click="abwesend = abwesend.includes(p.id) ? abwesend.filter(id => id !== p.id) : [...abwesend,p.id]; anwesenheit()">
              <AppIcon :name="abwesend.includes(p.id) ? 'plus' : 'haken'" :size="16" />{{ p.name }}
            </button>
          </div>
        </section>
        <form v-if="panel === 'speichern'" class="box zeile" @submit.prevent="speichern">
          <AppInput v-model="planName" label="Name der Einteilung" platzhalter="z. B. Projektwoche" />
          <AppButton text="Gruppen speichern" typ="submit" :gesperrt="arbeitet || !planName.trim() || planName.trim().length > 60" />
          <AppButton text="Abbrechen" variante="sekundaer" :gesperrt="arbeitet" @click="wechsel('')" />
          <p v-if="planName.trim().length > 60">Höchstens 60 Zeichen.</p>
        </form>
        <section v-if="panel === 'laden'" class="box">
          <p v-if="arbeitet">Einen Moment …</p>
          <p v-else-if="!plaene.length && !fehler">Noch keine Gruppen gespeichert.</p>
          <div v-for="p in plaene" :key="p.id" class="zeile">
            <strong>{{ p.name }}</strong>
            <template v-if="loeschId === p.id">
              <AppButton text="Einteilung löschen" variante="gefahr" groesse="klein" :gesperrt="arbeitet" @click="loeschen(p.id)" />
              <AppButton text="Abbrechen" variante="sekundaer" groesse="klein" :gesperrt="arbeitet" @click="loeschId = ''" />
            </template>
            <template v-else>
              <AppButton text="Laden" groesse="klein" :gesperrt="arbeitet || !dabei.length || !p.gruppen.length" @click="oeffnePlan(p)" />
              <AppButton :text="`«${p.name}» löschen`" icon="papierkorb" nur-icon variante="sekundaer" groesse="klein" :gesperrt="arbeitet" @click="loeschId = p.id" />
            </template>
          </div>
        </section>
        <p v-if="!dabei.length">Niemand anwesend. Wähle oben die anwesenden Schüler aus.</p>
        <div v-show="werkzeug === 'gruppen' && dabei.length" class="gruppen">
          <div v-if="!beamer" class="zeile einstellungen" :inert="arbeitet">
            <select aria-label="Einteilung nach" :value="modus" @change="modusWechseln">
              <option value="groesse">Gruppengrösse</option>
              <option value="anzahl">Anzahl Gruppen</option>
            </select>
            <div v-if="modus === 'groesse'" class="zeile groessen" role="group" aria-label="Gewünschte Gruppengrösse">
              <button v-for="n in [2,3,4,5,6]" :key="n" :aria-pressed="groesse === n" @click="einstellung('groesse', n)">{{ n }}er</button>
            </div>
            <select v-else aria-label="Anzahl Gruppen" :value="anzahl" @change="einstellung('anzahl', Number(($event.target as HTMLSelectElement).value))">
              <option v-for="n in dabei.length" :key="n" :value="n">{{ n }} {{ n === 1 ? 'Gruppe' : 'Gruppen' }}</option>
            </select>
            <AppButton text="Neu mischen" icon="mischen" @click="mischen" />
          </div>
          <p v-if="!beamer && meldung" role="status" class="meldung">{{ meldung }}</p>
          <div class="karten">
            <article v-for="(g, i) in gruppen" :key="i" :class="{ ziel: ziel === i || (aktiv && !g.includes(aktiv)) }"
              @dragover.prevent="ziel = i" @drop.prevent="bewegen(i)">
              <h3>
                <button v-if="aktiv && !g.includes(aktiv)" class="hier" @click="bewegen(i)">In Gruppe {{ i + 1 }} verschieben</button>
                <template v-else><span class="nummer"><AppIcon :name="symbole[i % symbole.length]!" /></span> Gruppe {{ i + 1 }} <small v-if="!beamer"><AppIcon name="personen" :size="16" /> {{ g.length }}</small></template>
              </h3>
              <ul>
                <li v-for="id in g" :key="id">
                  <span v-if="beamer">{{ namen.get(id) }}</span>
                  <button v-else class="mitglied" draggable="true" :aria-pressed="aktiv === id" :disabled="arbeitet"
                    @dragstart="ziehen($event, id)" @dragend="aktiv = ''; ziel = -1" @click="auswaehlen(id, i)">
                    {{ namen.get(id) }}<AppIcon name="ziehen" :size="18" />
                  </button>
                </li>
              </ul>
            </article>
          </div>
          <p v-if="!beamer && gruppen.length > 1" class="tipp">
            <template v-if="aktiv">{{ namen.get(aktiv) }} verschieben · Wähle eine Gruppe. <button @click="aktiv = ''">Abbrechen</button></template>
            <template v-else>Ziehe einen Namen in eine andere Gruppe oder tippe ihn an.</template>
          </p>
        </div>
        <HubZufall v-show="werkzeug === 'zufall' && dabei.length" :gruppen="gruppen" :namen="namen" :beamer="beamer" />
      </div>
      <p v-if="mitKlassenliste && fehler" role="alert">{{ fehler }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.werkzeuge {
  width: min(var(--werkzeuge-breite), 96vw);
  max-width: none;
  --fensterhoehe: 94dvh;
  max-height: var(--fensterhoehe);
  padding: 0;
  color: var(--farbe-text);
  background: var(--hub-hintergrund);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  box-shadow: var(--schatten-leiste);
  overscroll-behavior: contain;
}
.werkzeuge::backdrop { background: var(--farbe-abdunkeln); backdrop-filter: var(--unschaerfe-kopf); }
.werkzeug-inhalt { display: contents; }
.rahmen, .gruppen { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--abstand-5); }
.rahmen { padding: var(--abstand-6); overflow-wrap: anywhere; }
.werkzeuge:has(:deep(.whiteboard)) { width: min(var(--tafel-breite), 96vw); }
.rahmen:has(:deep(.whiteboard)) {
  padding-block: var(--abstand-5);
  gap: var(--abstand-4);
  height: calc(var(--fensterhoehe) - 2 * var(--linie-duenn));
  grid-template-rows: auto auto 1fr;
}
/* Beameransicht auch in Browsern ohne Systemvollbild. */
.werkzeuge:has(:deep(.whiteboard--vollbild)) {
  width: 100vw;
  max-height: 100dvh;
  border: none;
  border-radius: 0;
}
.rahmen:has(:deep(.whiteboard--vollbild)) {
  padding: 0;
  height: 100dvh;
  grid-template-rows: minmax(0, 1fr);
}
.rahmen:has(:deep(.whiteboard--vollbild)) > .zeile { display: none; }
.zeile { display: flex; align-items: center; gap: var(--abstand-3); flex-wrap: wrap; }
.zeile > :not(button) { min-width: 0; }
header, .navigation { justify-content: space-between; }
h2, h3, p, ul { margin: 0; }
h2 { font-size: var(--text-kachel); }
.titel p, .meldung { color: var(--farbe-akzent); font-weight: var(--gewicht-halbfett); }
.titel p { margin-bottom: var(--abstand-1); }
.navigation { border-bottom: var(--linie-duenn) solid var(--farbe-rand); }
.tabs { display: flex; gap: var(--abstand-5); }
.tabs button, .person, .mitglied, .groessen button, .hier {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  justify-content: center;
  cursor: pointer;
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  color: var(--farbe-text-leise);
  background: transparent;
  border: 0;
  min-height: var(--hoehe-bedienelement);
  padding: 0;
}
.tabs button { padding: var(--abstand-3) 0; border-bottom: var(--linie-aktiv) solid transparent; }
.tabs [aria-pressed=true] { color: var(--farbe-akzent); border-color: currentColor; }
.groessen { gap: var(--abstand-1); }
.groessen button, .person {
  padding: 0 var(--abstand-3);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
}
select { color-scheme: dark; color: var(--farbe-text); }
.groessen [aria-pressed=true], .person[aria-pressed=true], .mitglied[aria-pressed=true] {
  color: var(--farbe-akzent);
  background: var(--farbe-akzent-sanft);
  box-shadow: inset 0 0 0 var(--linie-duenn) var(--farbe-akzent);
}
.person[aria-pressed=false] { text-decoration: line-through; }
.box {
  padding: var(--abstand-4);
  border-radius: var(--radius-gross);
  background: var(--farbe-feld);
  border: var(--linie-duenn) solid var(--farbe-rand);
}
section.box { display: grid; gap: var(--abstand-3); }
.box :is(strong, h3), form > :first-child { margin-right: auto; }
form.box { align-items: end; }
.einstellungen > :last-child { margin-left: auto; }
.karten {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--werkzeuge-gruppe)), 1fr));
  gap: var(--abstand-4);
}
article {
  --ton: var(--farbe-akzent);
  background: var(--flaeche-verlauf);
  border: 0;
  border-radius: var(--radius-flaeche);
  padding: var(--abstand-4);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}
article:nth-child(6n+2) { --ton: var(--kurs-gold-1); }
article:nth-child(6n+3) { --ton: color-mix(in srgb, var(--kurs-englisch-1) 80%, var(--farbe-text)); }
article:nth-child(6n+4) { --ton: var(--rang-6); }
article:nth-child(6n+5) { --ton: var(--kurs-rosa-1); }
article:nth-child(6n+6) { --ton: var(--kurs-oliv-1); }
article h3, small, .nummer { display: flex; align-items: center; gap: var(--abstand-2); color: var(--ton); }
article h3 { font-size: var(--text-gross); min-height: var(--hoehe-bedienelement-klein); }
.nummer {
  width: var(--hoehe-bedienelement-klein);
  aspect-ratio: 1;
  justify-content: center;
  border-radius: var(--radius-klein);
  background: color-mix(in srgb, var(--ton) 14%, transparent);
}
small { font-size: var(--text-klein); color: var(--farbe-text-leise); margin-left: auto; gap: var(--abstand-1); }
ul { list-style: none; padding: 0; margin-top: var(--abstand-3); }
li + li { border-top: var(--linie-duenn) solid var(--farbe-linie); }
.mitglied { justify-content: space-between; width: 100%; color: var(--farbe-text); text-align: left; border-radius: var(--radius-klein); padding: var(--abstand-1) var(--abstand-2); }
.mitglied svg { color: var(--farbe-text-leise); opacity: .6; }
.mitglied:hover { background: var(--farbe-linie); }
.ziel { border-color: var(--ton); border-style: dashed; }
.hier { color: var(--ton); width: 100%; background: var(--farbe-feld); border-radius: var(--radius-klein); }
.tipp { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.tipp button { background: none; border: none; color: var(--farbe-akzent); cursor: pointer; }
[role=alert] { color: var(--farbe-fehler); }
.beamer { width: 100vw; height: 100dvh; max-height: none; border: 0; border-radius: 0; }
.beamer .karten { grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--werkzeuge-projektion)), 1fr)); }
.beamer h3, .beamer li { font-size: var(--werkzeuge-name); font-weight: var(--gewicht-fett); }
.beamer li { padding: var(--abstand-1) 0; text-align: center; }
.beamer h3 { justify-content: center; padding-bottom: var(--abstand-3); border-bottom: var(--linie-duenn) solid var(--farbe-linie); }
.beamer .rahmen { gap: var(--abstand-6); min-height: 100%; grid-template-rows: auto 1fr; }
.beamer .gruppen, .beamer :deep(.zufall) { align-self: center; }
.beamer :deep(.buehne) { min-height: 60dvh; }
.beamer.kompakt .karten { gap: var(--abstand-3); }
.beamer.kompakt article { padding: var(--abstand-2); }
.beamer.kompakt li, .beamer.kompakt h3 { font-size: var(--text-titel); }
.beamer.kompakt h3 { padding-bottom: var(--abstand-1); }
.beamer.kompakt ul { margin-top: var(--abstand-1); }
@media (max-width: 1020px) {
  .navigation { padding-bottom: var(--abstand-3); }
}
@media (max-width: 850px) {
  .rahmen { padding: var(--abstand-4); gap: var(--abstand-4); }
  .zeile, .tabs { gap: var(--abstand-2); }
  .tabs { justify-content: space-between; width: 100%; }
  .tabs button { font-size: var(--text-klein); gap: var(--abstand-1); }
  .groessen { gap: var(--abstand-1); }
  .groessen button { padding: 0 var(--abstand-2); min-width: var(--hoehe-bedienelement); }
  .einstellungen > :last-child { margin-left: 0; }
}
@media (max-width: 600px) {
  .tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tabs button {
    border: var(--linie-duenn) solid var(--farbe-rand);
    border-radius: var(--radius-klein);
    padding: var(--abstand-2) var(--abstand-1);
  }
  .tabs [aria-pressed=true] { background: var(--farbe-akzent-sanft); }
}
@media (max-width: 359px) {
  .tabs svg { display: none; }
}
@media (max-width: 480px) {
  .werkzeuge, .werkzeuge:has(:deep(.whiteboard)) { width: 100%; --fensterhoehe: 100dvh; border-radius: 0; }
  .rahmen:has(:deep(.whiteboard:not(.whiteboard--vollbild))) { padding: var(--abstand-3); gap: var(--abstand-2); }
  header .zeile { display: grid; grid-template-columns: 1fr 1fr; width: 100%; }
  header .zeile > :first-child { grid-column: 1 / -1; }
  .navigation > .zeile > * { flex: auto; }
  .einstellungen { display: grid; grid-template-columns: minmax(0,1fr) auto; }
  .einstellungen > :last-child { grid-column: 2; grid-row: 1; padding-inline: var(--abstand-2); font-size: var(--text-klein); }
  .groessen, .einstellungen select + select { grid-column: 1 / -1; }
  .groessen button { flex: 1; }
  header .titel { max-width: calc(100% - var(--hoehe-bedienelement)); }
  .titel h2 { font-size: var(--text-titel); }
  header .zeile > :first-child:not(:only-child) { grid-column: auto; }
  header .zeile > :not(.schliessen) { font-size: var(--text-klein); padding: var(--abstand-1); }
  header .zeile > :not(.schliessen) :deep(svg) { display: none; }
  header .zeile:has(.schliessen:only-child) { display: contents; }
  header .zeile .schliessen { position: absolute; top: var(--abstand-3); right: var(--abstand-3); }
  .navigation .zeile > * { padding-inline: var(--abstand-2); }
  .einstellungen select { font-size: var(--text-klein); padding-left: var(--abstand-2); }
}
</style>
