<script setup lang="ts" generic="T extends string | number">
/* Eigenes Auswahlmenü statt des Menüs vom Browser: überall gleiche Schrift und gleiche Farben, auch in der offenen Liste. */
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue'
import AppIcon from '../../icons/AppIcon.vue'

const { optionen, label = undefined, platzhalter = 'Bitte wählen', gesperrt = false } = defineProps<{
  optionen: readonly { wert: T; label: string; gesperrt?: boolean }[]
  /** Beschriftung für Vorleseprogramme, falls kein sichtbares <label> dabei steht */
  label?: string
  platzhalter?: string
  gesperrt?: boolean
  id?: string
  fehlerhaft?: boolean
  beschreibung?: string
}>()
const wert = defineModel<T>()

const offen = ref(false)
const knopf = ref<HTMLButtonElement | null>(null)
const liste = ref<HTMLElement | null>(null)
const listeId = useId()
const gewaehlt = computed(() => optionen.find((o) => o.wert === wert.value))

const punkte = () => [...(liste.value?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]

/* Die Liste liegt frei über der Seite, damit kein Fenster sie abschneidet. Unten kein Platz: sie öffnet nach oben. */
function platzieren() {
  const l = liste.value
  if (!l || !knopf.value) return
  const k = knopf.value.getBoundingClientRect()
  Object.assign(l.style, { left: '0px', top: '0px', minWidth: `${k.width}px`, maxHeight: '' })
  const null_ = l.getBoundingClientRect()
  const unten = innerHeight - k.bottom
  const hoch = unten < Math.min(null_.height, innerHeight / 2) && k.top > unten
  const hoehe = Math.min(null_.height, (hoch ? k.top : unten) - 12)
  const links = Math.max(8, Math.min(k.left, innerWidth - null_.width - 8))
  Object.assign(l.style, { left: `${links - null_.left}px`, top: `${(hoch ? k.top - hoehe - 4 : k.bottom + 4) - null_.top}px`, maxHeight: `${hoehe}px` })
}
function aussen(e: Event) {
  const ziel = e.target as Node
  if (!liste.value?.contains(ziel) && !knopf.value?.contains(ziel)) zu()
}
/* Bewegt sich die Seite (rollen, einblenden), bleibt die Liste am Knopf. Ist er nicht mehr zu sehen, geht sie zu. */
let bild = 0
let zuletzt = ''
function mitgehen() {
  const k = knopf.value?.getBoundingClientRect()
  const l = liste.value?.getBoundingClientRect()
  if (!k || !l || k.bottom < 0 || k.top > innerHeight) return zu()
  if ([k.left, k.top, l.left, l.top].map(Math.round).join() !== zuletzt) {
    platzieren()
    const neu = liste.value!.getBoundingClientRect()
    zuletzt = [k.left, k.top, neu.left, neu.top].map(Math.round).join()
  }
  bild = requestAnimationFrame(mitgehen)
}
async function auf() {
  if (offen.value) return
  offen.value = true
  addEventListener('pointerdown', aussen, true)
  addEventListener('resize', zu)
  await nextTick()
  if (!offen.value) return
  zuletzt = ''
  mitgehen()
  const ziel = liste.value?.querySelector<HTMLElement>('[aria-selected="true"]') ?? punkte()[0]
  ziel?.focus({ preventScroll: true })
  if (ziel && liste.value) liste.value.scrollTop = ziel.offsetTop - liste.value.clientHeight / 2
}
function zu() {
  offen.value = false
  removeEventListener('pointerdown', aussen, true)
  cancelAnimationFrame(bild)
  removeEventListener('resize', zu)
}
function waehle(neu: T) {
  wert.value = neu
  zu()
  knopf.value?.focus()
}

let getippt = ''
let tippZeit = 0
function taste(e: KeyboardEvent) {
  if (!offen.value) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); auf() }
    return
  }
  if (e.key === 'Tab') return zu()
  /* Tasten gehören der offenen Liste: nicht auch das Fenster dahinter schliessen oder auf der Seite blättern */
  e.stopPropagation()
  if (e.key === 'Escape') {
    e.preventDefault(); zu(); knopf.value?.focus()
    return
  }
  const alle = punkte()
  const i = alle.indexOf(document.activeElement as HTMLButtonElement)
  const ziel = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: alle.length - 1 }[e.key]
  if (ziel !== undefined) {
    e.preventDefault()
    alle[Math.max(0, Math.min(alle.length - 1, ziel))]?.focus()
  } else if (e.key.length === 1 && e.key !== ' ') {
    getippt = e.timeStamp - tippZeit < 700 ? getippt + e.key.toLowerCase() : e.key.toLowerCase()
    tippZeit = e.timeStamp
    alle.find((b) => b.textContent?.trim().toLowerCase().startsWith(getippt))?.focus()
  }
}
onBeforeUnmount(zu)
</script>

