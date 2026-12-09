<script setup lang="ts">
import { computed } from 'vue'
import type { RanglistenEintrag } from '../../api'
import { figurKarten, hintergrundBilder, rangBilder, symbolBilder } from '../../assets/design'
import RahmenLicht from './RahmenLicht.vue'

/* Eine Zeile der Rangliste: Platz, kleine Karte, Name, Rang, Sterne. */
const props = defineProps<{ eintrag: RanglistenEintrag }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild']
const rahmen = computed(() => (props.eintrag.rahmen && RAHMEN.includes(props.eintrag.rahmen) ? props.eintrag.rahmen : null))
const bild = computed(() => (props.eintrag.hintergrund ? hintergrundBilder[props.eintrag.hintergrund] : undefined))
const rangBild = computed(() => (props.eintrag.rang ? rangBilder[props.eintrag.rang.rang.toLowerCase()] : undefined))
const leer = computed(() => props.eintrag.sterne === 0)
const initiale = computed(() => props.eintrag.spielername.trim().charAt(0).toUpperCase())
/* Jedes Kind bekommt aus seinem Namen immer dieselbe ruhige Farbe */
const initialFarbe = computed(() => {
  let h = 0
  for (const c of props.eintrag.spielername) h = (h * 31 + c.charCodeAt(0)) % 360
  return `linear-gradient(160deg, hsl(${h} 45% 38%), hsl(${(h + 40) % 360} 50% 22%))`
})
const platzArt = computed(() => (props.eintrag.platz <= 3 && !leer.value ? `platz--${props.eintrag.platz}` : ''))
const kurzName = (n: string) => (n === 'Mathe' ? 'Mathematik' : n)
</script>

<template>
  <li class="zeile" :class="{ 'zeile--top': eintrag.platz <= 3 && !leer, 'zeile--ich': eintrag.ich, 'zeile--leer': leer }">
    <img v-if="bild" :src="bild" alt="" class="zeile__bild" />
    <span v-else class="zeile__schlicht" />
    <span class="zeile__abdunkeln" />

    <span class="platz" :class="platzArt">{{ eintrag.platz }}</span>

    <span class="spieler">
      <span class="karte" :class="[rahmen ? `rahmen-${rahmen}` : '', { 'rahmen-linie': rahmen && rahmen !== 'glas' }]">
        <span class="karte__fenster">
          <span v-if="!eintrag.figur" class="karte__initial" :style="{ background: initialFarbe }">{{ initiale }}</span>
          <img v-else :src="figurKarten[eintrag.figur]" alt="" class="karte__figur" />
        </span>
        <RahmenLicht v-if="rahmen" />
      </span>
      <span class="name" :class="`name--${eintrag.namenStil}`">{{ eintrag.spielername }}</span>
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
      <template v-else>
        <img :src="rangBilder['bronze']" alt="" class="rang__bild rang__geist" />
        <span class="rang__text"><span class="rang__leer">Noch kein Rang</span></span>
      </template>
    </span>

    <span class="sterne">
      <img :src="symbolBilder['stern']" alt="" class="sterne__bild" />
      <span class="sterne__zahl">{{ eintrag.sterne }}</span>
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
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
  box-shadow: inset 0 0 0 1px var(--rl-rand), var(--rl-schatten);
  list-style: none;
  overflow: visible;
}
.zeile--ich { z-index: 1; box-shadow: inset 0 0 0 3px var(--rl-ich-rand), 0 0 0 3px var(--rl-ich-glow), 0 0 34px var(--rl-ich-glow), var(--rl-schatten); }
.zeile.zeile--ich .zeile__abdunkeln { background: linear-gradient(90deg, var(--rl-ich-tint) 0%, var(--rl-zeile) 70%); }
.zeile--ich .platz { background: var(--rl-ich-marke); color: var(--rl-ich-marke-text); }
.zeile__schlicht { position: absolute; inset: 0; border-radius: inherit; background: var(--rl-schlicht); }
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
  border-radius: 50%;
  font-size: calc(var(--rl-hoehe, 74px) * 0.27);
  font-weight: 800;
  color: var(--farbe-text-leise);
}
.platz--1, .platz--2, .platz--3 { color: var(--rl-platz-text); box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.55), inset 0 -2px 0 rgba(0, 0, 0, 0.25), 0 4px 10px rgba(0, 0, 0, 0.5); }
.platz--1 { background: linear-gradient(180deg, var(--rl-gold-1), var(--rl-gold-2)); }
.platz--2 { background: linear-gradient(180deg, var(--rl-silber-1), var(--rl-silber-2)); }
.platz--3 { background: linear-gradient(180deg, var(--rl-bronze-1), var(--rl-bronze-2)); }

.spieler { display: flex; align-items: center; gap: 18px; min-width: 0; }
.karte {
  position: relative;
  flex: 0 0 auto;
  height: calc(var(--rl-hoehe, 74px) * 0.94);
  aspect-ratio: 1440 / 1980;
  border-radius: 6% / 4.36%;
  background: var(--rl-karte-flaeche);
  --rs: calc(var(--rl-hoehe, 74px) / 280);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.55);
}
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__figur { width: 100%; height: 100%; object-fit: cover; display: block; }
.karte__initial { display: grid; place-items: center; width: 100%; height: 100%; font-size: calc(var(--rl-hoehe, 74px) * 0.42); font-weight: 800; color: rgba(255, 255, 255, 0.92); }
.rang__geist { filter: grayscale(1) brightness(0.8); opacity: 0.3; }
.zeile--leer .sterne { opacity: 0.55; }
.zeile--leer .sterne__bild { filter: grayscale(1) brightness(0.9); }
.name { font-size: calc(var(--rl-hoehe, 74px) * 0.42); font-weight: 800; letter-spacing: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--farbe-text); text-shadow: 0 2px 6px rgba(0, 0, 0, 0.55); }
.name--gold { color: var(--rl-name-gold); }
.name--minze { color: var(--rl-name-lila); }
.du { flex: 0 0 auto; padding: 4px 14px; border-radius: var(--radius-rund); font-size: 15px; letter-spacing: 0.04em; box-shadow: 0 0 14px var(--rl-ich-glow); font-weight: 800; background: var(--rl-ich-marke); color: var(--rl-ich-marke-text); }

.rang { display: flex; align-items: center; gap: 12px; }
.rang__bild { width: calc(var(--rl-hoehe, 74px) * 0.62); height: calc(var(--rl-hoehe, 74px) * 0.62); object-fit: contain; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5)); }
.rang__text { display: flex; flex-direction: column; line-height: 1.15; }
.rang__name { font-size: calc(var(--rl-hoehe, 74px) * 0.31); font-weight: 800; }
.rang__fach { font-size: calc(var(--rl-hoehe, 74px) * 0.22); font-weight: 600; color: var(--farbe-text-leise); }
.rang__leer { font-size: 15px; color: var(--farbe-text-leise); }
.sterne { display: flex; align-items: center; justify-content: flex-end; gap: 10px; padding-right: 26px; }
.sterne__bild { width: calc(var(--rl-hoehe, 74px) * 0.5); height: calc(var(--rl-hoehe, 74px) * 0.5); object-fit: contain; filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.5)); }
.sterne__zahl { font-size: calc(var(--rl-hoehe, 74px) * 0.46); font-weight: 800; }

@media (max-width: 820px) {
  .rang { display: none; }
  .spieler { gap: 12px; }
  .sterne { padding-right: 12px; gap: 6px; }
  .sterne__bild { width: 22px; height: 22px; }
  .sterne__zahl { font-size: 22px; }
}
</style>
