<script setup lang="ts">
/* Die Werkbank (Lektion «Terme umformen»): Vorrat, Latte und Messstrich. Bretter ziehen, umordnen, wegziehen oder antippen.
   Slots: «kopf» über dem Vorrat, «vorrat» statt der Kärtchen (zum Beispiel ein Bilderrahmen, dessen Seiten man wegzieht). */
import { computed, ref, watch } from 'vue'
import { latteBreite, type Brett } from '../../api/lernenL4'
import { brettBreite, neuesBrett, type Liegt } from './bretter'

const props = withDefaults(defineProps<{ stuecke: number[]; legt: boolean; ordnet?: boolean; name?: string; masszahl: string; wackeln?: boolean; leer?: string; hierher?: string }>(), { hierher: 'Ziehe Bretter hierher', name: 'n', leer: 'Hier entsteht die Latte' })
const liegt = defineModel<Liegt[]>({ required: true })
const emit = defineEmits<{ tipp: [text: string] }>()
const bretter = computed(() => liegt.value.map((x) => x.b))
const vorrat = computed(() => [0, ...props.stuecke])
const cm = (b: Brett) => (b ? `${b} cm` : `${props.name} cm`)
function vorWeg(e: Element) { const el = e as HTMLElement; el.style.left = `${el.offsetLeft}px` }

const ZU_LANG = 'So lang ist die Werkbank nicht. Nimm zuerst ein Brett weg.'
function lege(b: Brett, von?: number) {
  if (!props.legt) return
  const passt = latteBreite([...bretter.value, b]) <= 100
  emit('tipp', passt ? '' : ZU_LANG)
  if (passt) liegt.value = [...liegt.value, neuesBrett(b, von)]
}
function nimm(id: number) { if (props.legt) { liegt.value = liegt.value.filter((x) => x.id !== id); emit('tipp', '') } }

