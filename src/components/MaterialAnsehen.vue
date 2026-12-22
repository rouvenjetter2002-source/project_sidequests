<script setup lang="ts">
/* Ein Material ansehen (Lehrperson und Kind). Texte, Bilder und PDFs öffnen sich hier, Links in einem neuen Tab. */
import { onBeforeUnmount, ref } from 'vue'
import AppModal from './ui/AppModal.vue'
import { MATERIAL_ARTNAMEN, materialAdresse, type MaterialInhalt } from '../api'

const props = defineProps<{ material: Pick<MaterialInhalt, 'art' | 'name' | 'pfad' | 'url' | 'inhalt'> }>()
const emit = defineEmits<{ zu: []; /** Der Link wurde angeklickt */ geoeffnet: [] }>()

const adresse = ref('')
/** PDF als eigene Kopie im Browser: nur am Computer, auf Handy und Tablet zeigen Browser PDFs in einer Seite nicht richtig */
const pdf = ref('')
const fehler = ref('')
let zu = false
const amComputer = window.matchMedia('(hover: hover) and (pointer: fine)').matches && navigator.pdfViewerEnabled !== false

async function laden() {
  if (!props.material.pfad) return
  try {
    adresse.value = await materialAdresse(props.material.pfad)
    if (props.material.art !== 'pdf' || !amComputer) return
    const antwort = await fetch(adresse.value)
    if (!antwort.ok) throw new Error()
    const blob = new Blob([await antwort.blob()], { type: 'application/pdf' })
    if (!zu) pdf.value = URL.createObjectURL(blob)
  } catch {
    fehler.value = 'Die Datei konnte nicht geöffnet werden. Bitte versuche es nochmals.'
  }
}
void laden()
onBeforeUnmount(() => {
  zu = true
  if (pdf.value) URL.revokeObjectURL(pdf.value)
})
</script>

<template>
  <AppModal :offen="true" :titel="material.name" breite="breit" @update:offen="emit('zu')">
    <div class="ansehen">
      <p v-if="material.art === 'text'" class="text">{{ material.inhalt }}</p>
      <template v-else-if="material.url">
        <p class="leise">{{ material.art === 'video' ? 'Das Video' : 'Die Seite' }} öffnet sich in einem neuen Tab.</p>
        <p class="leise adresse">{{ material.url }}</p>
        <a :href="material.url" target="_blank" rel="noopener noreferrer" class="oeffnen" @click="emit('geoeffnet')">{{ material.art === 'video' ? 'Video öffnen' : 'Seite öffnen' }}</a>
      </template>
      <template v-else>
        <p v-if="fehler" role="alert">{{ fehler }}</p>
        <p v-else-if="!adresse || (material.art === 'pdf' && amComputer && !pdf)" class="leise">Wird geladen …</p>
        <img v-if="material.art === 'bild' && adresse" :src="adresse" :alt="material.name" />
        <iframe v-if="pdf" :src="pdf" :title="material.name" />
        <a v-if="adresse" :href="adresse" target="_blank" rel="noopener noreferrer" class="oeffnen">{{ material.art === 'pdf' && !pdf && !amComputer ? 'PDF öffnen' : `${MATERIAL_ARTNAMEN[material.art]} in neuem Tab öffnen` }}</a>
      </template>
    </div>
  </AppModal>
</template>

<style scoped>
.ansehen { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); }
p { margin: 0; }
.leise { color: var(--farbe-text-leise); }
.adresse { font-size: var(--text-klein); overflow-wrap: anywhere; }
.text { align-self: stretch; font-size: var(--text-gross); line-height: var(--zeilenhoehe-normal); white-space: pre-line; overflow-wrap: anywhere; }
img { max-width: 100%; max-height: 65vh; border-radius: var(--radius-klein); }
iframe { width: 100%; height: 65vh; border: 0; border-radius: var(--radius-klein); }
.oeffnen { display: inline-flex; align-items: center; min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-5); border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); font-weight: var(--gewicht-halbfett); text-decoration: none; }
.oeffnen:hover { background: var(--hub-knopf-ruhig-hover); }
.oeffnen:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
</style>
