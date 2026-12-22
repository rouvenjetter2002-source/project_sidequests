<script setup lang="ts">
/* Fenster «Material hinzufügen» und «Material bearbeiten»: Datei, Link, Text oder eine Kopie aus einem anderen Thema */
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import {
  hubMaterialAendern, hubMaterialAndere, hubMaterialDateiWeg, hubMaterialErstellen, hubMaterialHochladen, istVideoLink, linkBereinigen, MATERIAL_ABSCHNITT_MAX, MATERIAL_ARTNAMEN,
  MATERIAL_DATEIEN, MATERIAL_NAME_MAX, MATERIAL_TEXT_MAX, mbText, type HubMaterial, type MaterialInhalt, type MaterialSpeicher, type MaterialZiel,
} from '../../api'

const props = defineProps<{ ziel: MaterialZiel; /** null = neu */ material: HubMaterial | null; abschnitte: string[]; reihenfolge: number; speicher: MaterialSpeicher | null }>()
const offen = defineModel<boolean>('offen', { required: true })
const emit = defineEmits<{ gespeichert: [] }>()

type Weg = 'datei' | 'link' | 'text' | 'kopie'
const WEGE: { id: Weg; name: string; text: string }[] = [
  { id: 'datei', name: 'Datei', text: 'PDF oder Bild vom Computer' },
  { id: 'link', name: 'Link', text: 'Video oder Webseite' },
  { id: 'text', name: 'Text', text: 'Zum Beispiel ein Merkblatt' },
  { id: 'kopie', name: 'Aus einem anderen Thema', text: 'Eigenes Material nochmals verwenden' },
]
const weg = ref<Weg | null>(null)
const name = ref('')
const abschnitt = ref('')
const url = ref('')
const inhalt = ref('')
const datei = ref<File | null>(null)
const andere = ref<HubMaterial[] | null>(null)
const versucht = ref(false)
const laeuft = ref(false)
const fehler = ref('')
const dateiFeld = ref<HTMLInputElement | null>(null)

watch(offen, (an) => {
  if (!an) return
  const m = props.material
  weg.value = !m ? null : m.pfad ? 'datei' : m.art === 'text' ? 'text' : 'link'
  name.value = m?.name ?? ''
  abschnitt.value = m?.abschnitt ?? props.abschnitte.at(-1) ?? ''
  url.value = m?.url ?? ''
  inhalt.value = m?.inhalt ?? ''
  datei.value = null
  andere.value = null
  versucht.value = false
  fehler.value = ''
}, { immediate: true })

async function wegWaehlen(w: Weg) {
  weg.value = w
  fehler.value = ''
  if (w !== 'kopie') return
  try {
    andere.value = await hubMaterialAndere(props.ziel)
  } catch (e) {
    fehler.value = (e as Error).message
  }
}
function dateiGewaehlt(d: File | undefined) {
  if (!d) return
  datei.value = d
  fehler.value = ''
  if (!name.value) name.value = d.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, MATERIAL_NAME_MAX).trim()
}

const link = computed(() => linkBereinigen(url.value))
const nameFehler = computed(() => (!versucht.value ? undefined : !name.value.trim() ? 'Bitte gib einen Namen ein.' : name.value.trim().length > MATERIAL_NAME_MAX ? `Höchstens ${MATERIAL_NAME_MAX} Zeichen.` : undefined))
const abschnittFehler = computed(() => (abschnitt.value.trim().length > MATERIAL_ABSCHNITT_MAX ? `Höchstens ${MATERIAL_ABSCHNITT_MAX} Zeichen.` : undefined))
const linkFehler = computed(() => (versucht.value && !link.value ? 'Bitte füge eine vollständige Adresse ein, zum Beispiel https://www.srf.ch' : undefined))
const textFehler = computed(() => (!versucht.value ? undefined : !inhalt.value.trim() ? 'Bitte schreibe einen Text.' : inhalt.value.length > MATERIAL_TEXT_MAX ? `Höchstens ${MATERIAL_TEXT_MAX} Zeichen.` : undefined))
const dateiFehlt = computed(() => versucht.value && !props.material && !datei.value)
const titel = computed(() => (props.material ? 'Material bearbeiten' : weg.value ? `${WEGE.find((w) => w.id === weg.value)!.name}${weg.value === 'kopie' ? '' : ' hinzufügen'}` : 'Material hinzufügen'))

