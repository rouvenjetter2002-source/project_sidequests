<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
/* Frage vor dem Kauf: Vorschau mit dem Gegenstand, Preis, Kontostand und der Knopf «Kaufen». */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { preisVon, type Gegenstand, type SchuelerStart } from '../../api'
import { namenStilVon } from '../../api/garderobe'
import GegenstandBild from './GegenstandBild.vue'
import HeldKarte from './HeldKarte.vue'
import AufgabenVorschau from './AufgabenVorschau.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'
import EffektProbe from './EffektProbe.vue'
import SoundProbe from './SoundProbe.vue'
import { useHandy } from '../../composables/handy'

const props = defineProps<{ gegenstand: Gegenstand; start: SchuelerStart; gratis: boolean; beschaeftigt: boolean; imBesitz?: boolean; ausgeruestet?: boolean; nurAnsehen?: boolean }>()
const emit = defineEmits<{ zu: []; kaufen: []; ausruesten: []; imShop: [] }>()

const SELTENHEIT = { gewoehnlich: 'Gewöhnlich', selten: 'Selten', episch: 'Episch', legendaer: 'Legendär' } as const
const zahl = (n: number) => tausender(n)
const preisText = (n: number | null) => (n === null ? '–' : zahl(n))

const handy = useHandy()
/** null: Preis nicht geladen (keine Verbindung), dann kann man nicht kaufen */
const preis = computed(() => preisVon(props.gegenstand))
const coins = computed(() => props.start.schueler.coins)
const reicht = computed(() => props.gratis || (preis.value !== null && coins.value >= preis.value))
const fehlt = computed(() => (preis.value === null ? 0 : Math.max(0, preis.value - coins.value)))

/* Vorschau auf der Spielerkarte: so sieht sie mit dem Gegenstand aus */
const zeigtKarte = computed(() => ['figur', 'hintergrund', 'rahmen', 'namen'].includes(props.gegenstand.kategorie))
const vorschauStart = computed<SchuelerStart>(() => {
  const g = props.gegenstand
  const s = props.start.schueler
  const name = g.id.slice(g.kategorie.length + 1)
  return {
    ...props.start,
    schueler: {
      ...s,
      figur: g.kategorie === 'figur' ? name : s.figur,
      hintergrund: g.kategorie === 'hintergrund' ? name : s.hintergrund,
      rahmen: g.kategorie === 'rahmen' ? name : s.rahmen,
      namenStil: g.kategorie === 'namen' ? namenStilVon(g.id) : s.namenStil,
    },
  }
})

/* Die Vorschau ist die echte Spielerkarte genau so gross wie auf der Startseite (Breite der Seite, Höhe aus dem Design),
   nur passend verkleinert, wenn das Fenster schmaler ist */
