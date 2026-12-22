<script setup lang="ts">
import {computed,ref,watch,onMounted,onBeforeUnmount,nextTick} from 'vue'
import {useRouter} from 'vue-router'
import {chatListe,chatDialog,chatDownload,chatUpload,tafelBlattAnlegen,tafelBlattSpeichern,type Kontakt,type Nachricht} from '../api'
import {chatAktiv,chatFrage} from '../composables/chat'
import BruchText from './schueler/BruchText.vue'
const props=defineProps<{lehrer?:boolean}>()
const router=useRouter()
const fenster=ref<HTMLDialogElement>(), verlauf=ref<HTMLElement>(), dateiwahl=ref<HTMLInputElement>()
const kontakte=ref<Kontakt[]>([]), ziel=ref<Kontakt>(), post=ref<Nachricht[]>([])
const suche=ref(''), klasse=ref(''), filter=ref(''), text=ref(''), frage=ref(''), fehler=ref('')
const datei=ref<File>(), wartet=ref(false), mehr=ref(false), stumm=ref(false)
const neu=computed(()=>kontakte.value.filter(c=>c.neu).length)
const klassen=computed(()=>new Map(kontakte.value.map(c=>[c.klasse,c.kurs])))
const liste=computed(()=>kontakte.value.filter(c=>(!klasse.value||klasse.value===c.klasse)
 && (!filter.value||(filter.value==='neu'?c.neu:c.erledigt===false))
 && (c.name+' '+c.kurs).toLowerCase().includes(suche.value.trim().toLowerCase())))
const letzte=computed(()=>post.value.at(-1))
function zeit(iso:string){
 const d=new Date(iso)
 return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('de-CH')
}
let version=0, timer:number
function reset(){
 version++
 ziel.value=undefined
 post.value=[]
 text.value=''
 datei.value=undefined
 if(dateiwahl.value) dateiwahl.value.value=''
 fehler.value=''
}
function unten(){void nextTick(()=>verlauf.value?.scrollTo(0,verlauf.value.scrollHeight))}
async function laden(c:Kontakt,extra:Parameters<typeof chatDialog>[1]={}){
 const nr=++version
 const daten=await chatDialog(c,extra)
 if(version!==nr||ziel.value!==c)return
 const alt=letzte.value?.id
 if(extra.vor){
   const h=verlauf.value?.scrollHeight??0
   post.value=[...daten,...post.value]
   await nextTick()
   if(verlauf.value)verlauf.value.scrollTop=verlauf.value.scrollHeight-h
 }else{
   const start=daten[0]?.id
   const früher=post.value.filter(n=>start && n.id<start)
   post.value=[...früher,...daten]
   if(alt!==letzte.value?.id)unten()
 }
 if(extra.vor||!alt)mehr.value=daten.length===50
}
async function waehlen(c:Kontakt){
 if(wartet.value||ziel.value===c)return
 if((text.value||datei.value)&&!confirm('Entwurf verwerfen?'))return
 reset()
 ziel.value=c
 try{await laden(ziel.value)}catch{fehler.value='Verlauf konnte nicht geladen werden.'}
}
let laeuft=false
async function aktualisieren(){
 if(laeuft||document.hidden||wartet.value)return
 laeuft=true
 try{
   const daten=await chatListe()
   kontakte.value=daten
   if(!props.lehrer)chatAktiv.value=!!daten.length
   const c=ziel.value
   if(!fenster.value?.open||!c||wartet.value)return
   const aktuell=daten.find(a=>a.kind===c.kind&&a.klasse===c.klasse)
   if(!aktuell){reset();frage.value='';return}
   if(aktuell.neu||aktuell.zeit!==letzte.value?.zeit)await laden(c,{gesehen:letzte.value?.id})
 }catch{if(fenster.value?.open)fehler.value='Verbindung unterbrochen. Bitte erneut laden.'}
 finally{laeuft=false}
}
function planen(){
 clearTimeout(timer)
 timer=window.setTimeout(()=>{void aktualisieren();planen()},fenster.value?.open?5000:30000)
}
function oeffnen(){
 fenster.value?.showModal()
 if(!props.lehrer&&kontakte.value.length===1)void waehlen(kontakte.value[0]!)
 void aktualisieren()
 planen()
}
watch(chatFrage,f=>{if(f&&!props.lehrer){frage.value=f;chatFrage.value='';oeffnen()}})
onMounted(()=>{stumm.value=localStorage.getItem('chat-stumm')==='1';void aktualisieren();planen()})
onBeforeUnmount(()=>{clearTimeout(timer);version++;if(!props.lehrer)chatAktiv.value=false})
watch(stumm,v=>localStorage.setItem('chat-stumm',v?'1':'0'))
async function aktion(fn:(c:Kontakt)=>Promise<void>){
 if(!ziel.value||wartet.value)return
 wartet.value=true
 fehler.value=''
 try{await fn(ziel.value)}
 catch{fehler.value='Aktion fehlgeschlagen. Bitte Verbindung und Freigabe prüfen.'}
 finally{wartet.value=false;void aktualisieren()}
}
function waehlenZurueck(){if(!text.value&&!datei.value||confirm("Entwurf verwerfen?"))reset()}
function senden(){
 if(!text.value.trim()&&!datei.value)return
 void aktion(async c=>{
   const anhang=datei.value?await chatUpload(c,datei.value):undefined
   await laden(c,{nachricht:text.value.trim()||'Anhang',aufgabe:frage.value||undefined,anhang,gesehen:letzte.value?.id})
   text.value=frage.value=''
   datei.value=undefined
   if(dateiwahl.value)dateiwahl.value.value=''
 })
}
function tafel(f:string){
 void aktion(async c=>{
   const blatt=await tafelBlattAnlegen(c.klasse,'Frage aus dem Chat')
   await tafelBlattSpeichern(blatt.id,{teile:[{art:'aufgabe',id:crypto.randomUUID(),frage:f,antworten:[],x:60,y:80,breite:560}]})
   fenster.value?.close()
   await router.push({path:'/lehrperson/klasse/'+c.klasse+'/whiteboard',query:{blatt:blatt.id}})
 })
}
function anhaengen(){
 const f=dateiwahl.value?.files?.[0]
 fehler.value=''
 datei.value=undefined
 if(f&&(f.size>5242880||!['image/png','image/webp','image/jpeg','application/pdf'].includes(f.type))){
   fehler.value='Bitte ein Bild oder PDF bis 5 MB wählen.'
   if(dateiwahl.value)dateiwahl.value.value=''
 }else datei.value=f
}
</script>
<template>
<button v-if="lehrer||kontakte.length" type="button" class="postfach" aria-label="Nachrichten" title="Nachrichten" @click="oeffnen">
 <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z"/></svg>
 <span v-if="lehrer">Nachrichten</span><b v-if="neu&&!stumm">{{neu}}</b>
