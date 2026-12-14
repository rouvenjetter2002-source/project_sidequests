<script setup lang="ts">
/*
  «Lernen»: alle Themen deiner Kurse, zu denen es Lektionen gibt.
  Eigene Seite, getrennt von «Sidequests» (kein Üben, keine Sterne, keine Coins).
*/
import { computed, inject, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api, farbKlasse, farbStil, type KursFarbe } from '../api'
import { startKey, testSchuelerId } from '../composables/testSchueler'

interface ThemaMitLektionen { themaId: string; name: string; anzahl: number }
interface FachMitThemen { fachId: string; name: string; farbe: KursFarbe; themen: ThemaMitLektionen[] }

const start = inject(startKey)
const router = useRouter()
const faecher = ref<FachMitThemen[]>([])
const geladen = ref(false)
const fehler = ref(false)
const kurse = computed(() => start?.value?.kurse ?? [])

async function laden(kind: string) {
  geladen.value = false
  fehler.value = false
  try {
    const ergebnis = await Promise.all(
      kurse.value.map(async (k) => {
        const fach = await api.getSchuelerFach(kind, k.fachId)
        const themen = await Promise.all(
          (fach?.themen ?? []).map(async (t) => ({ themaId: t.themaId, name: t.name, anzahl: (await api.getLektionen(k.fachId, t.themaId)).length })),
        )
        return { fachId: k.fachId, name: k.name, farbe: k.farbe, themen: themen.filter((t) => t.anzahl > 0) }
      }),
    )
    faecher.value = ergebnis.filter((f) => f.themen.length > 0)
  } catch {
    faecher.value = []
    fehler.value = true
  }
  geladen.value = true
}
/* Neu laden, sobald das Kind und seine Kurse bekannt sind */
watch([testSchuelerId, kurse], ([kind]) => void laden(kind), { immediate: true })

const lektionenText = (n: number) => (n === 1 ? '1 Lektion' : `${n} Lektionen`)
</script>

<template>
  <div class="lernen">
    <div class="kopf">
      <h1>Lernen</h1>
      <p>Wähle ein Thema.</p>
    </div>

    <p v-if="!geladen" class="leise">Wird geladen …</p>
    <div v-else-if="fehler" role="alert" class="leise">
      <p>Die Themen konnten nicht geladen werden.</p>
      <button type="button" class="nochmal" @click="laden(testSchuelerId)">Nochmals versuchen</button>
    </div>
    <p v-else-if="faecher.length === 0" class="leise">Für deine Kurse gibt es noch keine Lektionen.</p>

    <section v-for="f in faecher" :key="f.fachId" class="fach" :aria-labelledby="`fach-${f.fachId}`">
      <h2 :id="`fach-${f.fachId}`">{{ f.name }}</h2>
      <div class="kacheln">
        <button
          v-for="t in f.themen"
          :key="t.themaId"
          type="button"
          class="kurs"
          :class="farbKlasse(f.farbe)"
          :style="farbStil(f.farbe)"
          @click="router.push(`/schueler/lektionen/${f.fachId}/${t.themaId}`)"
        >
          <span class="kurs__innen"></span>
          <span class="kurs__mitte">
            <span class="kurs__name">{{ t.name }}</span>
            <span class="kurs__text">{{ lektionenText(t.anzahl) }}</span>
          </span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.lernen {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 36px 0 48px;
}

.kopf h1 {
  margin: 0;
  font-size: 64px;
  line-height: 1.05;
  font-weight: 700;
  background: linear-gradient(180deg, var(--farbe-text-hell) 30%, var(--farbe-akzent) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.kopf p {
  margin: 6px 0 0;
  font-size: 24px;
  color: var(--farbe-text-leise);
}

.leise {
  margin: 0;
  font-size: 20px;
  color: var(--farbe-text-leise);
}

.nochmal {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-text-leise);
  font-family: inherit;
  font-size: 18px;
  text-decoration: underline;
  cursor: pointer;
}

.fach {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

h2 {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
}

.kacheln {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.kurs {
  position: relative;
  height: 190px;
  padding: 0;
  border: 0;
  font-family: inherit;
  cursor: pointer;
  border-radius: var(--radius-kachel);
  overflow: hidden;
  color: var(--farbe-text-hell);
  background: var(--kachel-glanz), linear-gradient(160deg, var(--k1) 0%, var(--k2) 48%, var(--k3) 100%);
  box-shadow:
    0 0 26px 0 color-mix(in srgb, var(--kg) 30%, transparent),
    0 0 60px -10px color-mix(in srgb, var(--kg) 24%, transparent),
    var(--kachel-schatten-aussen);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.kurs:hover,
.kurs:focus-visible {
  transform: translateY(-3px);
  filter: brightness(1.05);
}

.kurs__innen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: var(--kachel-schatten-innen);
}

.kurs__mitte {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 22px;
  text-align: center;
}

.kurs__name {
  font-size: 34px;
  line-height: 1.12;
  font-weight: 700;
  text-shadow: var(--kachel-text-schatten);
}

.kurs__text {
  font-size: 20px;
  font-weight: 600;
  opacity: 0.95;
}

@media (max-width: 760px) {
  .lernen { gap: 22px; padding-top: 24px; }
  .kopf h1 { font-size: 46px; }
  .kopf p { font-size: 20px; }
  .kacheln { grid-template-columns: 1fr; gap: 16px; }
  .kurs { height: 130px; }
  .kurs__name { font-size: 28px; }
}
</style>
