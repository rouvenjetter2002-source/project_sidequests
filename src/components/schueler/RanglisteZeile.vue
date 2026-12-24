<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
import { computed } from 'vue'
import type { RanglistenEintrag } from '../../api'
import { figurKarten, hintergrundBilder, rangBilder, symbolBilder } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import { flammenStufe, wochenText } from '../../api'
import FlammenBild from './FlammenBild.vue'
import NamenSchrift from './NamenSchrift.vue'
import RahmenLicht from './RahmenLicht.vue'
import AppMuenze from '../ui/AppMuenze.vue'

/* Eine Zeile der Rangliste: Platz, kleine Karte, Name, Rang, Flamme, Coins, Sterne. */
const props = defineProps<{ eintrag: RanglistenEintrag }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild', 'smaragd', 'diamant']
const rahmen = computed(() => (props.eintrag.rahmen && RAHMEN.includes(props.eintrag.rahmen) ? props.eintrag.rahmen : null))
const bild = computed(() => (props.eintrag.hintergrund ? hintergrundBilder[props.eintrag.hintergrund] : undefined))
const rangBild = computed(() => (props.eintrag.rang ? rangBilder[props.eintrag.rang.rang.toLowerCase()] : undefined))
const leer = computed(() => props.eintrag.sterne === 0)
const platzArt = computed(() => (props.eintrag.platz <= 3 && !leer.value ? `platz--${props.eintrag.platz}` : ''))
const kurzName = (n: string) => (n === 'Mathe' ? 'Mathematik' : n)
</script>

<template>
  <li class="zeile" :class="{ 'zeile--top': eintrag.platz <= 3 && !leer, 'zeile--ich': eintrag.ich, 'zeile--leer': leer, [`zeile--p${eintrag.platz}`]: eintrag.platz <= 3 && !leer }">
    <img v-if="bild" :src="bild" alt="" class="zeile__bild" />
    <span v-else class="zeile__schlicht" />
    <span class="zeile__abdunkeln" />

    <span class="platz" :class="platzArt">{{ eintrag.platz }}</span>

    <span class="spieler">
      <span class="karte" :class="[rahmen ? `rahmen-${rahmen}` : '', { 'rahmen-linie': rahmen && rahmen !== 'glas' }]">
        <span class="karte__fenster">
          <FigurPlatzhalter v-if="!eintrag.figur" />
          <img v-else :src="figurKarten[eintrag.figur]" alt="" class="karte__figur" />
        </span>
        <RahmenLicht v-if="rahmen" />
      </span>
      <span class="namen">
        <span class="name" :class="{ 'name--stil': eintrag.namenStil !== 'schlicht' }"><NamenSchrift :text="eintrag.spielername" :stil="eintrag.namenStil" ruhig /></span>
        <span class="neben" aria-hidden="true">
          <span v-if="eintrag.rang" class="neben__wert neben__rang"><img v-if="rangBild" :src="rangBild" alt="" />{{ eintrag.rang.rang }}</span>
          <span class="neben__wert"><span class="neben__flamme"><FlammenBild :stufe="flammenStufe(eintrag.serie)" ruhig /></span>{{ eintrag.serie }}</span>
          <span class="neben__wert"><AppMuenze :size="14" />{{ tausender(eintrag.coins) }}</span>
        </span>
      </span>
      <span v-if="eintrag.ich" class="du">Du</span>
    </span>

    <span class="rang">
      <template v-if="eintrag.rang">
        <img v-if="rangBild" :src="rangBild" alt="" class="rang__bild" />
        <span class="rang__text">
          <span class="rang__name">{{ eintrag.rang.rang }}</span>
          <span class="rang__fach">{{ kurzName(eintrag.rang.fachName) }}</span>
        </span>
      </template>

    </span>

    <span class="wert wert--flamme" :class="{ 'wert--aus': eintrag.serie === 0 }" :aria-label="`Flamme: ${wochenText(eintrag.serie)}`">
      <span class="wert__flamme"><FlammenBild :stufe="flammenStufe(eintrag.serie)" ruhig /></span>
      <span class="wert__zahl">{{ eintrag.serie }}</span>
    </span>

    <span class="wert wert--coins" :aria-label="`${eintrag.coins} Coins`">
      <AppMuenze :size="26" />
      <span class="wert__zahl">{{ tausender(eintrag.coins) }}</span>
    </span>

    <span class="sterne">
      <img :src="symbolBilder['stern']" alt="" class="sterne__bild" />
      <span class="sterne__zahl">{{ tausender(eintrag.sterne) }}</span>
    </span>
  </li>
</template>

