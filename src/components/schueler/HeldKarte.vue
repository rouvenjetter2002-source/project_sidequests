<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SchuelerStart } from '../../api'
import RahmenLicht from './RahmenLicht.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import { figurKarten, hintergrundBilder, masseFuerRahmen, symbolBilder } from '../../assets/design'
import { useHandy } from '../../composables/handy'
import RangSchild from './RangSchild.vue'
import HintergrundBild from './HintergrundBild.vue'
import { flammenStufe } from '../../api'
import FlammenBild from './FlammenBild.vue'
import NamenSchrift from './NamenSchrift.vue'

/* Grosse Spielerkarte oben auf der Startseite */
const props = defineProps<{ start: SchuelerStart; wechselbar?: boolean; rangWaehlbar?: boolean; /** Niedrig, damit darunter mehr Platz bleibt */ kompakt?: boolean }>()
const emit = defineEmits<{ wechseln: []; rang: [] }>()

/* Neigung zur Maus: höchstens 7 Grad, nur mit echter Maus */
const neigung = ref({ x: 0, y: 0 })
function bewegen(e: PointerEvent) {
  if (handy.value || e.pointerType !== 'mouse') return
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  neigung.value = { x: -((e.clientY - r.top) / r.height - 0.5) * 14, y: ((e.clientX - r.left) / r.width - 0.5) * 14 }
}
const gerade = () => { neigung.value = { x: 0, y: 0 } }

/* Der Inhalt der Karte wächst mit ihrer Höhe (Design: 336 px = Faktor 1) */
const huelle = ref<HTMLElement | null>(null)
const faktor = ref(1)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!huelle.value) return
  beobachter = new ResizeObserver(() => {
    if (huelle.value) faktor.value = Math.max(props.kompakt ? 0.5 : 1, huelle.value.offsetHeight / 336)
    void nameEinpassen()
  })
  beobachter.observe(huelle.value)
})
onBeforeUnmount(() => beobachter?.disconnect())