function seitenBreite() {
  const inhalt = document.querySelector('main.inhalt')
  if (!inhalt) return 1184
  const st = getComputedStyle(inhalt)
  return Math.round(inhalt.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight)) || 1184
}
const BREITE = ref(seitenBreite())
const HOEHE = ref(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hoehe-held')) || 380)
const huelle = ref<HTMLElement | null>(null)
const mass = ref(0.8)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!huelle.value) return
  const aussen = huelle.value.parentElement ?? huelle.value
  beobachter = new ResizeObserver(() => { mass.value = Math.min(1, aussen.clientWidth / BREITE.value) })
  beobachter.observe(aussen)
})
onBeforeUnmount(() => beobachter?.disconnect())

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="kauf" @click.self="emit('zu')">
    <div class="kauf__box" role="dialog" aria-modal="true" aria-labelledby="kauf-titel">
      <button type="button" class="kauf__zu" aria-label="Schliessen" @click="emit('zu')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div class="kauf__kopf">
        <span class="kauf__selten" :class="`kauf__selten--${gegenstand.seltenheit}`">{{ SELTENHEIT[gegenstand.seltenheit] }}</span>
        <h2 id="kauf-titel">{{ gegenstand.name }}</h2>
        <p v-if="gegenstand.text" class="kauf__text">{{ gegenstand.text }}</p>
      </div>

      <div v-if="zeigtKarte && handy" class="kauf__handy"><HeldKarte :start="vorschauStart" /></div>
      <div v-else-if="zeigtKarte" ref="huelle" class="kauf__vorschau" :style="{ width: `${BREITE * mass}px`, height: `${HOEHE * mass}px` }">
        <div class="kauf__buehne" :style="{ width: `${BREITE}px`, height: `${HOEHE}px`, transform: `scale(${mass})` }"><HeldKarte :start="vorschauStart" /></div>
      </div>
      <div v-else-if="gegenstand.kategorie === 'fortschritt'" class="kauf__weg">
        <AufgabenVorschau :look="{ figur: start.schueler.figur, hintergrund: start.schueler.hintergrund, fortschritt: gegenstand.id === 'fortschritt-weg' ? 'weg' : 'leiste', effekt: 'keiner' }" />
      </div>
      <div v-else class="kauf__bild" :class="{ 'kauf__bild--sound': ['sound', 'effekt', 'emote'].includes(gegenstand.kategorie) }"><GegenstandBild :id="gegenstand.id" lebt /></div>
      <SoundProbe v-if="gegenstand.kategorie === 'sound' && gegenstand.quelle !== 'basis'" :id="gegenstand.id" class="kauf__probe" />
      <EffektProbe v-if="gegenstand.kategorie === 'effekt' && gegenstand.quelle !== 'basis'" :id="gegenstand.id" class="kauf__probe" />

      <div v-if="imBesitz" class="kauf__fuss">
        <div class="kauf__preis">
          <span class="kauf__zahl">Im Besitz</span>
          <span class="kauf__klein">{{ gegenstand.kategorie === 'emote' ? 'Du kannst es im Live-Quiz auf die Tafel schicken.' : ausgeruestet ? 'Das hast du gerade ausgerüstet.' : 'Du kannst es jetzt ausrüsten.' }}</span>
        </div>
        <button v-if="gegenstand.kategorie !== 'emote'" type="button" class="kauf__knopf" :disabled="ausgeruestet || beschaeftigt" @click="emit('ausruesten')">{{ ausgeruestet ? 'Ausgerüstet' : 'Ausrüsten' }}</button>
      </div>
      <div v-else-if="nurAnsehen" class="kauf__fuss">
        <div class="kauf__preis">
          <span class="kauf__zahl">Noch nicht im Besitz</span>
          <span class="kauf__klein">{{ gegenstand.quelle === 'lootbox' ? 'Diesen Gegenstand findest du in einer Loot-Box.' : `Im Shop kostet er ${preisText(preis)} Coins.` }}</span>
        </div>
        <button v-if="gegenstand.quelle !== 'lootbox'" type="button" class="kauf__knopf" @click="emit('imShop')">Im Shop ansehen</button>
      </div>
      <div v-else class="kauf__fuss">
        <div class="kauf__preis">
          <span class="kauf__zahl"><MuenzeSymbol :size="40" />{{ gratis ? 'Gratis' : preisText(preis) }}</span>
          <span v-if="gratis" class="kauf__klein">Als Lehrperson hast du unendlich Coins.</span>
          <span v-else-if="reicht" class="kauf__klein">Du hast {{ zahl(coins) }} Coins. Danach bleiben dir {{ zahl(coins - (preis ?? 0)) }}.</span>
          <span v-else-if="preis === null" class="kauf__klein kauf__klein--fehlt">Der Preis fehlt noch. Bitte lade die Seite neu.</span>
          <span v-else class="kauf__klein kauf__klein--fehlt">Du hast {{ zahl(coins) }} Coins. Dir fehlen noch {{ zahl(fehlt) }}.</span>
        </div>
        <button type="button" class="kauf__knopf" :disabled="!reicht || beschaeftigt" @click="emit('kaufen')">{{ reicht ? 'Kaufen' : preis === null ? 'Nicht verfügbar' : 'Zu wenig Coins' }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kauf { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.72); backdrop-filter: blur(4px); }
