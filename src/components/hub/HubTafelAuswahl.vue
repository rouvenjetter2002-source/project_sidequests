<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { api, tafelAuswahl, tafelFrage, type AufgabenTyp, type TafelFrage } from '../../api'
import AppButton from '../ui/AppButton.vue'
import TafelKarte from './TafelKarte.vue'

defineProps<{ hatAufgabe: boolean; voll: boolean }>()
const emit = defineEmits<{ einsetzen: [frage: TafelFrage | null] }>()
const dialog = ref<HTMLDialogElement>()
const typen = shallowRef<AufgabenTyp[]>([])
const pool = shallowRef<ReturnType<typeof tafelAuswahl>>([])
const thema = ref('')
const level = ref(1)
const schwere = ref(0)
const vorlage = ref('')
const suche = ref('')
const index = ref(0)
const fehler = ref(false)
const themen = computed(() => new Map(typen.value.map(t => [t.themaId, t.themaName])))
const imThema = computed(() => pool.value.filter(a => a.themaId === thema.value))
const stufen = computed(() => [...new Set(imThema.value.map(a => a.stufe))].sort())
const auswahl = computed(() => imThema.value.filter(a => a.stufe === level.value && (!schwere.value || (a.schwierigkeit ?? 2) === schwere.value)))
const arten = computed(() => {
  const ids = new Set(auswahl.value.map(a => a.vorlage ?? a.themaId))
  return typen.value.filter(t => ids.has(t.vorlage))
})
const liste = computed(() => auswahl.value.filter(a => (!vorlage.value || (a.vorlage ?? a.themaId) === vorlage.value) &&
  a.frage.toLowerCase().includes(suche.value.trim().toLowerCase())))
const frage = computed(() => {
  const a = liste.value[index.value]
  return a ? tafelFrage(a) : null
})
watch(thema, () => { level.value = stufen.value[0] ?? 1; suche.value = ''; schwere.value = 0 })
watch([thema, level], () => { vorlage.value = '' })
watch(arten, () => { if (!arten.value.some(t => t.vorlage === vorlage.value)) vorlage.value = '' })
watch(liste, () => { index.value = 0 })

async function oeffnen() {
  dialog.value?.showModal()
  if (typen.value.length) return
  fehler.value = false
  try {
    pool.value = tafelAuswahl()
    const ids = new Set(pool.value.map(a => a.vorlage ?? a.themaId))
    typen.value = (await api.getAufgabenTypen()).filter(t => ids.has(t.vorlage))
    thema.value = typen.value[0]?.themaId ?? ''
  } catch { fehler.value = true }
}
function waehlen(f: TafelFrage | null) {
  dialog.value?.close()
  emit('einsetzen', f)
}
</script>

<template>
  <AppButton text="Aufgabe" icon="buch" groesse="klein" variante="sekundaer" @click="oeffnen" />
  <dialog ref="dialog" class="aufgabenwahl" aria-label="Aufgabe auswählen" @keydown.stop>
    <header>
      <strong>Aufgabe auswählen</strong>
      <AppButton text="Schliessen" icon="schliessen" nur-icon variante="sekundaer" groesse="klein" @click="dialog?.close()" />
    </header>
    <p v-if="fehler" role="alert">Aufgaben konnten nicht geladen werden.</p>
    <div v-else class="raster">
      <div class="filter">
        <label>Thema<select v-model="thema"><option v-for="[id,name] in themen" :key="id" :value="id">{{ name }}</option></select></label>
        <label>Level<select v-model="level"><option v-for="n in stufen" :key="n" :value="n">Level {{ n }}</option></select></label>
        <label>Schwierigkeit<select v-model="schwere"><option v-for="(name,i) in ['Alle','Leicht','Mittel','Schwer']" :key="i" :value="i">{{ name }}</option></select></label>
        <label>Aufgabentyp<select v-model="vorlage"><option value="">Alle</option><option v-for="t in arten" :key="t.vorlage" :value="t.vorlage">{{ t.name }}</option></select></label>
        <label>Frage suchen<input v-model="suche" type="search" placeholder="Wort oder Zahl" /></label>
      </div>
      <section>
        <TafelKarte v-if="frage" :inhalt="frage" />
        <p v-else>Keine passende Aufgabe. Ändere die Filter oder die Suche.</p>
        <nav v-if="frage">
          <AppButton text="Vorherige Aufgabe" icon="winkel-links" nur-icon groesse="klein" variante="sekundaer" :gesperrt="!index" @click="index--" />
          <span>{{ index + 1 }} von {{ liste.length }}</span>
          <AppButton text="Nächste Aufgabe" icon="winkel-rechts" nur-icon groesse="klein" variante="sekundaer" :gesperrt="index + 1 >= liste.length" @click="index++" />
        </nav>
      </section>
    </div>
    <p v-if="voll">Das Blatt ist voll. Öffne ein neues Blatt.</p>
    <footer>
      <AppButton v-if="hatAufgabe" text="Aufgabe entfernen" variante="sekundaer" groesse="klein" @click="waehlen(null)" />
      <AppButton :text="hatAufgabe ? 'Aufgabe ersetzen' : 'Aufs Whiteboard'" :gesperrt="!frage || voll" @click="waehlen(frage)" />
    </footer>
  </dialog>
</template>

<style scoped>
dialog { background: var(--farbe-flaeche); color: var(--farbe-text); margin: auto; width: min(var(--breite-aktuelles), 94vw); max-height: 92dvh; border: var(--linie-duenn) solid var(--farbe-rand-sanft); border-radius: var(--radius-gross); padding: var(--abstand-4); }
dialog::backdrop { background: var(--farbe-abdunkeln); }
header, footer, nav { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-2); flex-wrap: wrap; }
header { font-size: var(--text-gross); }
.raster { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: var(--abstand-4); margin-block: var(--abstand-4); }
.filter, label { min-width: 0; display: grid; align-content: start; gap: var(--abstand-2); font-size: var(--text-klein); }
select, input { width: 100%; min-width: 0; font: inherit; padding: var(--abstand-2); border-radius: var(--radius-klein); background: var(--farbe-flaeche); color: var(--farbe-text); border: var(--linie-duenn) solid var(--farbe-rand-sanft); }
nav { margin-top: var(--abstand-2); justify-content: center; }
footer { justify-content: flex-end; }
@media(max-width: 660px) {
  .raster { grid-template-columns: minmax(0,1fr); }
  .filter { grid-template-columns: repeat(2,minmax(0,1fr)); }
  label:last-child { grid-column: 1/-1; }
}
</style>
