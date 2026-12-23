<script setup lang="ts">
/* Die eigenen Materialien eines Themas (für «Lernen»): Liste mit Abschnitten, verschieben, veröffentlichen, pro Klasse ausblenden */
import { computed, ref, watch } from 'vue'
import { useAuffrischen } from '../../composables/auffrischen'
import HubMaterialAuftrag from './HubMaterialAuftrag.vue'
import HubMaterialFenster from './HubMaterialFenster.vue'
import HubSichtbarkeit from './HubSichtbarkeit.vue'
import HubThemaSichtbarkeit from './HubThemaSichtbarkeit.vue'
import MaterialAnsehen from '../MaterialAnsehen.vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppModal from '../ui/AppModal.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  abschnitteVon, anzeigename, hubAusgeblendetIn, hubKlassenLaden, hubMaterialAendern, hubMaterialienLaden, hubMaterialLoeschen, hubMaterialOrdnen, hubMaterialSpeicher, hubMaterialStand, hubMaterialWer, MATERIAL_ABSCHNITT_MAX, MATERIAL_ARTNAMEN, materialVerschieben, mbText,
  type HubMaterial, type MaterialKlasse, type MaterialSpeicher, type MaterialStand, type MaterialZiel,
} from '../../api'

const props = defineProps<{ ziel: MaterialZiel }>()
const emit = defineEmits<{ anzahl: [n: number] }>()

const liste = ref<HubMaterial[] | null>(null)
const speicher = ref<MaterialSpeicher | null>(null)
const fehler = ref('')
const stand = ref(new Map<string, MaterialStand>())
const schluessel = computed(() => JSON.stringify(props.ziel))

async function laden(leise = false) {
  const fuer = schluessel.value
  try {
    const neu = await hubMaterialienLaden(props.ziel)
    if (fuer !== schluessel.value) return
    liste.value = neu
    emit('anzahl', neu.length)
    const [s, st] = await Promise.all([hubMaterialSpeicher().catch(() => speicher.value), hubMaterialStand(neu.map((m) => m.id)).catch(() => stand.value)])
    if (fuer !== schluessel.value) return
    speicher.value = s
    stand.value = st
  } catch (e) {
    if (!leise) fehler.value = (e as Error).message
  }
}
/* Wer das Material angesehen hat, steht von selbst da */
useAuffrischen(() => laden(true))
watch(schluessel, () => {
  liste.value = null
  fehler.value = ''
  void laden()
}, { immediate: true })

/* Neue eigene Themen sind bei «Lernen» zuerst überall aus: Hier steht, wie viele Klassen das Thema sehen */
const themaId = computed(() => ('themaId' in props.ziel ? props.ziel.themaId : props.ziel.thema))
const klassen = ref<{ an: number; alle: number } | null>(null)
async function klassenLaden() {
  const id = themaId.value
  const [alle, aus] = await Promise.all([hubKlassenLaden(), hubAusgeblendetIn('lernen', id)]).catch(() => [[], new Set<string>()] as const)
  if (id === themaId.value) klassen.value = { an: alle.filter((k) => !aus.has(k.id)).length, alle: alle.length }
}
watch(themaId, () => { klassen.value = null; void klassenLaden() }, { immediate: true })
const themaSichtbar = ref(false)
function themaFertig() {
  themaSichtbar.value = false
  void klassenLaden()
  void laden()
}

const gruppen = computed(() => abschnitteVon(liste.value ?? []))
const abschnitte = computed(() => gruppen.value.map((g) => g.titel).filter(Boolean))

/** Führt etwas aus und lädt neu. Klappt es nicht, steht oben, warum. */
async function tun(tat: () => Promise<void>) {
  fehler.value = ''
  try {
    await tat()
  } catch (e) {
    fehler.value = (e as Error).message
  }
  await laden()
}

/* ---------- Hinzufügen und bearbeiten ---------- */
const fensterOffen = ref(false)
const bearbeitet = ref<HubMaterial | null>(null)
function neu() {
  bearbeitet.value = null
  fensterOffen.value = true
}
defineExpose({ neu })

/* ---------- Verschieben: ziehen oder über das Menü ---------- */
const gezogen = ref<string | null>(null)
function setzen(id: string, abschnitt: string, vor: string | null) {
  const neu = materialVerschieben(liste.value ?? [], id, abschnitt, vor)
  if (neu === liste.value) return
  liste.value = abschnitteVon(neu).flatMap((a) => a.materialien)
  void tun(() => hubMaterialOrdnen(liste.value!))
}
function fallenLassen(abschnitt: string, vor: string | null) {
  if (gezogen.value) setzen(gezogen.value, abschnitt, vor)
  gezogen.value = null
}

