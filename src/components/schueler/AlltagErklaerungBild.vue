<script setup lang="ts">
/* Die vier Bilder der Erklärungen zu «Terme im Alltag»: Zettel, Preisturm, Maschine, zwei Balken.
   Was gesucht ist, steht als «?» da. Ist die Karte gelöst («fertig»), steht dort die Zahl. Der Platz bleibt gleich, nichts springt. */
import { computed, ref, watch } from 'vue'
import type { ErkAngebot, ErkBild } from '../../api/erklaerungKarte'
import { alltagTerm } from '../../api'
import WareBild from './WareBild.vue'

type Bild = Extract<ErkBild, { art: 'zettel' | 'turm' | 'maschine' | 'balken' }>
const props = defineProps<{ bild: Bild; fertig: boolean }>()
const b = computed(() => props.bild)
const zeig = (gesucht: boolean, wert: number | string) => (gesucht && !props.fertig ? '?' : String(wert))

/* ---------- Turm: Die Höhen stimmen zueinander, der ganze Turm hat immer Platz ---------- */
const TURM_HOEHE = 220
const turm = computed(() => {
  const t = b.value
  if (t.art !== 'turm') return null
  /* Bei «wird weniger» ist der Start die ganze Säule, davon gehen oben Blöcke weg */
  const ganz = t.minus ? t.fuss : t.fuss + Math.max(t.anzahl, t.platz ?? 1) * t.block
  const px = Math.min(TURM_HOEHE / ganz, 14)
  const gemeint = (i: number) => t.gesucht === 'mehr' && i > t.anzahl - (t.mehr ?? 0)
  return {
    fuss: (t.minus ? t.fuss - t.anzahl * t.block : t.fuss) * px,
    block: t.block * px,
    bloecke: Array.from({ length: t.anzahl }, (_, k) => t.anzahl - k).map((i) => ({ i, gemeint: gemeint(i) })),
    fussText: t.minus ? (t.anzahl ? zeig(t.gesucht !== undefined, t.fuss - t.anzahl * t.block) : zeig(t.gesucht === 'fuss', t.fuss)) : t.ohneFuss ? '' : zeig(t.gesucht === 'fuss' || !!t.still, t.fuss),
    blockText: zeig(t.gesucht === 'block' || (!!t.still && !t.minus), t.block),
    summe: t.minus ? t.fuss - t.anzahl * t.block : t.fuss + t.anzahl * t.block,
  }
})

/* ---------- Balken ---------- */
const n = ref(1)
watch(b, (x) => { if (x.art === 'balken') n.value = x.n }, { immediate: true })
watch(() => props.fertig, (f) => { const x = b.value; if (f && x.art === 'balken') n.value = x.schieben ?? x.danach ?? x.n })
const kosten = (x: ErkAngebot, k: number) => x.preis * k + x.grund
const laengste = computed(() => {
  const x = b.value
  if (x.art !== 'balken') return 1
  const bis = Math.max(x.n, x.danach ?? 0, x.schieben ? x.schieben + 2 : 0)
  return Math.max(kosten(x.a, bis), kosten(x.b, bis))
})
const grenze = computed(() => (b.value.art === 'balken' && b.value.schieben ? b.value.schieben + 2 : 0))
const balken = computed(() => (b.value.art === 'balken' ? (['a', 'b'] as const).map((k) => ({ k, x: (b.value as Extract<Bild, { art: 'balken' }>)[k] })) : []))
</script>

