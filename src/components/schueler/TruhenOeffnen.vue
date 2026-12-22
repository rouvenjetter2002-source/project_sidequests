<script setup lang="ts">
/* Truhe öffnen: Truhe fällt herein, das Kind tippt, sie rüttelt, geht mit Licht auf, Münzen fliegen heraus und der Betrag zählt hoch.
   Liegt ein Gegenstand darin, steigt danach seine Karte auf. Mehrere Truhen kommen nacheinander. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { BOOSTER_AUFGABEN, BOOSTER_NAME, TRUHEN_GRUND, TRUHEN_NAME, api, gegenstandVon, type Truhe, type TruhenInhalt } from '../../api'
import { tausender } from '../../api/zahlAnzeige'
import { effektTon, effektVorladen, stoppen } from '../../composables/sound'
import { bewegungAus } from '../../composables/bewegung'
import BoosterBild from './BoosterBild.vue'
import GegenstandBild from './GegenstandBild.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'
import TruhenBild from './TruhenBild.vue'

const props = defineProps<{ truhen: Truhe[]; schuelerId: string }>()
const emit = defineEmits<{ zu: []; stand: [kontostand: number] }>()

const SELTENHEIT = { gewoehnlich: 'Gewöhnlich', selten: 'Selten', episch: 'Episch', legendaer: 'Legendär' } as const
const liste = [...props.truhen]
const nr = ref(0)
const truhe = computed(() => liste[nr.value]!)
type Phase = 'zu' | 'ruettelt' | 'offen' | 'fertig' | 'fehler'
const phase = ref<Phase>('zu')
const inhalt = ref<TruhenInhalt | null>(null)
const gezeigt = ref(0)
const ausgeruestet = ref(false)
const gegenstand = computed(() => (inhalt.value?.gegenstand ? gegenstandVon(inhalt.value.gegenstand) : undefined))
const form = computed(() => (gegenstand.value?.kategorie === 'hintergrund' ? 'breit' : ['figur', 'rahmen'].includes(gegenstand.value?.kategorie ?? '') ? 'hoch' : 'quadrat'))
const offen = computed(() => phase.value === 'offen' || phase.value === 'fertig')
const ruhig = bewegungAus()
const muenzen = Array.from({ length: 26 }, (_, i) => {
  const seite = (i / 25 - 0.5) * 2
  return { x: `${seite * 46 + (Math.random() - 0.5) * 12}cqw`, hoch: `${-34 - Math.random() * 34}cqw`, groesse: 20 + Math.random() * 18, warten: `${Math.random() * 0.35}s`, dreh: `${(Math.random() - 0.5) * 900}deg` }
})

let lebt = true
const offenesBild = ref<{ $el: HTMLElement } | null>(null)
const bildBereit = () => offenesBild.value?.$el.querySelector('img')?.decode().catch(() => undefined)
const warte = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ruhig ? 0 : ms))
async function oeffnen() {
  if (phase.value !== 'zu' && phase.value !== 'fehler') return
  phase.value = 'ruettelt'
  const [ergebnis] = await Promise.all([api.oeffneTruhe(props.schuelerId, truhe.value.id).catch(() => null), warte(900), bildBereit()])
  if (!lebt) return
  if (!ergebnis) { phase.value = 'fehler'; return }
  inhalt.value = ergebnis
  phase.value = 'offen'
  effektTon('muenzregen')
  emit('stand', ergebnis.kontostand)
  zaehlen(ergebnis.coins)
  await warte(ergebnis.gegenstand ? 1500 : 1100)
  if (lebt) phase.value = 'fertig'
}
function zaehlen(ziel: number) {
  if (ruhig) { gezeigt.value = ziel; return }
  const start = performance.now()
  const schritt = (jetzt: number) => {
    const t = Math.min(1, Math.max(0, (jetzt - start) / 1000))
    gezeigt.value = Math.round(ziel * (1 - Math.pow(1 - t, 3)))
    if (t < 1 && lebt) requestAnimationFrame(schritt)
  }
  requestAnimationFrame(schritt)
}
function weiter() {
  if (nr.value + 1 >= liste.length) { emit('zu'); return }
  nr.value += 1
  inhalt.value = null
  gezeigt.value = 0
  ausgeruestet.value = false
  phase.value = 'zu'
}
async function ausruesten() {
  if (!gegenstand.value) return
  ausgeruestet.value = (await api.ruesteAus(props.schuelerId, gegenstand.value.kategorie, gegenstand.value.id)) !== null
}

const fenster = ref<HTMLElement | null>(null)
const taste = (e: KeyboardEvent) => { if (e.key === 'Escape' && phase.value !== 'ruettelt') emit('zu') }
onMounted(() => { void effektVorladen('muenzregen'); window.addEventListener('keydown', taste); fenster.value?.focus() })
onBeforeUnmount(() => { lebt = false; stoppen(); window.removeEventListener('keydown', taste) })
</script>

<template>
  <Teleport to="body">
    <div ref="fenster" class="to" :class="[`to--${truhe.art}`, { 'to--offen': offen }]" data-thema="schueler" role="dialog" aria-modal="true" aria-labelledby="to-titel" tabindex="-1">
      <div class="to__strahlen" aria-hidden="true" />
      <button type="button" class="to__zu" aria-label="Schliessen" :disabled="phase === 'ruettelt'" @click="emit('zu')">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <div :key="nr" class="to__inhalt">
        <header class="to__kopf">
          <h2 id="to-titel">{{ TRUHEN_NAME[truhe.art] }}</h2>
          <p>{{ TRUHEN_GRUND[truhe.art] }}</p>
        </header>

        <button type="button" class="buehne" :class="`buehne--${phase}`" :disabled="phase !== 'zu' && phase !== 'fehler'" :aria-label="offen ? 'Die Truhe ist offen' : 'Truhe öffnen'" @click="oeffnen">
          <span class="glut" aria-hidden="true" />
          <TruhenBild v-if="!offen" :art="truhe.art" class="truhe truhe--zu" />
          <!-- Immer da, aber zuerst unsichtbar: So ist das Bild beim Öffnen schon geladen -->
          <TruhenBild ref="offenesBild" :art="truhe.art" offen class="truhe truhe--offen" :class="{ 'truhe--versteckt': !offen }" />
          <span v-if="offen" class="blitz" aria-hidden="true" />
          <span v-if="offen && !ruhig" class="muenzen" aria-hidden="true">
            <span v-for="(m, i) in muenzen" :key="i" class="flug" :style="{ '--x': m.x, '--hoch': m.hoch, '--dreh': m.dreh, animationDelay: m.warten }"><MuenzeSymbol :size="m.groesse" /></span>
          </span>
          <span v-if="gegenstand && phase === 'fertig'" class="karte" :class="[`karte--${form}`, `karte--${gegenstand.seltenheit}`]"><GegenstandBild :id="gegenstand.id" lebt /></span>
        </button>

        <div class="to__fuss" aria-live="polite">
          <template v-if="offen">
            <p class="betrag"><MuenzeSymbol :size="44" />+ {{ tausender(gezeigt) }}</p>
            <p v-if="gegenstand && phase === 'fertig'" class="fund"><b>{{ gegenstand.name }}</b><span :class="`selten--${gegenstand.seltenheit}`">{{ SELTENHEIT[gegenstand.seltenheit] }}</span></p>
            <p v-if="inhalt?.booster && phase === 'fertig'" class="fund fund--booster"><BoosterBild :faktor="inhalt.booster" :size="46" /><span class="fund__text"><b>{{ BOOSTER_NAME[inhalt.booster] }}</b><small>für {{ BOOSTER_AUFGABEN }} richtige Aufgaben</small></span></p>
            <div v-if="phase === 'fertig'" class="knoepfe">
              <button v-if="gegenstand && gegenstand.kategorie !== 'emote'" type="button" class="knopf knopf--leise" :disabled="ausgeruestet" @click="ausruesten">{{ ausgeruestet ? 'Ausgerüstet' : 'Ausrüsten' }}</button>
              <button type="button" class="knopf" @click="weiter">{{ nr + 1 < liste.length ? 'Nächste Truhe' : 'Weiter' }}</button>
            </div>
          </template>
          <p v-else-if="phase === 'fehler'" class="tippen">Das hat nicht geklappt. Tippe noch einmal auf die Truhe.</p>
          <p v-else class="tippen" :class="{ 'tippen--weg': phase === 'ruettelt' }">Tippe auf die Truhe!</p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.to { --licht: var(--truhe-licht-holz); position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; overflow: hidden; background: radial-gradient(80% 70% at 50% 50%, color-mix(in srgb, var(--licht) 26%, var(--truhe-grund)), var(--truhe-grund) 75%); color: var(--farbe-text-hell); outline: none; animation: to-ein 0.25s ease-out; }
.to--silber { --licht: var(--truhe-licht-silber); }
.to--gold { --licht: var(--truhe-licht-gold); }
.to__strahlen { position: absolute; left: 50%; top: 50%; width: 200vmax; height: 200vmax; margin: -100vmax 0 0 -100vmax; opacity: 0; transform: scale(0.3); background: repeating-conic-gradient(color-mix(in srgb, var(--licht) 32%, transparent) 0deg 7deg, transparent 7deg 22deg); -webkit-mask-image: radial-gradient(circle, black, transparent 46%); mask-image: radial-gradient(circle, black, transparent 46%); transition: opacity 0.5s ease-out, transform 0.9s cubic-bezier(0.2, 0.9, 0.2, 1); animation: to-kreisen 80s linear infinite; }
.to--offen .to__strahlen { opacity: 1; transform: none; }
.to__zu { position: absolute; top: 18px; right: 22px; z-index: 3; display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; }
.to__inhalt { position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px; text-align: center; }
.to__kopf h2 { margin: 0; font-size: clamp(32px, 6vh, 52px); font-weight: 800; line-height: 1.1; }
.to__kopf p { margin: 4px 0 0; font-size: 20px; font-weight: 600; color: var(--farbe-text-leise); }
.buehne { position: relative; width: min(82vw, 46vh, 440px); aspect-ratio: 1; padding: 0; border: 0; background: none; container-type: inline-size; cursor: pointer; animation: truhe-faellt 0.7s cubic-bezier(0.3, 0, 0.5, 1) both; }
.buehne:disabled { cursor: default; opacity: 1; }
.buehne:focus-visible { outline: 3px solid var(--licht); outline-offset: 6px; border-radius: 24px; }
.glut { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--licht) 50%, transparent), transparent 62%); opacity: 0.6; }
.truhe { position: absolute; }
.truhe--offen { inset: 0; animation: truhe-auf 0.5s cubic-bezier(0.2, 1.5, 0.4, 1) both; transform-origin: 50% 98%; }
.truhe--versteckt { visibility: hidden; animation: none; }
.truhe--zu { left: 12.5%; width: 81.25%; bottom: 0; transform-origin: 50% 90%; animation: truhe-lockt 2.4s 1s ease-in-out infinite; }
.buehne--ruettelt .truhe--zu { animation: truhe-ruettelt 0.9s linear both; }
.blitz { position: absolute; inset: -30%; border-radius: 50%; background: radial-gradient(circle, var(--truhe-blitz), color-mix(in srgb, var(--licht) 70%, transparent) 35%, transparent 68%); pointer-events: none; animation: truhe-blitz 0.7s ease-out both; }
.muenzen { position: absolute; left: 50%; top: 58%; pointer-events: none; }
.flug { position: absolute; margin: -14px; opacity: 0; animation: muenze-seite 1.15s cubic-bezier(0.15, 0.6, 0.6, 1) both; }
.flug > * { animation: muenze-hoch 1.15s both; animation-delay: inherit; }
.karte { position: absolute; left: 50%; bottom: 34%; overflow: hidden; border-radius: 18px; border: 3px solid var(--rand); background: var(--truhe-grund); box-shadow: 0 0 40px var(--rand), 0 18px 30px rgba(0, 0, 0, 0.5); --rand: var(--seltenheit-gewoehnlich); transform: translateX(-50%); animation: karte-steigt 0.8s cubic-bezier(0.2, 1.1, 0.3, 1) both; }
.karte--hoch { width: 48%; aspect-ratio: 1440 / 1980; }
.karte--breit { width: 92%; aspect-ratio: 16 / 9; }
.karte--quadrat { width: 58%; aspect-ratio: 1; }
.karte :deep(.bild) { position: absolute; inset: 0; }
.karte--selten { --rand: var(--seltenheit-selten); }
.karte--episch { --rand: var(--seltenheit-episch); }
.karte--legendaer { --rand: var(--seltenheit-legendaer); }
.to__fuss { display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 196px; }
.betrag { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 46px; font-weight: 800; line-height: 1.1; color: var(--muenze-text); font-variant-numeric: tabular-nums; }
.fund { display: flex; align-items: baseline; gap: 12px; margin: 0; font-size: 24px; animation: to-hoch 0.4s ease-out both; }
.fund--booster { align-items: center; }
.fund .fund__text { display: flex; flex-direction: column; align-items: flex-start; font-size: inherit; line-height: 1.2; color: inherit; }
.fund__text small { font-size: 17px; font-weight: 600; color: var(--farbe-text-leise); }
.to--gold .to__fuss { min-height: 240px; }
.fund > span { font-size: 18px; font-weight: 700; color: var(--seltenheit-gewoehnlich); }
.fund .selten--selten { color: var(--seltenheit-selten); }
.fund .selten--episch { color: var(--seltenheit-episch); }
.fund .selten--legendaer { color: var(--seltenheit-legendaer); }
.knoepfe { display: flex; gap: 12px; margin-top: auto; animation: to-hoch 0.4s ease-out both; }
.knopf { min-width: 160px; min-height: 58px; padding: 0 26px; border: 0; border-radius: 16px; background: var(--truhe-knopf); color: var(--truhe-knopf-text); font: inherit; font-size: 20px; font-weight: 800; cursor: pointer; }
.knopf--leise { background: var(--truhe-knopf-leise); color: inherit; }
.tippen { margin: 0; font-size: 24px; font-weight: 700; transition: opacity 0.2s; }
.tippen--weg { opacity: 0; }
@keyframes to-ein { from { opacity: 0; } }
@keyframes to-kreisen { to { rotate: 360deg; } }
@keyframes to-hoch { from { opacity: 0; transform: translateY(12px); } }
@keyframes truhe-faellt { 0% { transform: translateY(-70vh); } 55% { transform: none; animation-timing-function: ease-out; } 72% { transform: translateY(-6%); animation-timing-function: ease-in; } 88%, 100% { transform: none; } }
@keyframes truhe-lockt { 0%, 70%, 100% { transform: none; } 76%, 88% { transform: rotate(-2.5deg); } 82%, 94% { transform: rotate(2.5deg); } }
@keyframes truhe-ruettelt { 0% { transform: none; } 10%, 30%, 50%, 70%, 90% { transform: rotate(-4deg) scale(1.02); } 20%, 40%, 60%, 80% { transform: rotate(4deg) scale(1.03); } 100% { transform: scale(1.06, 0.92); } }
@keyframes truhe-auf { from { transform: scale(1.06, 0.8); } to { transform: none; } }
@keyframes truhe-blitz { from { opacity: 1; transform: scale(0.4); } to { opacity: 0; transform: scale(1.3); } }
@keyframes muenze-seite { 0% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; transform: translateX(var(--x)); } }
@keyframes muenze-hoch { 0% { transform: none; animation-timing-function: cubic-bezier(0.2, 0.7, 0.5, 1); } 45% { transform: translateY(var(--hoch)) rotate(calc(var(--dreh) / 2)); animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.4); } 100% { transform: translateY(46cqw) rotate(var(--dreh)); } }
@keyframes karte-steigt { from { opacity: 0; transform: translate(-50%, 45%) scale(0.3); } 40% { opacity: 1; } to { transform: translateX(-50%); } }
@media (max-width: 520px) { .to__kopf p, .tippen { font-size: 18px; } .betrag { font-size: 38px; } .knopf { min-width: 0; font-size: 18px; } }
@media (prefers-reduced-motion: reduce) { .to, .to *, .to__strahlen { animation: none !important; transition: none; } .blitz { display: none; } }
</style>