/* ---------- Ziehen: aus dem Vorrat auf die Werkbank, in der Latte verschieben oder von der Werkbank weg. Antippen geht weiterhin. ---------- */
const bank = ref<HTMLElement>()
interface Zug { teil: Liegt; zeiger: number; x0: number; y0: number; x: number; y: number; breite: number; vorher: Liegt[]; aktiv: boolean }
const zug = ref<Zug | null>(null)
let geradeGezogen = false
function greif(e: PointerEvent, b: Brett, teil?: Liegt, von?: number) {
  geradeGezogen = false
  if (zug.value || !(props.legt || (props.ordnet && teil)) || (e.pointerType === 'mouse' && e.button !== 0)) return
  zug.value = { teil: teil ?? neuesBrett(b, von), zeiger: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, breite: ((bank.value?.clientWidth ?? 0) * latteBreite([b])) / 100, vorher: [...liegt.value], aktiv: false }
}
function schieb(e: PointerEvent) {
  const z = zug.value
  if (!z || e.pointerId !== z.zeiger) return
  z.x = e.clientX; z.y = e.clientY
  if (!z.aktiv) {
    if (Math.hypot(z.x - z.x0, z.y - z.y0) < 6) return
    z.aktiv = true; emit('tipp', '')
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const flaeche = bank.value?.getBoundingClientRect()
  if (!flaeche) return
  const andere = liegt.value.filter((x) => x.id !== z.teil.id)
  const drauf = props.ordnet || (z.y > flaeche.top - 36 && z.y < flaeche.bottom + 24 && z.x > flaeche.left - 24 && z.x < flaeche.right + 24)
  const passt = latteBreite([...andere.map((x) => x.b), z.teil.b]) <= 100
  emit('tipp', drauf && !passt ? ZU_LANG : '')
  if (!drauf || !passt) { if (andere.length !== liegt.value.length) liegt.value = andere; return }
  /* Platz suchen: vor dem ersten Stück, dessen Mitte rechts vom Zeiger liegt */
  const stelle = ((z.x - flaeche.left) / flaeche.width) * 100
  let bis = 0, platz = 0
  for (const x of andere) { const w = latteBreite([x.b]); if (stelle < bis + w / 2) break; bis += w; platz += 1 }
  if (liegt.value[platz]?.id !== z.teil.id) liegt.value = [...andere.slice(0, platz), z.teil, ...andere.slice(platz)]
}
function lassLos(e: PointerEvent) {
  const z = zug.value
  if (!z || e.pointerId !== z.zeiger) return
  geradeGezogen = z.aktiv
  if (e.type === 'pointercancel' && z.aktiv) liegt.value = z.vorher
  zug.value = null
}
/** Nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
function getippt(tun: () => void) { if (geradeGezogen) geradeGezogen = false; else tun() }
watch(() => props.legt || props.ordnet, (an) => { if (!an) zug.value = null })
</script>

<template>
  <div class="la__bild" :class="{ 'la__bild--zieht': zug?.aktiv }" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <slot name="kopf" />
    <slot name="vorrat" :greif="greif" :tippe="(b: Brett, von?: number) => getippt(() => lege(b, von))">
      <div class="la__vorrat" role="group" aria-label="Vorrat">
        <button v-for="b in vorrat" :key="b" type="button" class="la__sorte" :class="{ 'la__sorte--an': legt }" :disabled="!legt" :aria-label="b ? `Kurzes Stück mit ${b} cm legen` : 'Langes Brett mit n cm legen'" @pointerdown="greif($event, b)" @click="getippt(() => lege(b))">
          <span class="st-brett" :class="b ? 'st-brett--kurz' : 'st-brett--lang'" :style="{ '--laenge': brettBreite(b) }"><i /></span>
          <span>{{ b ? 'kurzes Stück' : 'langes Brett' }} <b>{{ cm(b) }}</b></span>
        </button>
      </div>
    </slot>
    <div ref="bank" class="la__bank" :class="{ 'st-wackel': wackeln }">
      <p v-if="!liegt.length" class="la__leer">{{ legt ? hierher : leer }}</p>
      <TransitionGroup v-else name="la-legen" tag="div" class="la__latte" @before-leave="vorWeg">
        <button v-for="x in liegt" :key="x.id" type="button" class="st-brett" :class="[x.b ? 'st-brett--kurz' : 'st-brett--lang', { 'la__platz': zug?.aktiv && zug.teil.id === x.id }]" :style="{ width: `${brettBreite(x.b)}%` }" :disabled="!legt && !ordnet" :aria-label="`${x.b ? `Kurzes Stück, ${x.b} cm` : 'Langes Brett, n cm'}${legt ? ', wegnehmen' : ''}`" @pointerdown="greif($event, x.b, x)" @click="getippt(() => nimm(x.id))"><i /><b>{{ x.b || 'n' }}</b></button>
      </TransitionGroup>
      <div class="la__mass" :class="{ 'la__mass--da': liegt.length }"><span :style="{ width: `${latteBreite(bretter)}%` }"><b>{{ masszahl }}</b></span></div>
    </div>
    <Teleport to="body">
      <span v-if="zug?.aktiv" class="st-brett la__hand" :class="zug.teil.b ? 'st-brett--kurz' : 'st-brett--lang'" :style="{ width: `${zug.breite}px`, transform: `translate(${zug.x}px, ${zug.y}px) translate(-50%, -60%) rotate(-2deg)` }" aria-hidden="true"><i /><b>{{ zug.teil.b || 'n' }}</b></span>
    </Teleport>
  </div>
</template>

<style scoped>
.la__bild { display: flex; flex-direction: column; gap: 22px; container-type: inline-size; }
.la__vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.la__sorte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; min-width: 140px; padding: 14px 14px 10px; border: 2px solid var(--aufg-chip-rand); border-radius: var(--radius); background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 16px; font-weight: 600; }
.la__sorte b { font-size: 18px; font-weight: 800; white-space: nowrap; color: var(--aufg-gold-text); }
.la__sorte--an { border-color: var(--aufg-gold-1); }
.la__sorte .st-brett { width: calc(var(--laenge) * 1cqw); height: 26px; }
.la__sorte--an, .la__latte .st-brett:not(:disabled) { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
/* Beim Ziehen: Das Brett folgt der Hand, in der Latte zeigt eine Lücke, wohin es kommt */
.la__hand { position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; box-shadow: var(--knopf-kopf-schatten); }
.la__latte .la__platz { opacity: 0.4; border-style: dashed; }
.la__bild--zieht, .la__bild--zieht * { cursor: grabbing !important; }
.la__bild--zieht .la__bank { border-radius: 8px; outline: 2px dashed var(--aufg-gold-rand); outline-offset: 6px; }
.la__bild--zieht .la__leer { border-color: transparent; }
.la__bild--zieht .la-legen-enter-active, .la__bild--zieht .la-legen-leave-active { transition: none; }
.la__bild--zieht .la-legen-leave-active { display: none; }
.la__bank { display: flex; flex-direction: column; justify-content: flex-end; min-height: 116px; }
.la__leer { display: grid; place-items: center; box-sizing: border-box; height: 56px; margin: 0; border: 2px dashed var(--aufg-gold-rand); border-radius: 8px; font-size: 17px; font-weight: 600; color: var(--aufg-text-leise); }
.la__latte { position: relative; display: flex; height: 56px; }
.la__mass { display: flex; height: 46px; margin-top: 10px; border-top: 6px solid var(--st-einmal); }
.la__mass:not(.la__mass--da) span { visibility: hidden; }
.la__mass span { position: relative; box-sizing: border-box; min-width: 64px; height: 14px; margin-top: 6px; border: solid var(--aufg-gold-text); border-width: 0 2px 2px; text-align: center; transition: width 0.3s ease-out; }
.la__mass b { position: absolute; left: 50%; top: 3px; padding: 0 8px; transform: translateX(-50%); background: color-mix(in srgb, var(--aufg-frage-text) 6%, var(--st-tafel)); font-size: 19px; white-space: nowrap; color: var(--aufg-gold-text); }
.la-legen-enter-active { transition: transform 0.35s cubic-bezier(0.3, 0, 0.6, 1), opacity 0.2s; }
.la-legen-enter-from { transform: translateY(-60px); opacity: 0; }
.la-legen-leave-active { position: absolute; transition: transform 0.3s ease-in, opacity 0.3s; }
.la-legen-leave-to { transform: translateY(-60px); opacity: 0; }
.la-legen-move { transition: transform 0.3s ease-out; }
@media (max-width: 760px) {
  .la__bild { gap: 16px; }
  .la__vorrat { gap: 8px; flex-wrap: nowrap; }
  .la__sorte { flex: 1 1 0; min-width: 0; padding: 10px 4px 8px; font-size: 14px; }
  .la__sorte span:last-child { display: flex; flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) { .la-legen-enter-active, .la-legen-leave-active, .la-legen-move, .la__mass span { transition: none; } }
</style>
