<script setup lang="ts">
/* Leiste mit den eigenen Emotes auf dem Kinder-Gerät. Ein Tippen schickt das Emote auf die Tafel, danach gibt es 3 Sekunden Pause. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { api, gegenstandVon, quizEmoteSchicken } from '../../api'
import { testSchuelerId } from '../../composables/testSchueler'
import { emoteTeile } from '../../emotes/teile'
import { EMOTES, type Emote } from '../../emotes/zeichnen'
import EmoteBild from './EmoteBild.vue'

const props = defineProps<{ quizId: string }>()
const PAUSE_MS = 3000
const besitz = ref<string[]>([])
const meine = computed(() => EMOTES.filter((e) => besitz.value.includes(`emote-${e}`)))
const pause = ref(false)
const wurf = ref<{ nr: number; art: Emote; links: number; oben: number } | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null
let nr = 0

onMounted(async () => {
  try {
    /* Die Leiste erscheint erst, wenn die Bilder da sind */
    const [garderobe] = await Promise.all([api.getGarderobe(testSchuelerId.value), emoteTeile()])
    besitz.value = garderobe.besitz
  } catch {
    /* Ohne Emotes geht das Quiz normal weiter */
  }
})
onBeforeUnmount(() => { if (timer) clearTimeout(timer) })

async function schicken(art: Emote, ereignis: MouseEvent) {
  if (pause.value) return
  pause.value = true
  timer = setTimeout(() => { pause.value = false; wurf.value = null }, PAUSE_MS)
  const r = (ereignis.currentTarget as HTMLElement).getBoundingClientRect()
  let ok = false
  try {
    ok = await quizEmoteSchicken(props.quizId, art)
  } catch {
    /* Keine Verbindung: Das Emote fliegt nicht los */
  }
  if (ok) wurf.value = { nr: ++nr, art, links: r.left + r.width / 2, oben: r.top + r.height / 2 }
}
</script>

<template>
  <div v-if="meine.length" class="el" :class="{ 'el--pause': pause }">
    <div class="el__reihe" :style="{ '--zahl': Math.min(4, meine.length), '--alle': meine.length }" role="group" aria-label="Emote auf die Tafel schicken">
      <button v-for="e in meine" :key="e" type="button" class="el__knopf" :disabled="pause" :aria-label="gegenstandVon(`emote-${e}`)?.name" @click="schicken(e, $event)"><EmoteBild :art="e" /></button>
    </div>
    <i class="el__zeit" aria-hidden="true" />
  </div>
  <Teleport to="body">
    <span v-if="wurf" :key="wurf.nr" class="el-wurf" :style="{ left: `${wurf.links}px`, top: `${wurf.oben}px` }" aria-hidden="true"><EmoteBild :art="wurf.art" /></span>
  </Teleport>
</template>

<style scoped>
.el { position: fixed; z-index: 40; left: 50%; bottom: 0; transform: translateX(-50%); width: min(100%, 44rem); padding: 12px 14px calc(14px + env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; background: var(--emote-leiste); border-top: 2px solid var(--emote-leiste-rand); overflow: hidden; animation: el-hoch 260ms ease-out; }
.el__reihe { display: grid; grid-template-columns: repeat(var(--zahl), minmax(0, 1fr)); gap: 10px 8px; max-width: calc(var(--alle) * 6.5rem); margin: 0 auto; }
.el__knopf { display: grid; place-items: center; height: 60px; padding: 0; border: 0; border-radius: var(--stein-radius); background: var(--emote-knopf); box-shadow: 0 4px 0 var(--emote-knopf-kante); cursor: pointer; transition: opacity 200ms; }
.el__knopf:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
.el__knopf :deep(.emote) { width: 56px; height: 56px; pointer-events: none; }
.el--pause .el__knopf { opacity: 0.4; cursor: default; }
/* Balken zeigt, wann man wieder darf */
.el__zeit { position: absolute; left: 0; top: 0; height: 4px; width: 100%; background: var(--farbe-akzent); transform: scaleX(0); transform-origin: left; }
.el--pause .el__zeit { animation: el-zeit 3s linear; }
.el-wurf { position: fixed; z-index: 90; width: 96px; height: 96px; margin: -48px 0 0 -48px; pointer-events: none; animation: el-wurf 800ms cubic-bezier(0.5, -0.25, 0.8, 0.6) forwards; }
@media (min-width: 700px) { .el__reihe { grid-template-columns: repeat(var(--alle), minmax(0, 1fr)); } }
@keyframes el-hoch { from { transform: translate(-50%, 100%); } }
@keyframes el-zeit { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes el-wurf { to { transform: translateY(-110vh) scale(1.35); } }
</style>