</button>
<Teleport to="body">
<dialog ref="fenster" class="chat" :class="{seite:!lehrer,offen:ziel}" aria-label="Nachrichten" @keydown.stop @cancel="wartet && $event.preventDefault()" @close="reset();frage='';planen()">
 <header><strong>Nachrichten</strong><button :disabled="wartet" aria-label="Schliessen" @click="fenster?.close()">×</button></header>
 <div class="spalten">
 <aside>
 <input v-model="suche" type="search" placeholder="Suchen" aria-label="Suchen">
 <div v-if="lehrer" class="wahl">
 <select v-model="klasse" aria-label="Klasse"><option value="">Alle Klassen</option><option v-for="[id,name] in klassen" :key="id" :value="id">{{name}}</option></select>
 <select v-model="filter" aria-label="Status"><option value="">Alle</option><option value="neu">Ungelesen</option><option value="offen">Offen</option></select>
 </div>
 <div class="liste">
 <button v-for="c in liste" :key="c.klasse+c.kind" :class="{aktiv:ziel?.kind===c.kind&&ziel?.klasse===c.klasse}" @click="waehlen(c)">
 <b>{{c.name[0]}}</b><span>{{c.name}}<small>{{c.kurs}}</small><small v-if="c.vorschau">{{c.vorschau}}</small></span><small>{{c.zeit?zeit(c.zeit):''}} {{c.neu?'●':c.erledigt?'✓':''}}</small>
 </button>
 <p v-if="!liste.length">{{kontakte.length?'Keine Treffer':'Aktiviere den Chat in den Klasseneinstellungen.'}}</p>
 </div>
 <label><input v-model="stumm" type="checkbox"> Zähler ausblenden</label>
 </aside>
 <section v-if="ziel">
 <header><button class="zurueck" :disabled="wartet" aria-label="Zurück" @click="waehlenZurueck">‹</button><span>{{ziel.name}}<small>{{ziel.kurs}}</small></span>
 <button v-if="lehrer&&letzte" :disabled="wartet" @click="aktion(c=>laden(c,{gesehen:letzte?.id,fertig:!letzte?.erledigt}))">{{letzte.erledigt?'Wieder öffnen':'✓ Als erledigt markieren'}}</button></header>
 <div ref="verlauf" class="verlauf">
 <button v-if="mehr" @click="aktion(c=>laden(c,{vor:post[0]?.id}))">Ältere Nachrichten</button>
 <p v-if="!post.length">Schreibe die erste Nachricht.</p>
 <article v-for="n in post" :key="n.id" :class="{ich:n.lehrer===!!lehrer}">
 <div v-if="n.frage" class="bezug"><BruchText :text="n.frage"/><button v-if="lehrer" :disabled="wartet" @click="tafel(n.frage)">Auf Whiteboard öffnen ↗</button></div>
 <div class="text">{{n.inhalt}}</div>
 <button v-if="n.datei" @click="aktion(()=>chatDownload(n.datei!))">↓ {{n.datei.endsWith('.pdf')?'PDF':'Bild'}} herunterladen</button>
 <small>{{zeit(n.zeit)}}</small>
 </article>
 </div>
 <form @submit.prevent="senden">
 <div v-if="frage" class="bezug"><BruchText :text="frage"/><button aria-label="Aufgabe entfernen" type="button" @click="frage=''">×</button></div>
 <button v-if="datei" type="button" @click="datei=undefined;dateiwahl!.value=''">{{datei.name}} ×</button>
 <div class="eingabe">
 <input ref="dateiwahl" hidden type="file" accept="image/png,image/jpeg,image/webp,application/pdf" @change="anhaengen">
 <button type="button" :disabled="wartet" title="Bild oder PDF bis 5 MB" aria-label="Anhang" @click="dateiwahl?.click()">＋</button>
 <textarea v-model="text" rows="2" maxlength="2000" placeholder="Nachricht schreiben …" aria-label="Nachricht" :disabled="wartet" @keydown.enter.exact.prevent="senden"/>
 <button class="senden" aria-label="Senden" :disabled="wartet||(!text.trim()&&!datei)">➤</button>
 </div>
 </form>
 </section>
 <p v-else class="leer">Wähle eine Unterhaltung.</p>
 </div>
 <p v-if="fehler" role="alert">{{fehler}}</p>