<template>
  <span class="aw" @keydown="taste">
    <button
      :id="id"
      ref="knopf"
      type="button"
      class="aw__knopf"
      :class="{ 'aw__knopf--fehler': fehlerhaft }"
      aria-haspopup="listbox"
      :aria-expanded="offen"
      :aria-controls="offen ? listeId : undefined"
      :aria-label="label ? `${label}: ${gewaehlt?.label ?? platzhalter}` : undefined"
      :aria-invalid="fehlerhaft ? 'true' : undefined"
      :aria-describedby="beschreibung"
      :disabled="gesperrt"
      @click="offen ? zu() : auf()"
    >
      <slot name="vorne" />
      <span class="aw__text" :class="{ 'aw__text--leer': !gewaehlt }">{{ gewaehlt?.label ?? platzhalter }}</span>
      <AppIcon name="pfeil-unten" :size="18" class="aw__pfeil" />
    </button>
    <span v-if="offen" :id="listeId" ref="liste" class="aw__liste" role="listbox" :aria-label="label">
      <button v-for="o in optionen" :key="o.wert" type="button" class="aw__punkt" role="option" tabindex="-1" :aria-selected="o.wert === wert" :disabled="o.gesperrt" @click="waehle(o.wert)">
        <span class="aw__name">{{ o.label }}</span>
        <AppIcon v-if="o.wert === wert" name="haken" :size="16" />
      </button>
    </span>
  </span>
</template>

<style scoped>
.aw { display: inline-flex; min-width: 0; max-width: 100%; }
.aw__knopf {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  width: 100%;
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-halbfett);
  text-align: left;
  cursor: pointer;
}
.aw__knopf:hover:not(:disabled), .aw__knopf[aria-expanded='true'] { background: var(--hub-knopf-ruhig-hover); }
.aw__knopf:focus-visible, .aw__punkt:focus-visible { outline: var(--fokus-rahmen); outline-offset: calc(-1 * var(--fokus-abstand)); }
.aw__knopf:disabled { opacity: 0.5; cursor: not-allowed; }
.aw__knopf--fehler { outline: var(--linie-duenn) solid var(--farbe-fehler); }
.aw__text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.aw__text--leer, .aw__pfeil { color: var(--farbe-text-leise); }
.aw__pfeil { flex: none; }

.aw__liste {
  position: fixed;
  z-index: var(--ebene-menue);
  display: grid;
  width: max-content;
  max-width: calc(100vw - var(--abstand-4));
  padding: var(--abstand-1);
  overflow-y: auto;
  border-radius: var(--radius-flaeche);
  background: var(--hub-menue);
  box-shadow: var(--schatten-leiste);
}
.aw__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: var(--abstand-2) var(--abstand-3);
  border: 0;
  border-radius: var(--radius-klein);
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  line-height: var(--zeilenhoehe-eng);
  text-align: left;
  cursor: pointer;
}
.aw__name { flex: 1; }
.aw__punkt:hover:not(:disabled), .aw__punkt:focus { background: var(--hub-knopf-ruhig-hover); }
.aw__punkt[aria-selected='true'] { background: var(--farbe-menue-aktiv); color: var(--farbe-akzent); }
.aw__punkt:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