<template>
  <!-- Zettel -->
  <div v-if="b.art === 'zettel'" class="ab ab--zettel">
    <div class="ab-waren"><span v-for="i in b.stueck" :key="i" class="ab-ware"><WareBild :bild="b.ware" /></span></div>
    <ul class="ab-zettel">
      <li v-for="(z, i) in b.zeilen" :key="i" :class="{ 'ab-zeile--jetzt': z.offen }">
        <span>{{ z.l }}</span>
        <span class="ab-rechnung"><template v-if="z.summe">{{ z.r }} = </template><b>{{ zeig(!!z.offen, z.summe ?? z.r) }}</b></span>
      </li>
    </ul>
  </div>

  <!-- Preisturm -->
  <div v-else-if="b.art === 'turm' && turm" class="ab ab--turm">
    <div class="ab-turm" :style="{ height: `${TURM_HOEHE + 24}px` }">
      <div
        v-for="x in turm.bloecke" :key="x.i" class="ab-block"
        :class="{ 'ab-block--weg': b.minus, 'ab-block--gemeint': x.gemeint, 'ab-block--jetzt': b.gesucht === 'block' && x.i === b.anzahl }" :style="{ height: `${turm.block}px` }"
      >{{ b.minus ? '− ' : '' }}{{ turm.blockText }}</div>
      <div v-if="!b.ohneFuss" class="ab-block ab-block--fuss" :class="{ 'ab-block--jetzt': b.gesucht === 'fuss' }" :style="{ height: `${turm.fuss}px` }">{{ turm.fussText }}</div>
    </div>
    <ul class="ab-legende">
      <li v-if="b.gesucht === 'summe' || !b.gesucht" class="ab-summe">{{ b.minus ? 'übrig' : 'zusammen' }} <b>{{ zeig(b.gesucht === 'summe', turm.summe) }}</b></li>
      <li v-if="b.gesucht === 'mehr'" class="ab-summe">{{ b.mehr }} {{ b.mehr === 1 ? 'Block' : 'Blöcke' }} <b>{{ zeig(true, (b.mehr ?? 0) * b.block) }}</b></li>
      <li v-if="b.anzahl || b.gesucht === 'block'"><i class="ab-farbe" :class="{ 'ab-block--weg': b.minus }" />{{ b.namen[1] }}</li>
      <li v-if="!b.ohneFuss"><i class="ab-farbe ab-block--fuss" />{{ b.minus && b.anzahl ? 'noch da' : b.namen[0] }}</li>
    </ul>
  </div>

  <!-- Maschine -->
  <div v-else-if="b.art === 'maschine'" class="ab ab--maschine" :class="{ 'ab--rueck': b.rueck }">
    <template v-for="i in [0, 1, 2]" :key="i">
      <div class="ab-wert" :class="{ 'ab-wert--ende': i === 2, 'ab-wert--jetzt': b.gesucht === i, 'ab-wert--fertig': b.gesucht === i && fertig }">
        <b>{{ b.gesucht === i ? zeig(true, b.werte[i]) : (b.gesucht === 'mal' && i === 1) || (typeof b.gesucht === 'number' && (b.rueck ? i < b.gesucht : i > b.gesucht)) ? '' : b.werte[i] }}</b>
        <small>{{ i === 0 ? b.namen[0] : i === 2 ? b.namen[1] : '' }}</small>
      </div>
      <template v-if="i < 2">
        <i class="ab-pfeil">{{ b.rueck ? '←' : '→' }}</i>
        <div class="ab-kasten" :class="{ 'ab-kasten--jetzt': b.gesucht === (i ? 'plus' : 'mal') || (b.rueck ? b.gesucht === i : b.gesucht === i + 1) }">{{ i === 0 ? (b.gesucht === 'mal' && !fertig ? '⋅ ?' : b.kaesten[0]) : (b.gesucht === 'mal' || (b.gesucht === 'plus' && !fertig) ? '+ ?' : b.kaesten[1]) }}</div>
        <i class="ab-pfeil">{{ b.rueck ? '←' : '→' }}</i>
      </template>
    </template>
    <p class="ab-rest"><template v-if="b.rest && b.gesucht === 0 && fertig">Rest: {{ b.rest }} {{ b.namen[1] }}</template></p>
  </div>

  <!-- Zwei Balken -->
  <div v-else-if="b.art === 'balken'" class="ab ab--balken">
    <div v-for="x in balken" :key="x.k" class="ab-angebot">
      <p><b>{{ x.x.name }}</b> <span>{{ alltagTerm(x.x.preis, x.x.grund) }}</span></p>
      <div class="ab-schiene">
        <div class="ab-balken" :class="`ab-balken--${x.k}`" :style="{ width: `${(78 * kosten(x.x, n)) / laengste}%` }">
          <span v-if="x.x.grund" class="ab-stueck ab-stueck--grund" :style="{ flexGrow: x.x.grund }" />
          <span v-for="i in n" :key="i" class="ab-stueck" :style="{ flexGrow: x.x.preis }" />
        </div>
        <b class="ab-preis" :class="{ 'ab-preis--jetzt': b.gesucht === x.k }">{{ b.gesucht && !(b.gesucht === 'b' && x.k === 'a') ? (b.gesucht === x.k ? zeig(true, kosten(x.x, n)) : '…') : kosten(x.x, n) }} Fr.</b>
      </div>
    </div>
    <div class="ab-anzahl">
      <button v-if="b.schieben" type="button" class="st-knopf ab-knopf" :disabled="fertig || n <= b.n" @click="n -= 1">−1</button>
      <b>{{ n }} {{ n === 1 ? b.eins : b.viele }}</b>
      <button v-if="b.schieben" type="button" class="st-knopf ab-knopf" :disabled="fertig || n >= grenze" @click="n += 1">+1</button>
    </div>
  </div>
</template>

<style scoped>
.ab { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: var(--abstand-5); width: 100%; min-height: 260px; color: var(--aufg-frage-text); font-size: var(--text-gross); font-weight: var(--gewicht-halbfett); }
.ab p, .ab ul { margin: 0; padding: 0; list-style: none; }

