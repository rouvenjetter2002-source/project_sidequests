<script setup lang="ts">
import { computed } from 'vue'
import type { Rang } from '../../api'
import { figurKarten } from '../../assets/figuren'
import AppIcon from '../../icons/AppIcon.vue'
import RangPunkt from '../ui/RangPunkt.vue'
import FlammeSymbol from './FlammeSymbol.vue'
import SternSymbol from './SternSymbol.vue'

const props = defineProps<{
  name: string
  /** null = noch kein Rang */
  rang: Rang | null
  serie: number
  sterne: number
  figur: string | null
}>()

const bild = computed(() => (props.figur ? figurKarten[props.figur] : undefined))
</script>

<template>
  <section class="held" aria-label="Dein Stand">
    <div class="held__text">
      <p class="plakette">
        <RangPunkt v-if="rang" :rang="rang" />
        <template v-else>
          <AppIcon name="raute" :size="18" />
          Noch kein Rang
        </template>
      </p>
      <h1 class="held__name">{{ name }}</h1>
      <ul class="zahlen">
        <li class="zahl">
          <FlammeSymbol :size="52" />
          <div>
            <strong>{{ serie }}&nbsp;{{ serie === 1 ? 'Tag' : 'Tage' }}</strong>
            <span>Serie</span>
          </div>
        </li>
        <li class="zahl">
          <SternSymbol :size="52" />
          <div>
            <strong>{{ sterne }}</strong>
            <span>Sterne</span>
          </div>
        </li>
      </ul>
    </div>

    <figure class="figur">
      <img v-if="bild" :src="bild" :alt="`Spielfigur von ${name}`" class="figur__bild" />
      <div v-else class="figur__platzhalter" role="img" :aria-label="`Platzhalter für die Spielfigur von ${name}`">
        <span class="figur__form" />
      </div>
    </figure>
  </section>
</template>

<style scoped>
.held {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 233px;
  padding: var(--abstand-4) var(--abstand-6) var(--abstand-4) var(--seitenrand);
  border: var(--linie-duenn) solid var(--held-rand);
  border-radius: var(--radius-klein);
  background: linear-gradient(135deg, var(--held-oben), var(--held-unten));
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
}

.plakette {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: 40px;
  margin: 0;
  padding: 0 14px 0 12px;
  border: 2px solid var(--rang-plakette-rand);
  border-radius: var(--radius-klein);
  background: var(--rang-plakette-flaeche);
  color: var(--rang-plakette-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.held__name {
  margin: var(--abstand-2) 0 var(--abstand-3);
  font-size: var(--text-held);
  font-weight: var(--gewicht-fett);
  letter-spacing: -0.02em;
  line-height: 1;
  overflow-wrap: anywhere;
}

.zahlen {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-3) var(--abstand-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

.zahl {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
}

.zahl strong {
  display: block;
  font-size: var(--text-zahl);
  font-weight: var(--gewicht-fett);
  line-height: 1.1;
}

.zahl span {
  display: block;
  color: var(--held-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.figur {
  position: absolute;
  top: -12px;
  right: 16%;
  width: 168px;
  aspect-ratio: 2 / 3;
  margin: 0;
  border: 4px solid var(--karte-rand);
  border-radius: var(--radius);
  background: var(--farbe-flaeche);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
  transform: rotate(3deg);
  overflow: hidden;
}

.figur__bild {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.figur__platzhalter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(160deg, var(--farbe-flaeche-hover), var(--farbe-kopf));
}

.figur__form {
  width: 56px;
  height: 56px;
  border-radius: var(--radius);
  background: var(--farbe-akzent-dunkel);
  opacity: 0.8;
  transform: rotate(45deg);
}

@media (max-width: 720px) {
  .held {
    min-height: 200px;
    padding: var(--abstand-4);
  }

  .held__text {
    padding-right: 112px;
  }

  .held__name {
    font-size: calc(var(--text-held) * 0.55);
  }

  .figur {
    top: var(--abstand-3);
    right: var(--abstand-3);
    width: 96px;
    border-width: 3px;
  }
}
</style>
