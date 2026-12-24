<script setup lang="ts">
/* Höhen über und unter der Null. Mit «szene» ein Bild (Meer, Baum, Haus) im richtigen Massstab, sonst nur eine Linie mit Zeilen.
   «waehlbar»: Das Kind tippt eine Zeile an. «lauf» von 0 bis 1: Ein Punkt läuft von der Null zur Zeile «ziel», sein Schild zählt mit. */
import { computed } from 'vue'
import { mz, type NSzene } from '../../api/negativSpiel'

const props = defineProps<{ szene?: NSzene; zeilen?: string[]; masse?: boolean; waehlbar?: boolean; gewaehlt?: number; marke?: string; null?: number; ziel?: number; wert?: number; lauf?: number; still?: boolean }>()
const emit = defineEmits<{ waehle: [i: number] }>()
const H = 260
const k = computed(() => (props.szene ? 210 / (props.szene.oben + props.szene.unten) : 1))
const y0 = computed(() => (props.szene ? 24 + props.szene.oben * k.value : 130))
const ys = computed(() => (props.szene ? [24, y0.value, 24 + 210] : [40, 130, 220]))
const oben = computed(() => ys.value[0]), unten = computed(() => ys.value[2])
const punkt = computed(() => {
  if (props.ziel === undefined || props.null === undefined || props.wert === undefined) return null
  const t = props.lauf ?? 0, a = ys.value[props.null], b = ys.value[props.ziel]
  return { y: a + (b - a) * t, a, t: mz(Math.round(props.wert * t) || 0), zeigt: t > 0 }
})
</script>

