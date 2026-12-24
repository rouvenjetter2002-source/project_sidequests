<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { api, fuerTafel, tafelAuswahl, tafelFrage, tafelFrageGesehen, type AufgabenTyp, type TafelFrage } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import AppIcon from '../../icons/AppIcon.vue'
import AppButton from '../ui/AppButton.vue'
import AppMenue from '../ui/AppMenue.vue'
import HubEchteAufgabe from './HubEchteAufgabe.vue'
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
  return a ? (fuerTafel(a) ? tafelFrage(a) : tafelFrageGesehen(a)) : null
})
watch(thema, () => { level.value = stufen.value[0] ?? 1; suche.value = ''; schwere.value = 0 })
watch([thema, level], () => { vorlage.value = '' })
watch(arten, () => { if (!arten.value.some(t => t.vorlage === vorlage.value)) vorlage.value = '' })
watch(liste, () => { index.value = 0 })

/** «Bruch färben (Teile anklicken)» → «Bruch färben», ausser zwei Typen hiessen dann gleich */
function kurzName(t: AufgabenTyp) {
  const kurz = (n: string) => n.replace(/\s*\([^()]*\)$/, '')
  return arten.value.filter((x) => kurz(x.name) === kurz(t.name)).length > 1 ? t.name : kurz(t.name)
}
const SCHWERE = ['Jede Schwierigkeit', 'Leicht', 'Mittel', 'Schwer']
/** Die vier Filter als Knöpfe mit Liste: Auf dem Knopf steht, was gewählt ist */
const menues = computed(() => {
  const menue = (id: string, label: string, wahl: string, eintraege: [string, string][], setzen: (wert: string) => void) => ({
    id, label, setzen,
    text: eintraege.find(([wert]) => wert === wahl)?.[1] ?? label,
    punkte: eintraege.map(([wert, text]) => ({ id: wert, text, aktiv: wert === wahl })),
  })
  return [
    menue('thema', 'Thema', thema.value, [...themen.value], (w) => (thema.value = w)),
    menue('level', 'Level', String(level.value), stufen.value.map((n) => [String(n), `Level ${n}`]), (w) => (level.value = Number(w))),
    menue('typ', 'Aufgabentyp', vorlage.value, [['', 'Alle Aufgabentypen'], ...arten.value.map((t): [string, string] => [t.vorlage, kurzName(t)])], (w) => (vorlage.value = w)),
    menue('schwere', 'Schwierigkeit', String(schwere.value), SCHWERE.map((name, i) => [String(i), name]), (w) => (schwere.value = Number(w))),
  ]
})

/** Escape schliesst zuerst nur die offene Liste, nicht das ganze Fenster */
function escape(e: KeyboardEvent) {
  if ((e.currentTarget as HTMLElement).querySelector('.menue--offen')) e.preventDefault()
}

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
      <h2>Aufgabe auswählen</h2>
      <AppButton text="Schliessen" icon="schliessen" nur-icon variante="sekundaer" groesse="klein" @click="dialog?.close()" />
    </header>
    <p v-if="fehler" role="alert">Aufgaben konnten nicht geladen werden.</p>
    <template v-else>
      <div class="filter" @keydown.esc.capture="escape">
        <AppMenue v-for="m in menues" :key="m.id" :punkte="m.punkte" :label="`${m.label} wählen`" :knopf-text="m.text" knopf-art="neben" @waehle="m.setzen" />
        <label class="suche">
          <AppIcon name="suche" :size="18" />
          <input v-model="suche" type="search" autocomplete="off" placeholder="Suchen" aria-label="Aufgabe suchen" />
        </label>
      </div>
      <div class="bild">
        <HubEchteAufgabe v-if="frage?.echt" :key="liste[index]?.id" :aufgabe="frage.echt" />
        <TafelKarte v-else-if="frage" :inhalt="frage" class="karte" />
        <p v-else>Keine passende Aufgabe gefunden.</p>
      </div>
    </template>
    <p v-if="voll">Das Blatt ist voll. Öffne ein neues Blatt.</p>
    <footer>
      <nav v-if="frage" aria-label="Aufgaben durchblättern">
        <AppButton text="Vorherige Aufgabe" icon="winkel-links" nur-icon groesse="klein" variante="sekundaer" :gesperrt="!index" @click="index--" />
        <span>{{ tausender(index + 1) }} von {{ tausender(liste.length) }}</span>
        <AppButton text="Nächste Aufgabe" icon="winkel-rechts" nur-icon groesse="klein" variante="sekundaer" :gesperrt="index + 1 >= liste.length" @click="index++" />
      </nav>
      <AppButton v-if="hatAufgabe" text="Aufgabe entfernen" variante="sekundaer" groesse="klein" @click="waehlen(null)" />
      <AppButton :text="hatAufgabe ? 'Aufgabe ersetzen' : 'Aufs Whiteboard'" icon="tafel" groesse="klein" :gesperrt="!frage || voll" @click="waehlen(frage)" />
    </footer>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(var(--breite-aktuelles), 94vw);
  max-height: 94dvh;
  margin: auto;
  padding: var(--abstand-5);
  border: 0;
  border-radius: var(--radius-flaeche);
  background: var(--farbe-flaeche);
  box-shadow: var(--flaeche-glanz), var(--schatten-leiste);
  color: var(--farbe-text);
}

dialog::backdrop { background: var(--farbe-abdunkeln); }

header,
footer,
nav,
.filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--abstand-2);
}

header { justify-content: space-between; }

h2 {
  margin: 0;
  font-size: var(--text-titel);
}

.filter { margin-block: var(--abstand-4); }

/* Die Listen öffnen sich nach rechts und sind nie höher als die Aufgabe darunter */
.filter :deep(.menue__liste) {
  right: auto;
  left: 0;
  width: max-content;
  max-width: var(--menue-breite-klassen);
  max-height: var(--tafel-vorschau-hoehe);
  overflow-y: auto;
}

.suche {
  display: flex;
  flex: 1 1 var(--tafel-suche-breite);
  align-items: center;
  gap: var(--abstand-2);
  height: var(--hoehe-bedienelement-klein);
  margin-left: auto;
  padding: 0 var(--abstand-3);
  border-radius: var(--hub-knopf-radius);
  background: var(--farbe-seite);
  color: var(--farbe-text-leise);
}

.suche:focus-within { outline: var(--fokus-rahmen); }

.suche input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
}

/* Der Platz bleibt gleich hoch, damit beim Blättern nichts springt */
.bild {
  display: grid;
  align-content: center;
  height: var(--tafel-vorschau-hoehe);
  overflow: auto;
}

.bild > p { text-align: center; }

.bild > .karte {
  justify-self: center;
  width: min(100%, var(--tafel-vorschau-karte));
}

footer {
  justify-content: flex-end;
  margin-top: var(--abstand-4);
}

nav {
  margin-right: auto;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

@media (max-width: 660px) {
  dialog { padding: var(--abstand-4); }
  .bild { height: auto; min-height: var(--tafel-vorschau-karte-handy); }
}
</style>