/* ---------- Menü ---------- */
const gleiche = (m: HubMaterial) => liste.value!.filter((x) => x.abschnitt === m.abschnitt)
function menue(m: HubMaterial): MenuePunkt[] {
  const g = gleiche(m)
  const i = g.indexOf(m)
  return [
    ...(m.veroeffentlicht ? [{ id: 'auftrag', text: 'Als Auftrag geben', icon: 'plus' } as const] : []),
    { id: 'bearbeiten', text: 'Bearbeiten', icon: 'stift' },
    ...(i > 0 ? [{ id: 'hoch', text: 'Nach oben', icon: 'pfeil-oben' } as const] : []),
    ...(i < g.length - 1 ? [{ id: 'runter', text: 'Nach unten', icon: 'pfeil-unten' } as const] : []),
    ...(m.veroeffentlicht ? [{ id: 'entwurf', text: 'Zurück zu Entwurf', icon: 'auge-zu' } as const] : []),
    { id: 'sichtbar', text: 'Für Klassen ausblenden', icon: 'personen' },
    { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
  ]
}
function waehle(id: string, m: HubMaterial) {
  const g = gleiche(m)
  const i = g.indexOf(m)
  if (id === 'bearbeiten') {
    bearbeitet.value = m
    fensterOffen.value = true
  } else if (id === 'auftrag') auftragVon.value = m
  else if (id === 'hoch') setzen(m.id, m.abschnitt, g[i - 1]!.id)
  else if (id === 'runter') setzen(m.id, m.abschnitt, g[i + 2]?.id ?? null)
  else if (id === 'entwurf' && laufende(m)) zuEntwurf.value = m
  else if (id === 'entwurf') alsEntwurf(m)
  else if (id === 'sichtbar') sichtbar.value = m
  else zuLoeschen.value = m
}
const zeigen = ref<HubMaterial | null>(null)
const sichtbar = ref<HubMaterial | null>(null)
const zuLoeschen = ref<HubMaterial | null>(null)
async function loeschen() {
  const m = zuLoeschen.value!
  zuLoeschen.value = null
  await tun(() => hubMaterialLoeschen(m))
}

/* ---------- Auftrag geben, und wer hat es angesehen? ---------- */
const laufende = (m: HubMaterial | null) => (m ? (stand.value.get(m.id)?.auftraege ?? 0) : 0)
const auftragVon = ref<HubMaterial | null>(null)
const auftragGegeben = ref(false)
function gegeben() {
  auftragVon.value = null
  auftragGegeben.value = true
  void laden()
}
const zuEntwurf = ref<HubMaterial | null>(null)
function alsEntwurf(m: HubMaterial) {
  zuEntwurf.value = null
  void tun(() => hubMaterialAendern(m.id, { veroeffentlicht: false }))
}
const werVon = ref<HubMaterial | null>(null)
const wer = ref<MaterialKlasse[] | null>(null)
const werFehler = ref('')
async function werZeigen(m: HubMaterial) {
  werVon.value = m
  wer.value = null
  werFehler.value = ''
  try {
    const neu = await hubMaterialWer(m.id)
    if (werVon.value === m) wer.value = neu
  } catch (e) {
    if (werVon.value === m) werFehler.value = (e as Error).message
  }
}
const namen = (k: MaterialKlasse, gesehen: boolean) => k.kinder.filter((x) => x.gesehen === gesehen).map(anzeigename)

/* ---------- Abschnitt umbenennen ---------- */
const abschnittAlt = ref<string | null>(null)
const abschnittNeu = ref('')
function umbenennen() {
  const alt = abschnittAlt.value
  const neuer = abschnittNeu.value.trim().replace(/\s+/g, ' ')
  if (alt === null || neuer.length > MATERIAL_ABSCHNITT_MAX) return
  abschnittAlt.value = null
  void tun(() => hubMaterialOrdnen(liste.value!.map((m) => (m.abschnitt === alt ? { ...m, abschnitt: neuer } : m))))
}
</script>

<template>
  <div class="mat">
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <p v-if="auftragGegeben" class="leise" role="status">Der Auftrag ist gegeben. Du findest ihn in der Klasse unter «Aktuelles».</p>
    <div v-if="klassen?.alle" class="klassen" :class="{ 'klassen--keine': !klassen.an }">
      <p><b>{{ klassen.an ? `${klassen.an} von ${klassen.alle} ${klassen.alle === 1 ? 'Klasse sieht' : 'Klassen sehen'} dieses Thema bei «Lernen».` : 'Noch keine Klasse sieht dieses Thema bei «Lernen».' }}</b></p>
      <AppButton :text="klassen.an ? 'Klassen wählen' : 'Für Klassen einschalten'" icon="auge" groesse="klein" :variante="klassen.an ? 'sekundaer' : 'primaer'" @click="themaSichtbar = true" />
    </div>
    <p v-if="!liste && !fehler" class="leise">Wird geladen …</p>
    <AppLeer v-if="liste && !liste.length" icon="buch" titel="Noch kein Material" text="Füge ein Arbeitsblatt, einen Link oder einen Text hinzu. Deine Schüler finden es in «Lernen».">
      <AppButton text="Erstes Material hinzufügen" icon="plus" @click="neu" />
    </AppLeer>

    <section v-for="g in gruppen" :key="g.titel" :aria-label="g.titel || 'Ohne Abschnitt'">
      <h2 v-if="g.titel">
        {{ g.titel }}
        <AppButton :text="`Abschnitt ${g.titel} umbenennen`" icon="stift" nur-icon groesse="klein" variante="sekundaer" @click="abschnittAlt = g.titel; abschnittNeu = g.titel" />
      </h2>
      <ul @dragover.prevent @drop.prevent="fallenLassen(g.titel, null)">
        <li v-for="m in g.materialien" :key="m.id" :class="{ gezogen: gezogen === m.id }" draggable="true" @dragstart="gezogen = m.id" @dragend="gezogen = null" @dragover.prevent @drop.prevent.stop="fallenLassen(g.titel, m.id)">
          <span class="griff" title="Zum Verschieben ziehen" aria-hidden="true"><AppIcon name="ziehen" :size="18" /></span>
          <button type="button" class="name" @click="zeigen = m">
            <b>{{ m.name }}</b>
            <small>{{ MATERIAL_ARTNAMEN[m.art] }}<template v-if="m.groesse"> · {{ mbText(m.groesse) }}</template></small>
          </button>
          <template v-if="!m.veroeffentlicht">
            <span class="entwurf">Entwurf</span>
            <AppButton text="Veröffentlichen" groesse="klein" variante="sekundaer" @click="tun(() => hubMaterialAendern(m.id, { veroeffentlicht: true }))" />
          </template>
          <AppButton v-else-if="stand.get(m.id)?.von" :text="`${stand.get(m.id)!.gesehen} von ${stand.get(m.id)!.von} angesehen`" :title="`Wer hat «${m.name}» angesehen?`" groesse="klein" variante="sekundaer" @click="werZeigen(m)" />
          <AppMenue :label="`Weitere Aktionen: ${m.name}`" :punkte="menue(m)" @waehle="waehle($event, m)" />
        </li>
      </ul>
    </section>
    <p v-if="liste?.length && speicher" class="leise">Dein Speicher: {{ mbText(speicher.belegt) }} von {{ mbText(speicher.grenze) }} gebraucht</p>

    <HubMaterialFenster v-model:offen="fensterOffen" :ziel="ziel" :material="bearbeitet" :abschnitte="abschnitte" :reihenfolge="(liste?.length ?? 0) + 1" :speicher="speicher" @gespeichert="laden" />
    <MaterialAnsehen v-if="zeigen" :key="zeigen.id" :material="zeigen" @zu="zeigen = null" />

    <AppModal :offen="sichtbar !== null" :titel="`Wer sieht «${sichtbar?.name ?? ''}»?`" @update:offen="sichtbar = null">
      <div v-if="sichtbar" class="fenster">
        <p v-if="!sichtbar.veroeffentlicht" class="leise">Es ist noch ein Entwurf. Die Schüler sehen es erst, wenn du es veröffentlichst.</p>
        <HubSichtbarkeit art="material" :objekt="sichtbar.id" />
        <div class="knoepfe"><AppButton text="Fertig" @click="sichtbar = null" /></div>
      </div>
    </AppModal>
    <AppModal :offen="themaSichtbar" titel="Wer sieht das Thema bei «Lernen»?" @update:offen="themaFertig">
      <div class="fenster">
        <HubThemaSichtbarkeit v-if="themaSichtbar" :thema-id="themaId" :inhalt="{ lernen: true, sidequests: false }" nur-lernen />
        <div class="knoepfe"><AppButton text="Fertig" @click="themaFertig" /></div>
      </div>
    </AppModal>
    <AppModal :offen="zuLoeschen !== null" titel="Material löschen?" @update:offen="zuLoeschen = null">
      <div class="fenster">
        <p>«{{ zuLoeschen?.name }}» verschwindet auch bei den Schülern. <template v-if="laufende(zuLoeschen)">Der Auftrag dazu wird auch gelöscht. </template>Das kann man nicht rückgängig machen.</p>
        <div class="knoepfe"><AppButton text="Abbrechen" variante="sekundaer" @click="zuLoeschen = null" /><AppButton text="Ja, löschen" variante="gefahr" @click="loeschen" /></div>
      </div>
    </AppModal>
    <AppModal :offen="zuEntwurf !== null" titel="Zurück zu Entwurf?" @update:offen="zuEntwurf = null">
      <div v-if="zuEntwurf" class="fenster">
        <p>Zu «{{ zuEntwurf.name }}» läuft ein Auftrag. Solange das Material ein Entwurf ist, sehen die Schüler auch den Auftrag nicht.</p>
        <div class="knoepfe"><AppButton text="Abbrechen" variante="sekundaer" @click="zuEntwurf = null" /><AppButton text="Ja, zu Entwurf" @click="alsEntwurf(zuEntwurf)" /></div>
      </div>
    </AppModal>
    <AppModal :offen="auftragVon !== null" :titel="`«${auftragVon?.name ?? ''}» als Auftrag geben`" breite="breit" @update:offen="auftragVon = null">
      <HubMaterialAuftrag v-if="auftragVon" :key="auftragVon.id" :material-id="auftragVon.id" @fertig="gegeben" @abbrechen="auftragVon = null" />
    </AppModal>
    <AppModal :offen="werVon !== null" :titel="werVon?.name ?? ''" @update:offen="werVon = null">
      <div class="fenster">
        <p v-if="werFehler" class="fehler" role="alert">{{ werFehler }}</p>
        <p v-else-if="!wer" class="leise">Wird geladen …</p>
        <section v-for="k in (wer ?? []).filter((x) => x.kinder.length)" :key="k.id" class="wer">
          <h3>{{ k.name }}</h3>
          <p v-if="namen(k, false).length"><b>Noch nicht angesehen: {{ namen(k, false).length }}</b><br />{{ namen(k, false).join(', ') }}</p>
          <p v-if="namen(k, true).length"><b>Angesehen: {{ namen(k, true).length }}</b><br />{{ namen(k, true).join(', ') }}</p>
        </section>
      </div>
    </AppModal>
    <AppModal :offen="abschnittAlt !== null" titel="Abschnitt umbenennen" @update:offen="abschnittAlt = null">
      <form class="fenster" novalidate @submit.prevent="umbenennen">
        <AppInput v-model="abschnittNeu" label="Name des Abschnitts" :fehler="abschnittNeu.trim().length > MATERIAL_ABSCHNITT_MAX ? `Höchstens ${MATERIAL_ABSCHNITT_MAX} Zeichen.` : undefined" />
        <div class="knoepfe"><AppButton text="Abbrechen" variante="sekundaer" @click="abschnittAlt = null" /><AppButton text="Speichern" typ="submit" /></div>
      </form>
    </AppModal>
  </div>
</template>

<style scoped>
p { margin: 0; }
.klassen { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); }
.klassen--keine { background: var(--farbe-warn-sanft); }
.mat { display: flex; flex-direction: column; gap: var(--abstand-5); }
.leise, small { color: var(--farbe-text-leise); font-size: var(--text-klein); font-weight: var(--gewicht-normal); }
.fehler { color: var(--farbe-fehler); font-weight: var(--gewicht-halbfett); }
h2 { display: flex; align-items: center; gap: var(--abstand-2); margin: 0 0 var(--abstand-2); font-size: var(--text-gross); overflow-wrap: anywhere; }
ul { margin: 0; padding: 0; border-radius: var(--radius-flaeche); background: var(--flaeche-verlauf); box-shadow: var(--flaeche-glanz), var(--schatten-flaeche); list-style: none; }
li { display: flex; align-items: center; gap: var(--abstand-3); padding: var(--abstand-2) var(--abstand-4); }
li + li { border-top: var(--linie-duenn) solid var(--farbe-linie); }
.gezogen { opacity: 0.5; }
.griff { display: inline-flex; flex: none; color: var(--farbe-text-leise); cursor: grab; }
.name { flex: 1; min-width: 0; min-height: var(--hoehe-bedienelement); padding: 0; border: 0; background: none; color: var(--farbe-text); font: inherit; text-align: left; overflow-wrap: anywhere; }
.name:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.name b, .name small { display: block; }
.name b { font-weight: var(--gewicht-halbfett); }
.entwurf { flex: none; padding: var(--abstand-1) var(--abstand-2); border-radius: var(--radius-klein); background: var(--farbe-warn-sanft); color: var(--farbe-warn); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.wer { display: flex; flex-direction: column; gap: var(--abstand-2); }
h3 { margin: 0; font-size: var(--text-gross); }
.fenster { display: flex; flex-direction: column; gap: var(--abstand-4); }
.knoepfe { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--abstand-2); }
@media (max-width: 640px) {
  li { flex-wrap: wrap; justify-content: flex-end; }
  .name { flex: 1 1 60%; }
  .griff { display: none; }
}
</style>
