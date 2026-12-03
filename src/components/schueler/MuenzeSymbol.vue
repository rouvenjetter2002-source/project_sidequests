<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <span class="muenze" :style="{ width: `${size}px`, height: `${size}px` }" aria-hidden="true">
    <span class="ring" />
    <svg width="14" height="14" viewBox="0 0 24 24" class="raute">
      <path d="M12 2.8l7 9.2-7 9.2-7-9.2z" class="raute-dunkel" />
      <path d="M12 2.8l-7 9.2h7z" class="raute-hell" fill-opacity=".55" />
    </svg>
  </span>
</template>

<style scoped>
.muenze {
  position: relative;
  display: inline-block;
  flex: none;
  border-radius: 50%;
  background: var(--muenze-flaeche);
  box-shadow: var(--muenze-schatten);
}
.ring {
  position: absolute;
  inset: 6px;
  border-radius: 50%;
  border: 2px solid var(--muenze-ring);
  box-shadow: 0 1px 0 var(--muenze-ring-licht);
}
.raute {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
.raute-dunkel { fill: var(--muenze-raute); }
.raute-hell { fill: var(--muenze-raute-licht); }
</style>