.ab--zettel { flex-direction: column; gap: var(--abstand-3); min-height: 230px; }
.ab-waren { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.ab-ware { width: 40px; height: 40px; }
.ab-zettel { width: min(100%, 340px); background: var(--farbe-text); color: var(--farbe-kopf); border-radius: var(--radius-klein); }
.ab .ab-zettel { padding: var(--abstand-2); }
.ab-zettel li { display: flex; justify-content: space-between; gap: var(--abstand-2); padding: var(--abstand-2); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.ab-zettel .ab-zeile--jetzt { border-color: var(--aufg-gold-2); }
.ab-rechnung { white-space: nowrap; }

.ab-turm { display: flex; flex-direction: column; justify-content: flex-end; width: 116px; border-bottom: var(--linie-aktiv) solid var(--aufg-text-leise); }
.ab-block { box-sizing: border-box; display: flex; align-items: center; justify-content: center; overflow: hidden; line-height: 1; background: var(--aufg-gold-1); color: var(--farbe-kopf); border: var(--linie-duenn) solid var(--farbe-kopf); border-radius: var(--radius-klein); }
.ab-block--fuss, .ab-farbe.ab-block--fuss, .ab-stueck--grund { background: var(--aufg-text-leise); }
.ab-block--weg { background: none; color: var(--aufg-gold-1); border: var(--linie-mittel) dashed var(--aufg-gold-1); }
.ab-block--jetzt, .ab-block--gemeint { outline: var(--linie-aktiv) solid var(--farbe-text); outline-offset: calc(-1 * var(--linie-aktiv)); }
.ab-legende { display: flex; flex-direction: column; gap: var(--abstand-3); width: 150px; }
.ab-legende li { display: flex; align-items: center; gap: var(--abstand-2); }
.ab-farbe { flex: none; box-sizing: border-box; width: 22px; height: 22px; background: var(--aufg-gold-1); border-radius: var(--abstand-1); }
.ab-farbe.ab-block--weg { background: none; }
.ab-summe b { color: var(--aufg-gold-text); font-size: var(--text-titel); }

.ab--maschine { display: grid; grid-template-columns: 1fr auto 1.2fr auto 1fr auto 1.2fr auto 1fr; gap: var(--abstand-1); max-width: 520px; min-height: 190px; margin: 0 auto; align-content: center; }
.ab-wert { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 0; height: 64px; background: var(--farbe-text); color: var(--farbe-kopf); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius); }
.ab-wert b { font-size: var(--text-titel); }
/* Der Name steht unter dem Feld, dann hat die Zahl viel Platz */
.ab-wert small { position: absolute; top: calc(100% + var(--abstand-2)); font-size: var(--text-klein); white-space: nowrap; color: var(--aufg-text-leise); }
/* Lange Namen am Rand laufen nach innen */
.ab-wert:first-child small { left: 0; }
.ab-wert--ende small { right: 0; }
.ab-wert--jetzt { border-color: var(--aufg-gold-2); }
.ab-wert--fertig { border-color: var(--aufg-richtig-2); }
.ab-kasten { display: flex; align-items: center; justify-content: center; min-width: 0; height: 96px; white-space: nowrap; background: var(--aufg-gold-hinter); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius); }
.ab-kasten--jetzt { background: var(--aufg-gold-1); color: var(--farbe-kopf); }
.ab-pfeil { font-style: normal; color: var(--aufg-gold-text); }
.ab .ab-rest { grid-column: 1 / -1; min-height: 1.5em; padding-top: var(--abstand-3); text-align: center; color: var(--aufg-gold-text); }

.ab--balken { flex-direction: column; gap: var(--abstand-3); min-height: 240px; }
.ab-angebot { width: 100%; }
.ab-angebot p span { margin-left: var(--abstand-2); color: var(--aufg-text-leise); }
.ab-schiene { display: flex; align-items: center; gap: var(--abstand-2); height: 48px; }
.ab-balken { display: flex; height: 40px; overflow: hidden; border-radius: var(--radius-klein); }
.ab-stueck { box-sizing: border-box; flex: 1 1 0; min-width: 0; border-right: var(--linie-duenn) solid var(--farbe-kopf); }
.ab-balken--a { background: var(--aufg-antwort-a-1); }
.ab-balken--b { background: var(--aufg-antwort-b-1); }
.ab-preis { flex: none; white-space: nowrap; }
.ab-preis--jetzt { color: var(--aufg-gold-text); }
.ab-anzahl { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); min-height: 56px; }
.ab-anzahl b { min-width: 7.5em; text-align: center; }

@media (max-width: 600px) {
  .ab { gap: var(--abstand-3); }
  .ab--maschine { gap: 1px; }
  .ab-pfeil { font-size: var(--text-klein); }
  .ab-wert b { font-size: var(--text-gross); }
  .ab-kasten { font-size: var(--text-normal); }
}
</style>