</dialog>
</Teleport>
</template>
<style scoped>
.postfach,.chat button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;font-weight:600}
.postfach,.chat header,.wahl,.eingabe,.liste button,.bezug{display:flex;align-items:center;gap:10px}
.postfach{padding:8px;white-space:nowrap;color:var(--farbe-text-leise)}
.postfach:hover,.chat button:hover{color:var(--farbe-akzent)}
.postfach b,.liste b,.chat .senden{background:var(--farbe-akzent);color:#102036;border-radius:50%;padding:3px 8px}
.chat{width:min(1100px,96vw);height:min(800px,92dvh);max-height:none;max-width:none;margin:auto;border:1px solid var(--farbe-rand);border-radius:18px;padding:0;background:var(--farbe-flaeche);color:var(--farbe-text);font-size:16px;box-shadow:0 20px 64px #0006}
.chat[open],aside,section{display:flex;flex-direction:column;min-height:0}
.chat::backdrop{background:#03091899}
.chat.seite{margin:0 0 0 auto;width:min(460px,100vw);height:100dvh;border-radius:16px 0 0 16px}
.seite::backdrop{background:#03091833}
.chat header{justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--farbe-rand);font-weight:700}
.chat strong,.chat>header button,.chat .zurueck{font-size:25px}
.chat button{padding:8px;border-radius:9px;overflow-wrap:anywhere}
.chat button:disabled{opacity:.5;cursor:default}
.spalten{display:flex;flex:1;min-height:0}
aside{width:33%;padding:14px;gap:12px;border-right:1px solid var(--farbe-rand)}
section{flex:1;min-width:0}
.liste,.verlauf{overflow:auto;flex:1;overscroll-behavior:contain}
.liste button{width:100%;text-align:left;padding:14px 10px}
.liste b{width:38px;line-height:32px;text-align:center;flex:none}
.liste span,.eingabe textarea,.wahl select{min-width:0;flex:1}
.chat small{display:block;color:var(--farbe-text-leise);font-weight:400;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.liste .aktiv,.ich{background:color-mix(in srgb,var(--farbe-akzent) 18%,var(--farbe-flaeche))}
.chat input[type=search],.chat textarea,.chat select,.bezug{border-radius:10px;border:1px solid var(--farbe-rand);padding:12px;background:#0d192d;color:white;font:inherit}
.chat label,.chat p{color:var(--farbe-text-leise);font-size:15px}
.chat p{margin:auto;padding:18px}
.chat p[role=alert]{color:#ffba99}
.verlauf{padding:18px}
article{background:var(--farbe-flaeche-hover);padding:12px 16px;border-radius:14px 14px 14px 3px;margin-bottom:12px;width:fit-content;max-width:86%;overflow-wrap:anywhere}
.text{white-space:pre-wrap}
article.ich{margin-left:auto;border-radius:14px 14px 3px 14px}
article small{text-align:right;margin-top:5px}
.bezug{max-height:24dvh;overflow:auto;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px;overflow-wrap:anywhere}
.chat article button,.chat section header button{color:var(--farbe-akzent);font-size:14px}
.chat section header span{margin-right:auto}
form{padding:12px;border-top:1px solid var(--farbe-rand)}
.chat textarea{resize:none}
.chat .senden,.eingabe button{font-size:22px;border-radius:10px;width:44px;height:44px}
.chat .senden:hover{color:#102036}
.zurueck,.seite .leer,.seite.offen aside{display:none}
.seite aside{width:100%}
.seite .zurueck{display:block}
@media(max-width:900px){.postfach span{display:none}}
@media(max-width:720px){
.chat{width:100vw;height:100dvh;border-radius:0}
aside{width:100%}
.offen aside,.leer{display:none}
.zurueck{display:block}
.chat header{padding:10px 14px}
.verlauf{padding:12px}
}
</style>
