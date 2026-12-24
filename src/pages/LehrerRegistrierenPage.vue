<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import KontoRahmen from '../components/KontoRahmen.vue'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppIcon from '../icons/AppIcon.vue'
import { emailGueltig, nameGueltig, passwortGueltig, passwortRegeln, registriereLehrperson } from '../api'

const router = useRouter()

const vorname = ref('')
const nachname = ref('')
const email = ref('')
const passwort = ref('')
const passwort2 = ref('')

/* Fehler erst zeigen, nachdem man einmal auf «Konto erstellen» geklickt hat */
const versucht = ref(false)
const laeuft = ref(false)
const fehler = ref('')
const mailGeschickt = ref(false)

const regeln = computed(() => passwortRegeln(passwort.value))

const fehlerVorname = computed(() => (versucht.value && !nameGueltig(vorname.value) ? 'Bitte gib deinen Vornamen ein.' : undefined))
const fehlerNachname = computed(() => (versucht.value && !nameGueltig(nachname.value) ? 'Bitte gib deinen Nachnamen ein.' : undefined))
const fehlerEmail = computed(() => (versucht.value && !emailGueltig(email.value) ? 'Bitte gib eine gültige E-Mail-Adresse ein.' : undefined))
const fehlerPasswort = computed(() => (versucht.value && !passwortGueltig(passwort.value) ? 'Das Passwort erfüllt noch nicht alle Regeln.' : undefined))
const fehlerPasswort2 = computed(() =>
  versucht.value && passwort2.value !== passwort.value ? 'Die beiden Passwörter sind nicht gleich.' : undefined,
)

const allesGueltig = computed(
  () =>
    nameGueltig(vorname.value) &&
    nameGueltig(nachname.value) &&
    emailGueltig(email.value) &&
    passwortGueltig(passwort.value) &&
    passwort2.value === passwort.value,
)

async function absenden() {
  versucht.value = true
  fehler.value = ''
  if (!allesGueltig.value || laeuft.value) return
  laeuft.value = true
  try {
    const ergebnis = await registriereLehrperson({
      vorname: vorname.value,
      nachname: nachname.value,
      email: email.value,
      passwort: passwort.value,
    })
    if (ergebnis === 'angemeldet') await router.push('/lehrperson')
    else mailGeschickt.value = true
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <KontoRahmen>
      <template v-if="mailGeschickt">
        <h1>Fast geschafft</h1>
        <p>
          Wir haben dir eine E-Mail an <strong>{{ email.trim() }}</strong> geschickt. Klicke auf den Link in der E-Mail,
          um dein Konto zu bestätigen. Danach kannst du dich anmelden.
        </p>
        <RouterLink to="/lehrperson/anmelden" class="link">
          Zur Anmeldung
          <AppIcon name="pfeil-rechts" :size="18" />
        </RouterLink>
      </template>

      <template v-else>
        <h1>Konto erstellen</h1>
        <p class="leise">Für Lehrpersonen</p>

        <form class="formular" novalidate @submit.prevent="absenden">
          <div class="zeile">
            <AppInput v-model="vorname" label="Vorname" autocomplete="given-name" pflicht :fehler="fehlerVorname" />
            <AppInput v-model="nachname" label="Nachname" autocomplete="family-name" pflicht :fehler="fehlerNachname" />
          </div>
          <AppInput v-model="email" label="E-Mail-Adresse" typ="email" autocomplete="email" pflicht :fehler="fehlerEmail" />
          <AppInput
            v-model="passwort"
            label="Passwort"
            typ="password"
            autocomplete="new-password"
            pflicht
            :fehler="fehlerPasswort"
          />
          <ul class="regeln" aria-label="Regeln für das Passwort">
            <li v-for="regel in regeln" :key="regel.text" :class="{ 'regel--ok': regel.erfuellt }">
              <AppIcon :name="regel.erfuellt ? 'haken' : 'schliessen'" :size="16" />
              {{ regel.text }}
            </li>
          </ul>
          <AppInput
            v-model="passwort2"
            label="Passwort wiederholen"
            typ="password"
            autocomplete="new-password"
            pflicht
            :fehler="fehlerPasswort2"
          />

          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>

          <AppButton :text="laeuft ? 'Einen Moment …' : 'Konto erstellen'" typ="submit" :gesperrt="laeuft" />
        </form>

        <p class="wechsel">
          Schon ein Konto?
          <RouterLink to="/lehrperson/anmelden">Anmelden</RouterLink>
        </p>
      </template>
    </KontoRahmen>
</template>

<style scoped src="./konto-seite.css"></style>