.kauf__box { position: relative; display: flex; flex-direction: column; gap: 18px; box-sizing: border-box; width: min(1240px, 100%); max-height: 100%; overflow-x: hidden; overflow-y: auto; scrollbar-width: none; padding: 26px 28px 24px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten), 0 30px 70px rgba(0, 0, 0, 0.5); }
.kauf__zu { position: absolute; top: 14px; right: 14px; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; padding: 0; border-radius: 50%; border: 0; background: transparent; color: var(--farbe-text-leise); cursor: pointer; }
.kauf__zu:hover { color: var(--farbe-text); }
.kauf__kopf { display: flex; flex-direction: column; gap: 2px; }
.kauf__kopf h2 { margin: 0; font-size: 36px; font-weight: 800; }
.kauf__text { margin: 4px 0 0; color: var(--farbe-text-leise); }
.kauf__selten { font-size: 16px; font-weight: 700; color: var(--seltenheit-gewoehnlich); }
.kauf__selten--selten { color: var(--seltenheit-selten); }
.kauf__selten--episch { color: var(--seltenheit-episch); }
.kauf__selten--legendaer { color: var(--seltenheit-legendaer); }
.kauf__box::-webkit-scrollbar { display: none; }
.kauf__handy { pointer-events: none; display: flex; flex-direction: column; }
.kauf__vorschau { position: relative; align-self: center; max-width: 100%; margin: 24px 0 44px; }
.kauf__buehne { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; transform-origin: 0 0; pointer-events: none; }
.kauf__weg { pointer-events: none; flex: none; }
/* Genau so hoch wie in der Aufgabe: die Bühne darf hier nicht schrumpfen */
.kauf__weg :deep(.buehne:not(.buehne--hoch)) { flex: none; height: var(--hoehe-aufg-buehne); min-height: var(--hoehe-aufg-buehne); }
.kauf__bild { position: relative; align-self: center; width: min(100%, 420px); aspect-ratio: 16 / 9; border-radius: var(--radius-karte); overflow: hidden; }
.kauf__bild--sound { aspect-ratio: 4 / 3; }
.kauf__probe { align-self: center; }
.kauf__bild :deep(.bild) { position: absolute; inset: 0; }
.kauf__fuss { display: flex; align-items: center; justify-content: space-between; gap: 22px; flex-wrap: wrap; }
.kauf__preis { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.kauf__zahl { display: inline-flex; align-items: center; gap: 12px; font-size: 38px; font-weight: 800; }
.kauf__klein { color: var(--farbe-text-leise); font-size: 17px; }
.kauf__klein--fehlt { color: var(--aufg-falsch-2); }
.kauf__knopf { flex: 1 1 280px; max-width: 420px; min-height: 58px; padding: 0 24px; border: 0; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); color: var(--feier-gewoehnlich-dunkel); font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; box-shadow: 0 5px 0 var(--sammlung-knopf-kante); transition: transform 120ms ease; }
.kauf__knopf:hover:not(:disabled) { transform: translateY(-2px); }
.kauf__knopf:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 2px 0 var(--sammlung-knopf-kante); }
.kauf__knopf:disabled { background: var(--sammlung-bild-flaeche); color: var(--farbe-text-leise); box-shadow: none; cursor: default; }
.kauf__knopf:focus-visible, .kauf__zu:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
@media (max-width: 760px) { .kauf__box { padding: 20px 16px; } .kauf__kopf h2 { font-size: 28px; } .kauf__zahl { font-size: 30px; } .kauf__knopf { max-width: none; } }
</style>
