<script setup lang="ts">
/* Das Podest am Ende des Live-Quiz auf dem Gerät des Kindes: jedes Kind mit Hintergrund, Karte, Rahmen und Namen aus dem Shop. */
import { computed } from 'vue'
import { BASIS_AUSRUESTUNG, darstellung, type QuizPodestPlatz, type QuizTeilnehmer } from '../../api'
import { figurKarten, hintergrundBilder } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import NamenSchrift from './NamenSchrift.vue'
import RahmenLicht from './RahmenLicht.vue'

const props = defineProps<{ podest: QuizPodestPlatz[]; kinder: { name: string; ausruestung?: QuizTeilnehmer['ausruestung'] }[] }>()

const RAHMEN = ['glas', 'glow', 'gold', 'prisma', 'bild', 'smaragd', 'diamant']
function aussehen(name: string) {
  const roh = props.kinder.find((k) => k.name === name)?.ausruestung ?? {}
  const d = darstellung({ ...BASIS_AUSRUESTUNG, ...Object.fromEntries(Object.entries(roh).filter(([, v]) => typeof v === 'string' && v)) })
  return {
    name,
    figur: d.figur ? figurKarten[d.figur] : undefined,
    grund: d.hintergrund ? hintergrundBilder[d.hintergrund] : undefined,
    rahmen: RAHMEN.includes(d.rahmen) ? d.rahmen : null,
    stil: d.namenStil,
  }
}
/* Platz 1 steht in der Mitte. Gleich viele Punkte = gleicher Platz, dann teilen sich die Kinder eine Stufe. */
const stufen = computed(() =>
  [2, 1, 3]
    .map((platz) => ({ platz, kinder: props.podest.filter((p) => p.platz === platz).map((p) => aussehen(p.name)) }))
    .filter((s) => s.kinder.length > 0),
)
</script>

<template>
  <div class="podest" aria-label="Die ersten drei Plätze">
    <div v-for="s in stufen" :key="s.platz" class="stufe" :class="`stufe--${s.platz}`">
      <ul class="kinder" :class="{ 'kinder--viele': s.kinder.length > 1 }">
        <li v-for="k in s.kinder" :key="k.name" class="kind">
          <img v-if="k.grund" :src="k.grund" alt="" class="kind__grund" />
          <span class="kind__dunkel" />
          <span class="karte" :class="[k.rahmen ? `rahmen-${k.rahmen}` : '', { 'rahmen-linie': k.rahmen && k.rahmen !== 'glas' }]">
            <span class="karte__fenster"><img v-if="k.figur" :src="k.figur" alt="" /><FigurPlatzhalter v-else /></span>
            <RahmenLicht v-if="k.rahmen" />
          </span>
          <span class="name"><NamenSchrift :text="k.name" :stil="k.stil" ruhig /></span>
        </li>
      </ul>
      <div class="sockel">{{ s.platz }}</div>
    </div>
  </div>
</template>

<style scoped>
.podest { display: flex; align-items: flex-end; justify-content: center; gap: 14px; width: 100%; }
.stufe { --metall-1: var(--rl-silber-1); --metall-2: var(--rl-silber-2); --karte-hoehe: 190px; --sockel: 74px; display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; max-width: 290px; }
.stufe--1 { --metall-1: var(--rl-gold-1); --metall-2: var(--rl-gold-2); --karte-hoehe: 220px; --sockel: 104px; }
.stufe--3 { --metall-1: var(--rl-bronze-1); --metall-2: var(--rl-bronze-2); --sockel: 50px; }
.kinder { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
.kind { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 16px 10px 12px; border-radius: var(--stein-radius) var(--stein-radius) 0 0; background: var(--quest-rille); }
.kind__grund, .kind__dunkel { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; }
.kind__grund { object-fit: cover; }
.kind__grund + .kind__dunkel { background: linear-gradient(180deg, transparent 45%, var(--aufg-karte)); }
.karte { --rs: 0.6; position: relative; height: var(--karte-hoehe); max-width: 100%; aspect-ratio: 1440 / 1980; border-radius: 6% / 4.36%; background: var(--rl-karte-flaeche); box-shadow: var(--karte-schatten); }
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__fenster img { display: block; width: 100%; height: 100%; object-fit: cover; }
.name { position: relative; max-width: 100%; box-sizing: border-box; padding: 0.12em 0.16em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 28px; font-weight: 800; }
/* Teilen sich mehrere Kinder einen Platz, liegen Karte und Name nebeneinander */
.kinder--viele .kind { --karte-hoehe: 84px; flex-direction: row; padding: 8px 10px; border-radius: var(--stein-radius); }
.kinder--viele .name { font-size: 22px; }
.sockel { display: grid; place-items: center; height: var(--sockel); background: linear-gradient(var(--stein-winkel), var(--metall-1) 0 50%, var(--metall-2) 50.2%); color: var(--rl-platz-text); font-size: 42px; font-weight: 800; }
@media (max-width: 760px) {
  .podest { gap: 6px; }
  .stufe { --karte-hoehe: 128px; --sockel: 56px; }
  .stufe--1 { --karte-hoehe: 148px; --sockel: 78px; }
  .stufe--3 { --sockel: 40px; }
  .karte { --rs: 0.4; }
  .kind { padding: 10px 6px 6px; gap: 6px; }
  .name { font-size: 19px; }
  .kinder--viele .kind { --karte-hoehe: 48px; }
  .kinder--viele .name { font-size: 15px; }
  .sockel { font-size: 32px; }
}
</style>
