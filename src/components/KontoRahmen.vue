<script setup lang="ts">
/* Gemeinsamer Rahmen für alle Anmelde- und Kontoseiten: ruhiges Farblicht wie an der Quiz-Tafel, Logo, Karte */
import LogoMarke from './schueler/LogoMarke.vue'

defineProps<{ /** Zeigt über der Karte die Wahl «Schüler» oder «Lehrperson» */ wer?: 'schueler' | 'lehrperson' }>()
</script>

<template>
  <main class="konto" data-thema="schueler">
    <div class="licht" aria-hidden="true"><i /><i /><i /></div>
    <p class="marke"><LogoMarke :size="48" /><span>Sidequests</span></p>
    <section class="karte">
      <nav v-if="wer" class="wer" aria-label="Wer meldet sich an?">
        <RouterLink to="/anmelden" :class="{ an: wer === 'schueler' }" :aria-current="wer === 'schueler' ? 'page' : undefined">Schüler</RouterLink>
        <RouterLink to="/lehrperson/anmelden" :class="{ an: wer === 'lehrperson' }" :aria-current="wer === 'lehrperson' ? 'page' : undefined">Lehrperson</RouterLink>
      </nav>
      <slot />
    </section>
  </main>
</template>

<style scoped>
.konto {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  /* Logo und Karte beginnen immer am gleichen Ort: beim Wechseln springt nichts */
  padding: clamp(var(--abstand-5), 13vh, var(--konto-oben)) var(--abstand-4) var(--abstand-6);
  background: var(--konto-grund);
  color: var(--farbe-text);
}

.licht { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.licht i { position: absolute; width: 110vmax; height: 110vmax; border-radius: 50%; background: radial-gradient(closest-side, var(--farbe), transparent); }
.licht i:nth-child(1) { --farbe: var(--konto-licht-1); left: -50vmax; top: -55vmax; }
.licht i:nth-child(2) { --farbe: var(--konto-licht-2); right: -55vmax; top: -30vmax; }
.licht i:nth-child(3) { --farbe: var(--konto-licht-3); left: 5vmax; bottom: -80vmax; }

.marke { display: flex; align-items: center; gap: var(--abstand-3); margin: 0 0 var(--abstand-5); font-size: var(--text-seite); font-weight: var(--gewicht-fett); }

.karte {
  width: 100%;
  max-width: var(--konto-breite);
  padding: var(--abstand-5);
  border-radius: var(--stein-radius);
  background: var(--karte-flaeche);
  box-shadow: var(--karte-schatten);
}
.karte :deep(h1) { margin: 0; font-size: var(--text-titel); }

/* Gleiche Wahl wie in den Einstellungen des Lehrer-Hubs */
.wer { display: flex; margin-bottom: var(--abstand-5); padding: var(--abstand-1); border-radius: var(--hub-knopf-radius); background: var(--konto-feld); }
.wer a { display: flex; flex: 1; align-items: center; justify-content: center; min-height: var(--hoehe-bedienelement); border-radius: var(--radius-klein); color: var(--farbe-text-leise); font-weight: var(--gewicht-halbfett); text-decoration: none; transition: color var(--dauer-kurz) ease; }
.wer a:hover { color: var(--farbe-text); }
.wer a.an { background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); }

.karte :deep(.knopf--primaer) { min-height: var(--konto-feld-hoehe); border: 0; border-radius: var(--stein-radius); background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: var(--text-gross); font-weight: var(--gewicht-fett); }
.karte :deep(.feld__eingabe) { min-height: var(--konto-feld-hoehe); border: 2px solid var(--karte-rand); border-radius: var(--stein-radius); background: var(--konto-feld); font-size: var(--text-gross); }

@media (prefers-reduced-motion: no-preference) {
  .licht i { animation: treiben 30s ease-in-out infinite alternate; }
  .licht i:nth-child(2) { animation-duration: 38s; animation-direction: alternate-reverse; }
  .licht i:nth-child(3) { animation-duration: 46s; }
}
@keyframes treiben { to { transform: translate3d(14vmax, 8vmax, 0); } }
</style>
