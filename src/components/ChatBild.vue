<script setup lang="ts">
import {watch,ref} from 'vue'
import {chatDatei} from '../api'
const props=defineProps<{quelle:string|File}>()
const url=ref(''),fehler=ref(false)
watch(()=>props.quelle,async (quelle,_,aufraeumen)=>{
  let aktiv=true
  aufraeumen(()=>{aktiv=false;if(url.value)URL.revokeObjectURL(url.value);url.value=''})
  fehler.value=false
  try{
    const bild=typeof quelle==='string'?await chatDatei(quelle):quelle
    if(aktiv)url.value=URL.createObjectURL(bild)
  }catch{if(aktiv)fehler.value=true}
},{immediate:true})
</script>
<template>
 <small v-if="fehler">Vorschau nicht verfügbar</small>
 <img v-else-if="url" :src="url" alt="Mitgeschickte Ansicht" @error="fehler=true">
 <small v-else>Bild lädt …</small>
</template>
<style scoped>
img{display:block;max-width:100%;height:auto;object-fit:contain;border-radius:8px}
</style>
