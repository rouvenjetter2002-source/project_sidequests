<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppInput from '../components/ui/AppInput.vue'
import AppIcon from '../icons/AppIcon.vue'
import { meldeLehrpersonAn } from '../api'

const router = useRouter()

const email = ref('')
const passwort = ref('')
const laeuft = ref(false)
const fehler = ref('')

async function absenden() {
  fehler.value = ''
  if (!email.value.trim() || !passwort.value) {
    fehler.value = 'Bitte gib E-Mail-Adresse und Passwort ein.'
    return
  }
  if (laeuft.value) return
  laeuft.value = true
  try {
    await meldeLehrpersonAn(email.value, passwort.value)
    await router.push('/lehrperson')
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <main class="konto-seite">
    <section class="konto-karte">
      <h1>Anmelden</h1>
      <p class="leise">Für Lehrpersonen</p>

      <form class="formular" novalidate @submit.prevent="absenden">
        <AppInput v-model="email" label="E-Mail-Adresse" typ="email" autocomplete="email" pflicht />
        <AppInput v-model="passwort" label="Passwort" typ="password" autocomplete="current-password" pflicht />
        <RouterLink to="/lehrperson/passwort-vergessen" class="vergessen">Passwort vergessen?</RouterLink>

        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>

        <AppButton :text="laeuft ? 'Einen Moment …' : 'Anmelden'" typ="submit" :gesperrt="laeuft" />
      </form>

      <p class="wechsel">
        Noch kein Konto?
        <RouterLink to="/lehrperson/registrieren">Konto erstellen</RouterLink>
      </p>
    </section>
  </main>
</template>

<style scoped src="./konto-seite.css"></style>