<template>
  <div class="nk">
    <svg class="nk-bild" :class="{ 'nk-bild--schmal': !szene }" :viewBox="szene ? `0 0 230 ${H}` : `0 0 90 ${H}`" role="img" :aria-label="szene ? 'Bild zur Aufgabe mit einer Null' : 'Senkrechte Linie mit der Null'">
      <template v-if="szene">
        <rect width="230" :height="y0" class="nk-luft" /><rect :y="y0" width="230" :height="H - y0" :class="szene.art === 'meer' ? 'nk-wasser' : 'nk-erde'" />
        <template v-if="szene.art === 'meer'">
          <path :d="`M44 ${oben - 8}q14 -10 26 8q12 -18 26 -8q-16 2 -26 14q-10 -12 -26 -14z`" class="nk-hell" />
          <g :transform="`translate(70 ${unten})`"><ellipse rx="20" ry="10" class="nk-orange" /><path d="M16 0l16 -10v20z" class="nk-orange" /><circle cx="-10" cy="-3" r="2.5" class="nk-dunkel" /></g>
        </template>
        <template v-else-if="szene.art === 'baum'">
          <path :d="`M70 ${y0}C70 ${(y0 + unten) / 2} 48 ${y0 + 10} 40 ${unten - 8}M70 ${y0}V${unten}M70 ${y0}C70 ${(y0 + unten) / 2} 92 ${y0 + 10} 100 ${unten - 8}`" class="nk-wurzel" />
          <rect x="62" :y="(oben + y0) / 2" width="16" :height="(y0 - oben) / 2" class="nk-stamm" /><path :d="`M70 ${oben}L108 ${oben + (y0 - oben) * 0.7}H32Z`" class="nk-gruen" />
        </template>
        <template v-else>
          <path :d="`M70 ${oben}L118 ${oben + (y0 - oben) * 0.35}H22Z`" class="nk-orange" /><rect x="32" :y="oben + (y0 - oben) * 0.35" width="76" :height="(y0 - oben) * 0.65" class="nk-hell" />
          <rect x="60" :y="y0 - Math.min(34, (y0 - oben) * 0.4)" width="20" :height="Math.min(34, (y0 - oben) * 0.4)" class="nk-stamm" /><rect x="32" :y="y0" width="76" :height="unten - y0" class="nk-keller" />
        </template>
        <path :d="`M0 ${y0}H230`" class="nk-null" />
        <template v-if="masse">
          <path :d="`M150 ${oben}V${y0 - 3}M142 ${oben}H158M150 ${y0 + 3}V${unten}M142 ${unten}H158`" class="nk-mass" />
          <text x="166" :y="(oben + y0) / 2 + 6" class="nk-text">{{ szene.oben }} m</text><text x="166" :y="(unten + y0) / 2 + 6" class="nk-text">{{ szene.unten }} m</text>
          <text x="222" :y="y0 - 6" class="nk-text nk-text--null">0</text>
        </template>
      </template>
      <template v-else><path d="M60 16V244" class="nk-achse" /><path v-for="q in ys" :key="q" :d="`M50 ${q}H70`" class="nk-achse" /></template>
      <template v-if="props.null !== undefined"><path :d="szene ? `M0 ${ys[props.null]}H230` : `M36 ${ys[props.null]}H86`" class="nk-null nk-null--hell" /><text :x="szene ? 222 : 26" :y="ys[props.null] - (szene ? 7 : -6)" class="nk-text nk-text--null">0</text></template>
      <g v-if="punkt?.zeigt"><path :d="`M${szene ? 150 : 60} ${punkt.a}V${punkt.y}`" class="nk-spur" /><circle :cx="szene ? 150 : 60" :cy="punkt.y" r="8" class="nk-punkt" /><text v-if="!still" :x="szene ? 166 : 46" :y="punkt.y + 7" class="nk-text" :class="{ 'nk-text--links': !szene }">{{ punkt.t }}</text></g>
    </svg>
    <div v-if="zeilen" class="nk-zeilen">
      <template v-for="(t, i) in zeilen" :key="t">
        <button v-if="waehlbar" type="button" class="nk-zeile nk-knopf" :class="gewaehlt === i ? ['nk-knopf--an', marke] : ''" :style="{ top: `${(ys[i] / H) * 100}%` }" :aria-pressed="gewaehlt === i" @click="emit('waehle', i)">{{ t }}</button>
        <span v-else class="nk-zeile" :class="{ 'nk-zeile--null': props.null === i, 'nk-knopf--an': gewaehlt === i, [marke ?? '']: gewaehlt === i }" :style="{ top: `${(ys[i] / H) * 100}%` }">{{ t }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.nk { display: flex; justify-content: center; align-items: stretch; gap: var(--abstand-2); width: 100%; }
.nk-bild { display: block; flex: none; width: 230px; height: 260px; border-radius: var(--radius-klein); }
.nk-bild--schmal { width: 90px; }
.nk-luft { fill: var(--aufg-bild-blau); opacity: 0.28; }
.nk-wasser { fill: var(--aufg-antwort-a-2); opacity: 0.75; }
.nk-erde { fill: var(--aufg-antwort-b-kante); opacity: 0.7; }
.nk-hell { fill: var(--aufg-frage-text); }
.nk-orange { fill: var(--aufg-bild-orange); }
.nk-dunkel { fill: var(--aufg-karte); }
.nk-gruen { fill: var(--aufg-weg-gruen); }
.nk-stamm { fill: var(--aufg-antwort-b-kante); }
.nk-keller { fill: var(--aufg-antwort-f-1); }
.nk-wurzel { fill: none; stroke: var(--aufg-antwort-b-1); stroke-width: 5; stroke-linecap: round; }
.nk-achse { fill: none; stroke: var(--aufg-text-klein); stroke-width: 3; }
.nk-mass { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.nk-null { stroke: var(--aufg-gold-1); stroke-width: 3; }
.nk-null--hell { stroke-width: 6; }
.nk-spur { stroke: var(--aufg-bild-rosa); stroke-width: 6; }
.nk-punkt { fill: var(--aufg-bild-rosa); stroke: var(--aufg-frage-text); stroke-width: 2; }
.nk-text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; paint-order: stroke; stroke-linejoin: round; font-size: 20px; font-weight: 700; }
.nk-text--null { fill: var(--aufg-gold-1); text-anchor: end; }
.nk-text--links { text-anchor: end; }
.nk-zeilen { position: relative; flex: 0 1 260px; min-width: 104px; }
.nk-zeile { position: absolute; left: 0; box-sizing: border-box; max-width: 100%; transform: translateY(-50%); font-size: var(--text-normal); line-height: 1.2; font-weight: var(--gewicht-halbfett); color: var(--aufg-frage-text); }
.nk-zeile--null { color: var(--aufg-gold-1); }
.nk-knopf { min-height: 44px; padding: var(--abstand-1) var(--abstand-2); font-family: inherit; text-align: left; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.nk-knopf--an { border: var(--linie-mittel) solid var(--aufg-gold-1); border-radius: var(--radius-klein); padding: var(--abstand-1) var(--abstand-2); }
.nk-zeile.ns-richtig { border-color: var(--aufg-richtig); }
.nk-zeile.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.nk-zeile.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