async function machen(tat: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await tat()
    offen.value = false
    emit('gespeichert')
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = false
  }
}
function speichern(zeigen: boolean) {
  versucht.value = true
  if (nameFehler.value || abschnittFehler.value || (weg.value === 'link' && linkFehler.value) || (weg.value === 'text' && textFehler.value) || (weg.value === 'datei' && dateiFehlt.value)) return
  void machen(async () => {
    const felder = weg.value === 'link' ? { url: link.value!, art: istVideoLink(link.value!) ? ('video' as const) : ('link' as const) } : weg.value === 'text' ? { inhalt: inhalt.value.trim(), art: 'text' as const } : {}
    const kopf = { name: name.value, abschnitt: abschnitt.value }
    if (props.material) return hubMaterialAendern(props.material.id, { ...kopf, ...felder })
    const hoch = weg.value === 'datei' ? await hubMaterialHochladen(datei.value!) : null
    const neu: MaterialInhalt & { veroeffentlicht: boolean } = { art: 'text', pfad: null, groesse: null, url: null, inhalt: null, ...kopf, ...felder, ...hoch, veroeffentlicht: zeigen }
    try {
      await hubMaterialErstellen(props.ziel, neu, props.reihenfolge)
    } catch (e) {
      if (hoch) void hubMaterialDateiWeg(hoch.pfad).catch(() => undefined)
      throw e
    }
  })
}
function uebernehmen(m: HubMaterial) {
  const { art, name, pfad, groesse, url, inhalt } = m
  void machen(() => hubMaterialErstellen(props.ziel, { art, name, pfad, groesse, url, inhalt, abschnitt: abschnitt.value }, props.reihenfolge))
}
</script>

