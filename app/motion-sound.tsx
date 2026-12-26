"use client";
import {useEffect,useRef,useState} from "react";
let player:HTMLAudioElement|null=null,enabled=false,last=0;
const key="gfox-transition-sound";
export function playTransition(){
 if(typeof window==="undefined"||!enabled||!player||Date.now()-last<1100||document.hidden||document.querySelector("audio[data-narration='true']:not([data-paused='true'])"))return;
 if("speechSynthesis" in window&&window.speechSynthesis.speaking)return;
 last=Date.now();player.currentTime=0;player.volume=.25;void player.play().catch(()=>{});
}
export default function MotionSound(){
 const [on,setOn]=useState(false);
 useEffect(()=>{
  player=new Audio("/audio/transition.mp3");player.preload="auto";
  try{enabled=localStorage.getItem(key)==="on"}catch{}setOn(enabled);
  return()=>{player?.pause();player=null;enabled=false};
 },[]);
 function toggle(){enabled=!enabled;setOn(enabled);try{localStorage.setItem(key,enabled?"on":"off")}catch{};if(enabled){last=0;playTransition()}else player?.pause()}
 return <button type="button" className="gt-sound-toggle" aria-pressed={on} onClick={toggle} aria-label={on?"Silenciar efeitos de transição":"Ativar efeitos de transição"}>{on?"♪ Efeitos ativos":"♪ Ativar som"}</button>
}
export function RevealSections(){
 const started=useRef(false);
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const nodes=document.querySelectorAll<HTMLElement>(".gt-reveal");
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const el=entry.target as HTMLElement;el.classList.add("gt-revealed");if(started.current)playTransition();observer.unobserve(el)}}),{threshold:.16});
  nodes.forEach(el=>observer.observe(el));const start=setTimeout(()=>{started.current=true},500);
  return()=>{clearTimeout(start);observer.disconnect()};
 },[]);
 return null
}
