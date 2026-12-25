"use client";
import {useEffect,useRef,useState} from "react";
export default function LessonAudio({text}:{text:string}){
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);const [state,setState]=useState<"idle"|"playing"|"paused">("idle");const [available,setAvailable]=useState(false);const [notice,setNotice]=useState("");
 useEffect(()=>{setAvailable("speechSynthesis" in window&&"SpeechSynthesisUtterance" in window);return()=>{if(utterance.current&&"speechSynthesis" in window){utterance.current.onend=null;utterance.current.onerror=null;window.speechSynthesis.cancel()}}},[]);
 function play(){
  if(!available)return; const synth=window.speechSynthesis;
  if(state==="paused"){synth.resume();setState("playing");return}
  synth.cancel();setNotice("");const u=new SpeechSynthesisUtterance(text);u.lang="pt-BR";u.rate=.91;const voices=synth.getVoices();const local=voices.filter(v=>v.lang.toLowerCase().startsWith("pt-br"));u.voice=local.find(v=>/daniel|antonio|antônio|male|felipe|mascul/i.test(v.name))??local[0]??null;
  u.onend=()=>{setState("idle");utterance.current=null};u.onerror=()=>{setState("idle");utterance.current=null;setNotice("Áudio interrompido ou voz indisponível. Tente novamente ou leia a aula.")};utterance.current=u;setState("playing");synth.speak(u);
 }
 function stop(){if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;}window.speechSynthesis.cancel();utterance.current=null;setState("idle")}
 return <section className="gt-audio"><div><h4>Audiobook da aula</h4><p>Narração por voz sintética em português do navegador.</p></div><div className="gt-actions"><button type="button" className="gt-button" onClick={play} disabled={!available||state==="playing"}>{state==="paused"?"▶ Retomar":"▶ Ouvir aula"}</button><button type="button" className="gt-button gt-secondary" disabled={state!=="playing"} onClick={()=>{window.speechSynthesis.pause();setState("paused")}}>Pausar</button><button type="button" className="gt-button gt-secondary" disabled={state==="idle"} onClick={stop}>Parar</button></div><small role="status">{!available?"Este navegador pode não oferecer síntese de voz. A aula continua disponível em texto.":notice|| (state==="playing"?"Reproduzindo…":state==="paused"?"Pausado.":"")}</small></section>
}
