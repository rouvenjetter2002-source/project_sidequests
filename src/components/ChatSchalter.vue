<script setup lang="ts">
import {ref,onMounted} from 'vue'
import {chatSchalter} from '../api'
const props=defineProps<{klasse:string}>()
const aktiv=ref(false), wartet=ref(true), fehler=ref(false)
async function speichern(wert?:boolean){
  wartet.value=true
  try { aktiv.value=await chatSchalter(props.klasse,wert); fehler.value=false }
  catch { fehler.value=true }
  finally { wartet.value=false }
}
onMounted(()=>speichern())
</script>
<template>
  <button v-if="fehler" @click="speichern()">Erneut laden</button>
  <label v-else><input type="checkbox" :disabled="wartet" :checked="aktiv" @change="speichern(!aktiv)"> {{aktiv?'Aktiv':'Aus'}}</label>
</template>
<style scoped>input{accent-color:var(--farbe-akzent);width:20px;height:20px}label{display:flex;gap:8px;align-items:center;cursor:pointer}</style>