<template>
  <AppModal v-model:offen="offen" :titel="titel" :breite="weg ? 'normal' : 'breit'">
    <div v-if="!weg" class="inhalt">
      <div class="wege">
        <button v-for="w in WEGE" :key="w.id" type="button" @click="wegWaehlen(w.id)"><b>{{ w.name }}</b><small>{{ w.text }}</small></button>
      </div>
      <p v-if="speicher" class="leise">Dein Speicher: {{ mbText(speicher.belegt) }} von {{ mbText(speicher.grenze) }} gebraucht. Links und Texte brauchen keinen Platz.</p>
    </div>

    <div v-else-if="weg === 'kopie'" class="inhalt">
      <p v-if="!andere && !fehler" class="leise">Wird geladen …</p>
      <p v-else-if="andere && !andere.length" class="leise">Du hast noch kein Material in einem anderen Thema.</p>
      <template v-else-if="andere">
        <p class="leise">Tippe an, was du übernehmen willst. Es kommt als Entwurf in dieses Thema.</p>
        <ul class="andere">
          <li v-for="m in andere" :key="m.id"><button type="button" :disabled="laeuft" @click="uebernehmen(m)"><b>{{ m.name }}</b><small>{{ MATERIAL_ARTNAMEN[m.art] }}</small></button></li>
        </ul>
      </template>
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
      <div class="knoepfe"><AppButton text="Zurück" variante="sekundaer" @click="weg = null" /></div>
    </div>

    <form v-else class="inhalt" novalidate @submit.prevent="speichern(material?.veroeffentlicht ?? false)">
      <div v-if="weg === 'datei' && !material" class="datei" @dragover.prevent @drop.prevent="dateiGewaehlt($event.dataTransfer?.files?.[0])">
        <AppButton :text="datei ? 'Andere Datei wählen' : 'Datei wählen'" icon="hochladen" variante="sekundaer" @click="dateiFeld?.click()" />
        <p :class="{ leise: !datei }">{{ datei ? datei.name : 'oder die Datei hierher ziehen' }}</p>
        <p class="leise">PDF bis 5 MB. Bilder werden automatisch verkleinert.</p>
        <p v-if="dateiFehlt" class="fehler" role="alert">Bitte wähle eine Datei.</p>
        <input ref="dateiFeld" type="file" :accept="MATERIAL_DATEIEN.join(',')" class="nur-vorlesen" tabindex="-1" aria-label="Datei wählen" @change="dateiGewaehlt(($event.target as HTMLInputElement).files?.[0])" />
      </div>
      <AppInput v-if="weg === 'link'" v-model="url" label="Adresse" platzhalter="https://" hinweis="Kopiere die Adresse aus dem Browser und füge sie hier ein." :fehler="linkFehler" pflicht />
      <AppInput v-model="name" label="Name" platzhalter="zum Beispiel Arbeitsblatt Winkel" :fehler="nameFehler" pflicht />
      <AppInput v-if="weg === 'text'" v-model="inhalt" label="Text" :zeilen="8" :fehler="textFehler" pflicht />
      <div class="abschnitt">
        <AppInput v-model="abschnitt" label="Abschnitt (freiwillig)" platzhalter="zum Beispiel Grundlagen" hinweis="Materialien mit dem gleichen Abschnitt stehen zusammen." :fehler="abschnittFehler" />
        <div v-if="abschnitte.length" class="vorhanden">
          <button v-for="a in abschnitte" :key="a" type="button" :aria-pressed="a === abschnitt" @click="abschnitt = a">{{ a }}</button>
        </div>
      </div>
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
      <div class="knoepfe">
        <AppButton :text="material ? 'Abbrechen' : 'Zurück'" variante="sekundaer" @click="material ? (offen = false) : (weg = null)" />
        <AppButton v-if="material" :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
        <template v-else>
          <AppButton text="Als Entwurf speichern" typ="submit" variante="sekundaer" :gesperrt="laeuft" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Veröffentlichen'" :gesperrt="laeuft" @click="speichern(true)" />
        </template>
      </div>
    </form>
  </AppModal>
</template>

<style scoped>
p { margin: 0; }
.inhalt { display: flex; flex-direction: column; gap: var(--abstand-4); }
.leise, small { color: var(--farbe-text-leise); font-size: var(--text-klein); font-weight: var(--gewicht-normal); }
.fehler { color: var(--farbe-fehler); font-weight: var(--gewicht-halbfett); }
.wege { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--abstand-3); }
.wege button, .andere button, .vorhanden button { border: var(--linie-duenn) solid transparent; border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); font: inherit; text-align: left; }
.wege button { padding: var(--abstand-4); }
.wege b, .wege small { display: block; }
.andere { display: flex; flex-direction: column; gap: var(--abstand-2); max-height: 50vh; margin: 0; padding: 0 0 var(--abstand-1); overflow-y: auto; list-style: none; }
.andere button { display: flex; align-items: baseline; justify-content: space-between; gap: var(--abstand-3); width: 100%; padding: var(--abstand-3) var(--abstand-4); }
.datei { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); padding: var(--abstand-5) var(--abstand-4); border: var(--linie-duenn) dashed var(--farbe-rand); border-radius: var(--radius-flaeche); text-align: center; overflow-wrap: anywhere; }
.abschnitt { display: flex; flex-direction: column; gap: var(--abstand-2); }
.vorhanden { display: flex; flex-wrap: wrap; gap: var(--abstand-2); }
.vorhanden button { min-height: var(--hoehe-bedienelement-klein); padding: 0 var(--abstand-3); font-size: var(--text-klein); }
.vorhanden button[aria-pressed='true'] { border-color: var(--farbe-akzent); }
.knoepfe { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--abstand-2); }
button:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
</style>