<style scoped>
.zeile {
  position: relative;
  display: grid;
  grid-template-columns: var(--rl-spalten);
  align-items: center;
  height: var(--rl-hoehe, 74px);
  flex-shrink: 0;
  border-radius: var(--stein-radius);
  margin-bottom: 4px;
  background: var(--farbe-flaeche);
  box-shadow: 0 6px 0 var(--rl-kante, var(--stein-ruhig-kante));
  list-style: none;
  overflow: visible;
}
/* Die besten drei sind höher und haben eine Kante in Gold, Silber oder Bronze */
.zeile--top { --rl-hoehe: var(--rl-hoehe-oben); }
.zeile--p1 { --rl-kante: var(--rl-gold-2); }
.zeile--p2 { --rl-kante: var(--rl-silber-2); }
.zeile--p3 { --rl-kante: var(--rl-bronze-2); }
.zeile--ich { z-index: 1; box-shadow: 0 0 0 3px var(--rl-ich-rand), 0 8px 0 1px var(--aufg-knopf-kante); }
.zeile.zeile--ich .zeile__abdunkeln { background: linear-gradient(90deg, var(--rl-ich-tint) 0%, var(--rl-zeile) 70%); }
.zeile--ich .platz { background: var(--rl-ich-marke); color: var(--rl-ich-marke-text); }
.zeile__schlicht { position: absolute; inset: 0; border-radius: inherit; background: var(--rl-schlicht); }
.zeile__schlicht + .zeile__abdunkeln { display: none; }
.zeile--ich .zeile__schlicht { background: linear-gradient(var(--stein-winkel), var(--rl-ich-hell) 0 57%, var(--rl-ich-grund) 57.2%); }
.zeile__bild, .zeile__abdunkeln { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.zeile__bild { object-fit: cover; object-position: 50% 50%; }
.zeile__abdunkeln { background: var(--rl-zeile); }
.zeile--top .zeile__abdunkeln { background: var(--rl-zeile-oben); }
.zeile > :not(.zeile__bild):not(.zeile__schlicht):not(.zeile__abdunkeln) { position: relative; }

.platz {
  justify-self: center;
  display: grid;
  place-items: center;
  width: calc(var(--rl-hoehe, 74px) * 0.5);
  height: calc(var(--rl-hoehe, 74px) * 0.5);
  border-radius: var(--stein-radius);
  font-size: calc(var(--rl-hoehe, 74px) * 0.27);
  font-weight: 800;
  color: var(--farbe-text-leise);
}
.platz--1, .platz--2, .platz--3 { color: var(--rl-platz-text); box-shadow: 0 4px 0 rgba(0, 0, 0, 0.35); }
.platz--1 { background: linear-gradient(var(--stein-winkel), var(--rl-gold-1) 0 50%, var(--rl-gold-2) 50.2%); }
.platz--2 { background: linear-gradient(var(--stein-winkel), var(--rl-silber-1) 0 50%, var(--rl-silber-2) 50.2%); }
.platz--3 { background: linear-gradient(var(--stein-winkel), var(--rl-bronze-1) 0 50%, var(--rl-bronze-2) 50.2%); }

.spieler { display: flex; align-items: center; gap: 18px; min-width: 0; }
.karte {
  position: relative;
  flex: 0 0 auto;
  height: calc(var(--rl-hoehe, 74px) * 0.84);
  aspect-ratio: 1440 / 1980;
  border-radius: 6% / 4.36%;
  background: var(--rl-karte-flaeche);
  --rs: calc(var(--rl-hoehe, 74px) / 280);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.55);
}
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__figur { width: 100%; height: 100%; object-fit: cover; display: block; }
.namen { display: flex; flex-direction: column; min-width: 0; }
.neben { display: none; }
.wert { display: flex; align-items: center; justify-content: center; gap: 8px; }
.wert__flamme { width: calc(var(--rl-hoehe, 74px) * 0.38); display: block; filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.5)); }
.wert__zahl { font-size: calc(var(--rl-hoehe, 74px) * 0.3); font-weight: 800; }
.wert--coins { padding-right: 24px; }
.wert--aus { opacity: 0.5; }
.wert--aus .wert__flamme { filter: grayscale(1); }
.zeile--leer .sterne { opacity: 0.55; }
.zeile--leer .sterne__bild { filter: grayscale(1) brightness(0.9); }
.name { font-size: calc(var(--rl-hoehe, 74px) * 0.42); font-weight: 800; letter-spacing: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--farbe-text); text-shadow: 0 2px 6px rgba(0, 0, 0, 0.55); }
/* Rand und Schein der Buchstaben brauchen etwas Platz */
.name--stil { padding: 0.12em 0.16em 0.16em; margin: -0.12em -0.16em -0.16em; }
.du { flex: 0 0 auto; padding: 4px 14px; border-radius: 6px; font-size: 15px; font-weight: 800; background: var(--rl-ich-marke); color: var(--rl-ich-marke-text); }

.rang { display: flex; align-items: center; gap: 12px; }
.rang__bild { width: calc(var(--rl-hoehe, 74px) * 0.62); height: calc(var(--rl-hoehe, 74px) * 0.62); object-fit: contain; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5)); }
.rang__text { display: flex; flex-direction: column; line-height: 1.15; }
.rang__name { font-size: 25px; font-weight: 800; }
.rang__fach { font-size: 17px; font-weight: 600; color: var(--farbe-text-leise); }
.rang__leer { font-size: 15px; color: var(--farbe-text-leise); }
.sterne { display: flex; align-items: center; justify-content: flex-end; gap: 10px; padding-right: 26px; }
.sterne__bild { width: calc(var(--rl-hoehe, 74px) * 0.5); height: calc(var(--rl-hoehe, 74px) * 0.5); object-fit: contain; filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.5)); }
.sterne__zahl { font-size: calc(var(--rl-hoehe, 74px) * 0.46); font-weight: 800; }

@media (max-width: 820px) {
  .rang, .wert { display: none; }
  .neben { display: flex; gap: 10px; margin-top: 4px; font-size: 13px; font-weight: 700; color: var(--farbe-text-leise); }
  .neben__wert { display: inline-flex; align-items: center; gap: 4px; }
  .neben__flamme { width: 12px; display: block; }
  .neben__rang { color: var(--farbe-text); }
  .neben__rang img { width: 20px; height: 20px; object-fit: contain; }
  .spieler { gap: 8px; }
  .name { font-size: calc(var(--rl-hoehe, 74px) * 0.26); }
  .du { padding: 2px 8px; font-size: 12px; }
  .sterne { padding-right: 12px; gap: 6px; }
  .sterne__bild { width: 22px; height: 22px; }
  .sterne__zahl { font-size: 22px; }
}
</style>
