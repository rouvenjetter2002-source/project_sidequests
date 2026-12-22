<script setup lang="ts">
defineProps<{ art: 'neu' | 'kurs' | 'meine' }>()
</script>

<template>
  <svg viewBox="0 0 200 150" aria-hidden="true">
    <defs>
      <linearGradient :id="'quiz-'+art" x2=".35" y2="1">
        <stop stop-color="white" stop-opacity=".48"/><stop offset=".55" stop-color="white" stop-opacity=".04"/><stop offset="1" stop-opacity=".12"/>
      </linearGradient>
    </defs>
    <g v-if="art==='neu'" transform="rotate(-10 100 75)">
      <rect x="40" y="16" width="103" height="118" rx="11" fill="#a6acc6"/>
      <rect x="40" y="10" width="103" height="118" rx="11" fill="#f4f5ff"/>
      <g v-for="y in [34,62,90]" :key="y" :transform="'translate(55 '+y+')'" stroke="#a7aecb" stroke-width="4" fill="none" stroke-linecap="round">
        <rect width="14" height="14" rx="3"/><path d="M26 4h41M26 13h27"/>
      </g>
      <path d="M54 40l7 8 14-18" stroke="#21ba99" stroke-width="6" stroke-linecap="round" fill="none"/>
      <g transform="translate(161 29) rotate(39)">
        <rect x="-11" width="22" height="94" rx="7" fill="#42d9b4"/>
        <path d="M-11 86h22L0 110Z" fill="#ffdc94"/><path d="M-4 102h8l-4 8Z" fill="#343553"/>
        <path d="M-11 17h22" stroke="#c7cce1" stroke-width="8"/>
        <rect x="-11" width="22" height="86" rx="7" fill="url(#quiz-neu)"/>
      </g>
    </g>
    <g v-else-if="art==='kurs'">
      <g v-for="(y,i) in [89,57,25]" :key="y" :transform="'translate(100 '+y+') rotate('+(i===1?-7:8)+')'">
        <rect x="-69" y="0" width="138" height="44" rx="12" fill="#6741aa"/>
        <rect x="-55" y="15" width="122" height="23" rx="6" fill="#eeeaff"/>
        <rect x="-69" y="0" width="28" height="43" rx="12" fill="#9063d1"/>
        <rect x="-69" y="-6" width="140" height="26" rx="10" fill="#b592fa"/>
        <rect x="-69" y="-6" width="140" height="48" rx="11" fill="url(#quiz-kurs)"/>
      </g>
    </g>
    <g v-else transform="rotate(-8 100 75)">
      <path d="M29 116V34Q29 21 42 21h40l14 13h59q11 0 11 11v71Z" fill="#ec9920"/>
      <rect x="43" y="34" width="111" height="80" rx="7" fill="#dddff3" transform="rotate(8 100 75)"/>
      <rect x="49" y="40" width="105" height="75" rx="7" fill="white"/>
      <path v-for="c in ['#ffbf28','url(#quiz-meine)']" :key="c" d="M29 117l10-49q2-12 14-12h117q12 0 10 12l-11 53q-2 12-15 12H41q-14 0-12-16" :fill="c"/>
    </g>
  </svg>
</template>
