"use client";

import {useEffect,useRef,useState} from "react";
import {playTransition} from "./motion-sound";

// An intentionally fictional price series for the public learning demonstration.
const close=[48,52,49,54,51,57,61,58,55,60,66,63,65,70,67,62,66,72,77,73,79,83,78,86,90,84,88,93,89,96];
const scenes=[
 {title:"Contexto",description:"Observe o preço em relação à sua média. A média suaviza as oscilações, mas não prevê o próximo movimento."},
 {title:"Estrutura",description:"Topos e fundos ajudam a visualizar a direção e os pontos de reação do preço."},
 {title:"Gestão de risco",description:"Uma região de invalidação ajuda a planejar o risco antes de decidir. O comportamento futuro continua incerto."},
];

export function HeroMotion({video=false}:{video?:boolean}){
 const ref=useRef<HTMLVideoElement>(null),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false),[ready,setReady]=useState(false),[reduced,setReduced]=useState(false);
 const [animate,setAnimate]=useState(true);
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  function update(){setReduced(media.matches);setAnimate(!media.matches);if(media.matches){ref.current?.pause();setPlaying(false)}else if(video&&!failed){ref.current?.play().catch(()=>{})}}
  update();media.addEventListener("change",update);
  return()=>media.removeEventListener("change",update);
 },[video,failed]);
 useEffect(()=>{if(!video||!ready||reduced)return;const el=ref.current;if(!el)return;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)el.pause();else if(animate)el.play().catch(()=>{})});observer.observe(el);return()=>observer.disconnect()},[video,ready,reduced,animate]);
 const hasVideo=video&&!failed;
 return <div className="gt-cinematic" data-motion={animate&&!reduced?"on":"off"}>
  <div className="gt-cinema-art" aria-hidden="true"><div className="gt-cinema-grid"/><div className="gt-cinema-shine"/><div className="gt-cinema-candles">{close.map((v,i)=>{const open=i?close[i-1]:46;return <i key={i} style={{left:`${i*100/(close.length-1)}%`,bottom:`${(Math.min(v,open)-26)*1.05}%`,height:`${Math.max(2,Math.abs(v-open))*1.8}%`,background:v>=open?"#a8d4f4":"#c97883",animationDelay:`${i*.1}s`}}/>})}</div></div>
  {hasVideo&&<video ref={ref} className={"gt-cinema-video"+(ready?" is-ready":"")} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} src="/videos/gfox-motion.mp4" poster="/videos/gfox-motion-poster.webp" onLoadedMetadata={()=>setReady(true)} onCanPlay={()=>setReady(true)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setPlaying(false);setFailed(true)}}/>}
  <div className="gt-cinema-mask" aria-hidden="true"/>
  <button type="button" className="gt-cinema-control" aria-label={hasVideo?(playing?"Pausar vídeo de fundo":"Reproduzir vídeo de fundo"):(animate&&!reduced?"Pausar animação de fundo":"Reproduzir animação de fundo")} onClick={()=>{if(hasVideo){const el=ref.current;if(!el)return;if(el.paused){setAnimate(true);el.play().catch(()=>{})}else{setAnimate(false);el.pause()}}else{setReduced(false);setAnimate(v=>reduced||!v)}}}>{hasVideo?(playing?"Ⅱ Pausar":"▶ Reproduzir"):(animate&&!reduced?"Ⅱ Pausar":"▶ Reproduzir")}</button>
 </div>
}