/* Lange Namen werden so weit verkleinert, dass sie nie hinter der Karte verschwinden */
const nameFeld = ref<HTMLElement | null>(null)
async function nameEinpassen() {
  await nextTick()
  const h = huelle.value
  const n = nameFeld.value
  if (!h || !n) return
  /* Eigene Schrift des Namensstils zuerst laden, sonst wird mit der falschen Breite gerechnet */
  const schrift = n.querySelector('.ns')
  if (schrift) await document.fonts?.load(`40px ${getComputedStyle(schrift).fontFamily}`, s.value.spielername).catch(() => undefined)
  n.style.fontSize = ''
  if (handy.value) {
    /* Handy: ein Name aus einem Wort wird lieber kleiner als mitten im Wort getrennt */
    if (/\s/.test(s.value.spielername)) return
    const platz = n.clientWidth
    let groesse = parseFloat(getComputedStyle(n).fontSize)
    n.style.width = 'max-content'
    /* Genau messen: Schon ein halbes Pixel zu viel trennt den letzten Buchstaben ab */
    while (n.getBoundingClientRect().width > platz - 1 && groesse > 13) n.style.fontSize = `${--groesse}px`
    n.style.width = ''
    return
  }
  const f = faktor.value
  const platzBreite = (h.offsetWidth * 0.739 - (mass.value.breite * f) / 2 - (56 + 20) * f) / (1.1 * f)
  n.style.width = 'max-content'
  const breite = n.offsetWidth
  n.style.width = ''
  if (breite > platzBreite) n.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(n).fontSize) * platzBreite) / breite)}px`
}
onMounted(() => void document.fonts?.ready.then(nameEinpassen))

const handy = useHandy()
const s = computed(() => props.start.schueler)
const hintergrund = computed(() => (s.value.hintergrund ? hintergrundBilder[s.value.hintergrund] : undefined))
const figur = computed(() => (s.value.figur ? (figurKarten[s.value.figur]) : undefined))
const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild', 'smaragd', 'diamant']
const rahmen = computed(() => (s.value.rahmen && RAHMEN.includes(s.value.rahmen) ? s.value.rahmen : null))
const bildfarben = computed(() => {
  const f = s.value.figur && s.value.figur !== 'platzhalter' ? s.value.figur : 'platzhalter'
  return { '--bf0': `var(--bildfarbe-${f}-0, var(--bf0))`, '--bf1': `var(--bildfarbe-${f}-1, var(--bf1))`, '--bf2': `var(--bildfarbe-${f}-2, var(--bf2))` }
})
const mass = computed(() => masseFuerRahmen(s.value.rahmen))
const neuling = computed(() => props.start.rang === null && !hintergrund.value)
const lang = computed(() => s.value.spielername.length > 10)
watch([() => s.value.spielername, () => s.value.namenStil, mass, neuling, handy], nameEinpassen)
const waldHintergrund = computed(() => s.value.hintergrund === 'wald')

/* Die Karte sitzt im Design 345.5 px vom rechten Rand (Karte 1324 px breit) und etwas unter der Mitte.
   Als Anteil gerechnet bleibt sie so bei jeder Breite am gleichen Platz. */
const kartePos = computed(() => ({
  left: `calc(73.9% - ${(mass.value.breite * faktor.value) / 2}px)`,
  top: `calc(50% + ${(mass.value.oben + mass.value.hoehe / 2 - 168) * faktor.value}px)`,
  width: `${mass.value.breite * faktor.value}px`,
  height: `${mass.value.hoehe * faktor.value}px`,
}))
/* Auf dem Handy steht die Karte rechts neben dem Namen, kleiner und ohne Verschiebung */
const kartePosHandy = computed(() => ({
  width: props.kompakt ? 'min(31vw, 128px)' : 'min(40vw, 168px)',
  aspectRatio: `${mass.value.breite} / ${mass.value.hoehe}`,
}))
/* Ragt die Karte über den Hintergrund hinaus, bekommt die Seite oben und unten genau so viel Platz dazu (plus 6 Pixel Abstand).
   So berührt der Rahmen weder die Linie unter dem Menü noch die Überschrift darunter. */
const platz = computed(() => {
  if (handy.value) return {}
  const ueberOben = Math.max(0, -mass.value.oben) * faktor.value
  const ueberUnten = Math.max(0, mass.value.oben + mass.value.hoehe - 336) * faktor.value
  return { marginTop: `${Math.round(ueberOben + 6)}px`, marginBottom: `${Math.round(ueberUnten + 6)}px` }
})
const fensterPos = computed(() => ({
  left: `${mass.value.fenster.links}%`,
  top: `${mass.value.fenster.oben}%`,
  width: `${mass.value.fenster.breite}%`,
  height: `${mass.value.fenster.hoehe}%`,
}))
</script>

<template>
  <section ref="huelle" class="held" :class="{ 'held--handy': handy, 'held--kompakt': kompakt }" aria-label="Deine Spielerkarte" :style="{ '--faktor': faktor, ...platz, ...bildfarben }">
    <HintergrundBild v-if="hintergrund" :name="s.hintergrund!" class="hintergrund" />
    <template v-if="hintergrund">
      <span v-for="n in 2" :key="n" class="weich" :class="`weich--${n}`" aria-hidden="true" />
      <span class="farbschein" aria-hidden="true" />
    </template>
    <div v-if="hintergrund" class="abdunkeln" :class="{ 'abdunkeln--wald': waldHintergrund }" />
    <div v-if="hintergrund && !handy" class="kartenschatten" aria-hidden="true" />

    <div class="links" :class="{ 'links--neuling': neuling }">
      <RangSchild
        :rang="start.rang"
        :class="{ 'schild--klick': rangWaehlbar }"
        :role="rangWaehlbar ? 'button' : undefined"
        :tabindex="rangWaehlbar ? 0 : undefined"
        :aria-label="rangWaehlbar ? 'Meine Ränge ansehen und wählen' : undefined"
        @click.stop="rangWaehlbar && emit('rang')"
        @keydown.enter.stop.prevent="rangWaehlbar && emit('rang')"
        @keydown.space.stop.prevent="rangWaehlbar && emit('rang')"
      />
      <h1 ref="nameFeld" class="name" :class="[`name--${s.namenStil}`, { 'name--lang': lang, 'name--neuling': neuling }]"><NamenSchrift :text="s.spielername" :stil="s.namenStil" /></h1>
      <div class="zahlen">
        <div class="zahl">
          <span class="zahl__bild"><span class="streak"><FlammenBild :stufe="flammenStufe(s.serie)" ruhig /></span></span>
          <span class="zahl__text">
            <b>{{ s.serie }}</b>
            <span>{{ s.serie === 1 ? 'Woche' : 'Wochen' }}</span>
          </span>
        </div>
        <div class="zahl">
          <span class="zahl__bild"><img v-if="symbolBilder.stern" :src="symbolBilder.stern" alt="" class="stern" /></span>
          <span class="zahl__text">
            <b>{{ tausender(s.sterne) }}</b>
            <span>Sterne</span>
          </span>
        </div>
      </div>
    </div>

    <div
      class="karte"
      :class="{ 'karte--handy': handy, 'karte--bild': !!hintergrund, 'karte--weich': true, 'karte--ohne': !rahmen, 'karte--klick': wechselbar, [`rahmen-${rahmen}`]: !!rahmen, 'rahmen-linie': rahmen === 'glow' || rahmen === 'gold' || rahmen === 'prisma' || rahmen === 'bild' || rahmen === 'smaragd' || rahmen === 'diamant' }"
      :style="[handy ? kartePosHandy : kartePos, bildfarben, { '--kx': `${neigung.x}deg`, '--ky': `${neigung.y}deg` }]"
      @pointermove="bewegen"
      @pointerleave="gerade"
      :role="wechselbar ? 'button' : undefined"
      :tabindex="wechselbar ? 0 : undefined"
      :aria-label="wechselbar ? 'Figur wechseln' : undefined"
      @click="wechselbar && emit('wechseln')"
      @keydown.enter.prevent="wechselbar && emit('wechseln')"
      @keydown.space.prevent="wechselbar && emit('wechseln')"
    >
      <div class="fenster" :style="fensterPos">
        <img v-if="figur" :src="figur" alt="" class="figur" />
        <FigurPlatzhalter v-else />
      </div>
      <RahmenLicht v-if="rahmen" />
    </div>
  </section>
</template>

<style scoped>
.held {
  position: relative;
  flex: 1 1 var(--hoehe-held);
  min-height: var(--hoehe-held-min);
  border-radius: var(--radius-held);
  overflow: visible;
  background: var(--held-flaeche);
  box-shadow: var(--held-schatten);
  flex-shrink: 0;
}
.hintergrund {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: var(--radius-held);
  object-fit: cover;
  object-position: right center;
  display: block;
}
/* Nur direkt um die Karte ein Hauch Weichzeichnung, damit sie heraussticht */
.weich {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-held);
  pointer-events: none;
}
.weich--1 {
  backdrop-filter: blur(var(--held-weich-1));
  mask-image: radial-gradient(ellipse 26% 115% at 73.9% 50%, #000 0%, rgba(0, 0, 0, 0.5) 55%, transparent 100%);
}
.weich--2 {
  backdrop-filter: blur(var(--held-weich-2));
  mask-image: radial-gradient(ellipse 17% 100% at 73.9% 50%, #000 0%, rgba(0, 0, 0, 0.5) 60%, transparent 100%);
}
/* Das Licht der Figur fällt weich in den Hintergrund (Farbe aus dem Bild der Figur) */
.farbschein {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-held);
  pointer-events: none;
  background: radial-gradient(ellipse 30% 75% at 73.9% 50%, color-mix(in srgb, var(--bf1) 22%, transparent) 0%, color-mix(in srgb, var(--bf2) 12%, transparent) 55%, transparent 100%);
  mix-blend-mode: screen;
}
.abdunkeln {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-held);
  background: var(--held-abdunkeln);
  box-shadow: var(--held-vignette), var(--held-kante);
}
.abdunkeln--wald { background: var(--held-abdunkeln-wald); }
.links {
  position: absolute;
  left: calc(56px * var(--faktor));
  top: 18px;
  bottom: 18px;
  gap: 10px;
  width: 720px;
  transform: scale(calc(1.1 * var(--faktor)));
  transform-origin: left center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: var(--farbe-text-hell);
  /* Die Textfläche ragt wegen der Skalierung über die Karte hinaus: sie darf keine Klicks darunter abfangen */
  pointer-events: none;
}
.links--neuling { top: 28px; bottom: 28px; gap: 16px; }
.name {
  margin: 0;
  font-size: var(--text-held-name);
  line-height: 1;
  letter-spacing: 0;
  font-weight: 700;
}
.name--lang { font-size: var(--text-held-name-lang); }
.name--schlicht { color: var(--farbe-text-hell); text-shadow: var(--name-schlicht-schatten); }
.name--neuling { font-size: 116px; }
.name--neuling.name--lang { font-size: var(--text-held-name-lang); }
.zahlen { display: flex; gap: 34px; align-items: center; }
.zahl { display: flex; align-items: center; gap: 10px; }
.zahl__bild { display: flex; align-items: center; justify-content: center; height: 68px; }
.streak { width: 45px; display: block; filter: var(--stat-schatten); }
.stern { height: 56px; width: auto; display: block; filter: var(--stat-schatten); }
.zahl__text { display: flex; flex-direction: column; line-height: 1.05; }
.zahl__text b { font-size: var(--text-held-zahl); letter-spacing: 0; font-weight: 700; }
.zahl__text span { font-size: var(--text-held-klein); font-weight: 600; opacity: 0.85; margin-top: 3px; }
.karte { position: absolute; transform: translateY(-50%); }
.fenster { position: absolute; overflow: hidden; border-radius: 3% / 2.18%; }
.figur { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; display: block; }
/* Basis-Rahmen: schlichte Fläche rund um das Bild */
/* Dunklerer Bereich hinter der Karte, damit man ihren Schatten sieht */
.kartenschatten {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(73.9% - 360px * var(--faktor));
  width: calc(720px * var(--faktor));
  pointer-events: none;
  background: var(--held-kartenschatten);
}
/* Das Bild liegt wie unter Glas: feine dunkle Kante innen und ein heller Schimmer von oben links */
.fenster { box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.5), inset 0 0 18px rgba(0, 0, 0, 0.28); }
.fenster::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    linear-gradient(120deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.07) 24%, rgba(255, 255, 255, 0) 40%),
    linear-gradient(0deg, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0) 22%);
}

/* Weiche, runde Ecken, Schatten nach hinten und ein sanfter 3D-Rand wie bei einer Comic-Karte (mit und ohne Rahmen) */
.karte--weich { --rs: calc(var(--faktor, 1) * 1.2); border-radius: 6% / 4.36%; }
.karte--handy.karte--weich { --rs: 0.7; }
.karte--klick { cursor: pointer; }
.karte--klick:focus-visible { outline: 3px solid var(--farbe-akzent); outline-offset: 6px; }
.karte--ohne { filter: var(--karte-ohne-schatten); }
.karte--weich .fenster { border-radius: 6% / 4.36%; box-shadow: var(--karte-ohne-kante); }
.karte--weich .fenster::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(110deg, rgba(255, 255, 255, 0) 35%, rgba(255, 255, 255, 0.2) 50%, rgba(255, 255, 255, 0) 65%);
  transform: translateX(-120%);
  transition: none; /* beim Wegfahren springt der Schimmer unsichtbar zurück, er läuft nicht rückwärts */
}
@media (hover: hover) {
  /* Die Karte hebt sich leicht und neigt sich in Richtung Maus (--kx, --ky kommen aus dem Skript) */
  .karte--weich:not(.karte--handy) { transition: transform 500ms ease, filter var(--karte-hover-zeit) ease; }
  .karte--weich:not(.karte--handy):hover {
    transform: translateY(calc(-50% - 5px)) perspective(900px) rotateX(var(--kx, 0deg)) rotateY(var(--ky, 0deg)) scale(1.015);
    transition: transform 120ms ease-out, filter var(--karte-hover-zeit) ease;
  }
  .karte--ohne:not(.karte--handy):hover { filter: var(--karte-ohne-schatten-hover); }
  .karte--weich:hover .fenster::before { transform: translateX(120%); transition: transform 700ms ease; }
}

.held--kompakt:not(.held--handy) { flex: none; height: var(--hoehe-held-kompakt); min-height: 0; }
.held--kompakt:not(.held--handy) .links { top: 50%; bottom: auto; gap: 14px; transform: translateY(-50%) scale(calc(1.1 * var(--faktor))); }

/* ---------- Handy: Rang oben über die ganze Breite, darunter Name und Zahlen links, Karte rechts ---------- */
.held--handy {
  flex: none;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    'rang rang'
    'name karte'
    'zahlen karte';
  align-items: center;
  column-gap: 10px;
  row-gap: 14px;
  padding: 18px 14px 20px 16px;
  overflow: hidden;
}
.held--handy .links { display: contents; }
/* Ohne eigene Ebene lägen Zahlen und Rang hinter dem Hintergrundbild */
.held--handy .links :deep(.schild),
.held--handy .name,
.held--handy .zahlen { position: relative; z-index: 1; }
.held--handy .links :deep(.schild) { grid-area: rang; justify-self: start; margin: 0; }
.held--handy .name { grid-area: name; align-self: end; font-size: 40px; line-height: 1.05; overflow-wrap: anywhere; }
.held--handy .name--lang { font-size: 30px; }
.held--handy .name--neuling { font-size: 44px; }
.held--handy .name--neuling.name--lang { font-size: 30px; }
.held--handy .zahlen { grid-area: zahlen; align-self: start; gap: 16px; flex-wrap: wrap; }
.held--handy .zahl__bild { height: 44px; width: 44px; display: flex; align-items: center; justify-content: center; }
.held--handy .streak { width: 31px; }
.held--handy .stern { height: 38px; }
.held--handy .zahl__text b { font-size: 24px; white-space: nowrap; }
.held--handy .zahl__text span { font-size: 14px; }
.held--handy .karte { grid-area: karte; position: relative; transform: none; margin-right: 2px; align-self: center; }
.held--handy.held--kompakt { padding: 12px 14px 14px; row-gap: 8px; }
.held--handy.held--kompakt .zahlen { flex-wrap: nowrap; gap: 10px; }
.held--handy.held--kompakt .zahl { gap: 5px; }
.held--handy.held--kompakt .zahl__bild { width: auto; }
.links :deep(.schild--klick) { pointer-events: auto; cursor: pointer; transition: filter 160ms ease, transform 160ms ease; }
.links :deep(.schild--klick:hover) { filter: brightness(1.12); transform: translateY(-2px); }
.links :deep(.schild--klick:focus-visible) { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
</style>
