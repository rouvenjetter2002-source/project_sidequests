<script setup lang="ts">
/* Das Kind tritt mit dem Klassen-Code einer weiteren Klasse bei. Seine Klassen stehen darunter. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import { klasseBeitreten, meineKlassen, type MeineKlasse } from '../../api'

const code = ref('')
const fehler = ref('')
const laeuft = ref(false)
const klassen = ref<MeineKlasse[]>([])

async function laden() {
  klassen.value = await meineKlassen().catch(() => klassen.value)
}
/* Nimmt die Lehrperson an, während das Fenster offen ist, sieht es das Kind gleich */
let uhr = 0
onMounted(() => {
  void laden()
  uhr = window.setInterval(() => { if (!document.hidden && klassen.value.some((k) => k.wartet)) void laden() }, 5_000)
})
onBeforeUnmount(() => window.clearInterval(uhr))

async function senden() {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await klasseBeitreten(code.value)
    code.value = ''
    await laden()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <div class="beitreten">
    <form class="formular" novalidate @submit.prevent="senden">
      <AppInput v-model="code" label="Klassen-Code" platzhalter="K7F3QA" :fehler="fehler || undefined" class="code" pflicht />
      <AppButton :text="laeuft ? 'Einen Moment …' : 'Beitreten'" typ="submit" :gesperrt="laeuft" />
    </form>
    <section v-if="klassen.length" aria-labelledby="meine-klassen">
      <h3 id="meine-klassen">Deine Klassen</h3>
      <ul aria-live="polite">
        <li v-for="k in klassen" :key="k.id">
          <span class="klasse"><strong>{{ k.name }}</strong><span class="leise">{{ k.lehrperson }}</span></span>
          <span v-if="k.wartet" class="wartet">Wartet auf Lehrperson</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.beitreten { display: grid; gap: var(--abstand-5); }
.formular { display: grid; gap: var(--abstand-3); }
.code :deep(.feld__eingabe) { font-size: var(--text-titel); font-weight: var(--gewicht-fett); letter-spacing: 0.3em; text-align: center; text-indent: 0.3em; text-transform: uppercase; }
.code :deep(.feld__eingabe::placeholder) { opacity: 0.4; }
h3 { margin: 0 0 var(--abstand-2); font-size: var(--text-normal); }
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); padding: var(--abstand-3) 0; border-top: var(--linie-duenn) solid var(--farbe-linie); }
.klasse { display: grid; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.wartet { color: var(--farbe-warn); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); text-align: right; }
</style>
