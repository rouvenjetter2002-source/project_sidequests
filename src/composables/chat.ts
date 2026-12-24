import {ref,shallowRef} from 'vue'
import type {ChatAnsicht} from '../api'
export const chatAktiv=ref(false)
/** Beim Testen als Lehrperson: Die Chat-Knöpfe sind da, öffnen aber nur ein erklärendes Fenster (chatTest) */
export const chatProbe=ref(false)
export const chatTest=ref(false)
export const chatFrage=ref('')
/** Die Aufgabe mit dem Stand des Kindes (nur Aufgabenseite; Lernschritte schicken ein Bild) */
export const chatAnsicht=shallowRef<ChatAnsicht>()

import { onBeforeUnmount, watch, type Ref } from 'vue'
export const chatOffen=ref(false)
export const chatGesperrt=ref(false)
export const chatBild=shallowRef<Promise<File|undefined>>()
export function chatKontrolle(ansicht:Ref<string>) {
  watch(ansicht, a => { chatGesperrt.value=['kontrolle','kfragen','kfeedback'].includes(a) },{immediate:true,flush:'sync'})
  onBeforeUnmount(()=>{chatGesperrt.value=false})
}

/** Die Schrift der Seite als Daten: Ein Bild kann sonst keine Schriften laden und sähe anders aus */
let schriften:Promise<string>|undefined
async function schriftenLaden(){
  const teile:string[]=[]
  for(const blatt of document.styleSheets){
    let regeln:CSSRuleList
    try{regeln=blatt.cssRules}catch{continue}
    for(const r of regeln){
      if(!(r instanceof CSSFontFaceRule)||!r.cssText.includes('IBM Plex Sans'))continue
      const adresse=/url\("?([^")]+)"?\)/.exec(r.cssText)?.[1]
      if(!adresse)continue
      const blob=await(await fetch(new URL(adresse,blatt.href??location.href))).blob()
      const daten=await new Promise<string>((ok,fail)=>{const l=new FileReader();l.onerror=fail;l.onload=()=>ok(String(l.result));l.readAsDataURL(blob)})
      teile.push(r.cssText.replace(adresse,daten))
    }
  }
  return teile.join('')
}

// Nur den Lerninhalt kopieren. Keine Kopfzeile, fremden Ressourcen oder aktiven Elemente senden.
async function vorschau(el:HTMLElement):Promise<File|undefined>{
  const w=el.offsetWidth,h=el.offsetHeight
  if(!w||!h)return
  const kopie=el.cloneNode(true) as HTMLElement
  const ziele=[kopie,...kopie.querySelectorAll<HTMLElement>('*')]
  const bilder:Promise<void>[]=[]
  ;[el,...el.querySelectorAll<HTMLElement>('*')].forEach((quelle,i)=>{
    const ziel=ziele[i]!
    const stil=getComputedStyle(quelle)
    for(const attr of [...ziel.attributes]){
      if(/^on|^src|^href|^xlink|^style/i.test(attr.name))ziel.removeAttribute(attr.name)
    }
    for(const key of stil){
      const wert=stil.getPropertyValue(key)
      if(!wert.includes('url(')||wert.startsWith('url("#'))ziel.style.setProperty(key,wert)
    }
    ziel.style.animation='none'
    ziel.style.transition='none'
    if(quelle instanceof HTMLImageElement && quelle.currentSrc){
      const src=quelle.currentSrc
      if(new URL(src).origin===location.origin||src.startsWith('data:image/')){
        bilder.push(fetch(src).then(r=>r.blob()).then(blob=>new Promise<void>((ok,fail)=>{
          const reader=new FileReader()
          reader.onerror=fail
          reader.onload=()=>{ziel.setAttribute('src',String(reader.result));ok()}
          reader.readAsDataURL(blob)
        })))
      }
    }
  })
  kopie.querySelectorAll('script,iframe,object,embed,video,style,link').forEach(e=>e.remove())
  kopie.style.cssText+=';position:relative;inset:auto;margin:0;transform:none;zoom:1'
  await Promise.all(bilder)
  const schrift=document.createElement('style')
  schrift.textContent=await(schriften??=schriftenLaden()).catch(()=>'')
  kopie.prepend(schrift)
  const xml=new XMLSerializer().serializeToString(kopie)
  const bild=new Image()
  bild.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`)
  await bild.decode()
  const canvas=document.createElement('canvas'), rand=20, faktor=Math.min(2,2400/Math.max(w,h))
  canvas.width=(w+2*rand)*faktor
  canvas.height=(h+2*rand)*faktor
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#192941'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bild,rand*faktor,rand*faktor,w*faktor,h*faktor)
  const blob=await new Promise<Blob|null>(ok=>canvas.toBlob(ok,'image/png'))
  if(blob && blob.size<=5242880)return new File([blob],'Lernschritt.png',{type:blob.type})
}
export function fragen(titel:string,selector:string,ansicht?:ChatAnsicht){
  if(!chatAktiv.value||chatGesperrt.value)return
  /* Sehr grosse Aufgaben nimmt die Datenbank nicht an: dann wie früher ein Bild */
  chatAnsicht.value=ansicht&&JSON.stringify(ansicht).length<150000?JSON.parse(JSON.stringify(ansicht)) as ChatAnsicht:undefined
  const el=chatAnsicht.value?null:document.querySelector<HTMLElement>(selector)
  chatBild.value=el?vorschau(el).catch(()=>undefined):undefined
  chatFrage.value=titel.slice(0,1500)
}