export default function MarketMotion(){
 const canvas=useRef<HTMLCanvasElement>(null),[scene,setScene]=useState(0),[running,setRunning]=useState(false),[visible,setVisible]=useState(close.length),[reduced,setReduced]=useState(false);
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const update=()=>{setReduced(media.matches);if(media.matches){setRunning(false);setVisible(close.length)}};update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 useEffect(()=>{if(!running||reduced)return;const timer=window.setInterval(()=>setVisible(v=>Math.min(close.length,v+1)),125);return()=>window.clearInterval(timer)},[running,reduced]);
 useEffect(()=>{if(visible>=close.length)setRunning(false)},[visible]);
 useEffect(()=>{
  const c=canvas.current;if(!c)return;
  function draw(){
   if(!c)return;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dpr=Math.min(2,window.devicePixelRatio||1);c.width=w*dpr;c.height=h*dpr;const ctx=c.getContext("2d");if(!ctx)return;ctx.scale(dpr,dpr);
   const pad=26,space=(w-pad*2)/(close.length-1),x=(i:number)=>pad+i*space,y=(v:number)=>h-pad-(v-33)/72*(h-pad*2);
   ctx.fillStyle="#111922";ctx.fillRect(0,0,w,h);
   ctx.strokeStyle="#a0b5c51b";ctx.lineWidth=1;for(let i=0;i<7;i++){const gy=pad+i*(h-pad*2)/6;ctx.beginPath();ctx.moveTo(pad,gy);ctx.lineTo(w-pad,gy);ctx.stroke()}for(let i=0;i<close.length;i+=4){ctx.beginPath();ctx.moveTo(x(i),pad);ctx.lineTo(x(i),h-pad);ctx.stroke()}
   if(scene===2){ctx.fillStyle="#bc737925";ctx.fillRect(x(13),y(66),w-pad-x(13),y(53)-y(66));ctx.strokeStyle="#e4a1a4";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x(13),y(60));ctx.lineTo(w-pad,y(60));ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#ffd1d1";ctx.font="11px Manrope, sans-serif";ctx.fillText("Região de invalidação",Math.min(x(13)+7,w-151),y(57));}
   for(let i=0;i<visible;i++){const v=close[i],o=i?close[i-1]:46;const high=Math.max(v,o)+2.1+(i%3),low=Math.min(v,o)-2-(i%2);const color=v>=o?"#8bd2ef":"#e4949b";ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x(i),y(high));ctx.lineTo(x(i),y(low));ctx.stroke();const bw=Math.max(3,Math.min(10,space*.55));ctx.fillRect(x(i)-bw/2,Math.min(y(o),y(v)),bw,Math.max(2,Math.abs(y(v)-y(o))))}
   if(scene===0){ctx.beginPath();ctx.strokeStyle="#f0ebca";ctx.lineWidth=2.3;for(let i=0;i<visible;i++){const vals=close.slice(Math.max(0,i-4),i+1);const avg=vals.reduce((a,b)=>a+b,0)/vals.length;if(i===0)ctx.moveTo(x(i),y(avg));else ctx.lineTo(x(i),y(avg))}ctx.stroke();ctx.fillStyle="#f0ebca";ctx.font="12px Manrope,sans-serif";ctx.fillText("Média móvel ilustrativa",pad,pad-6)}
   if(scene===1){ctx.strokeStyle="#b7e0ff";ctx.lineWidth=1.3;ctx.setLineDash([4,5]);const pivots=[2,8,15,22,25,28];ctx.beginPath();let started=false;for(const i of pivots){if(i>=visible)break;if(!started){ctx.moveTo(x(i),y(close[i]));started=true}else ctx.lineTo(x(i),y(close[i]))}ctx.stroke();ctx.setLineDash([]);for(const i of [8,15,25])if(i<visible){ctx.fillStyle="#e7f5ff";ctx.beginPath();ctx.arc(x(i),y(close[i]),3.4,0,Math.PI*2);ctx.fill();if(w>450){ctx.font="11px Manrope,sans-serif";ctx.fillText("Fundo",x(i)-12,y(close[i])+20)}}}
  }
  draw();const resize=new ResizeObserver(draw);resize.observe(c);return()=>resize.disconnect();
 },[scene,visible]);
 function play(){if(running){setRunning(false);return}if(reduced){setVisible(close.length);return}if(visible>=close.length)setVisible(1);playTransition();setRunning(true)}
 return <section className="gt-motion-lab" aria-label="Demonstração animada de análise gráfica">
  <div className="gt-motion-copy"><span className="gt-kicker">Aprendizado na prática</span><h2>Do contexto à decisão.</h2><p>Explore três formas de observar o mesmo gráfico. Os exemplos são hipotéticos e não representam cotações reais.</p><div className="gt-motion-tabs" role="group" aria-label="Escolha uma demonstração">{scenes.map((s,i)=><button key={s.title} type="button" onClick={()=>{playTransition();setScene(i);setRunning(false);setVisible(close.length)}} aria-pressed={i===scene}>{s.title}</button>)}</div><p className="gt-motion-caption" aria-live="polite">{scenes[scene].description}</p><button type="button" className="gt-button gt-secondary" onClick={play} disabled={reduced}>{running?"Ⅱ Pausar gráfico":"▶ Reproduzir exemplo"}</button>{reduced&&<small className="gt-motion-reduced">Modo de movimento reduzido ativo.</small>}</div>
  <div className="gt-motion-screen"><div className="gt-motion-screen-head"><span><i/> Gráfico ilustrativo</span><span>Simulação educacional</span></div><canvas ref={canvas} role="img" aria-label={"Evolução hipotética de velas japonesas. "+scenes[scene].description}/><div className="gt-motion-screen-foot"><span>Preço × tempo</span><div className="gt-motion-track"><i style={{width:`${visible/close.length*100}%`}}/></div><span>{Math.round(visible/close.length*100)}%</span></div></div>
 </section>
}
