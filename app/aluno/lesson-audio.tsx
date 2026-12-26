"use client";
import {useEffect,useRef,useState} from "react";

type Playback="idle"|"playing"|"paused";
type Preferences={voice:string;rate:number};
const key="gfox-audio-professor-v3";
const defaultRate=.9;
let currentPlayer:(()=>void)|null=null;

function isBrazilian(v:SpeechSynthesisVoice){
 return /^pt[-_]br$/i.test(v.lang)||/portugu[eê]s.+brasil|portuguese.+brazil/i.test(v.name);
}
function isNatural(v:SpeechSynthesisVoice){
 return /natural|neural|premium|enhanced|aprimorad|google|online|cloud|high quality/i.test(v.name)||!v.localService;
}
function score(v:SpeechSynthesisVoice){
 const male=/ant[oôó]nio|daniel|felipe|f[aá]bio|donato|thiago|tiago|ricardo|marcelo|male|masculin/i.test(v.name);
 return (isBrazilian(v)?500:0)+(isNatural(v)?120:0)+(male?75:0)+(v.default?4:0);
}
function portugueseVoices(){
 return window.speechSynthesis.getVoices().filter(v=>/^pt(?:[-_]|$)/i.test(v.lang)||isBrazilian(v)).sort((a,b)=>score(b)-score(a));
}
function readPreferences():Preferences{
 try{const p=JSON.parse(localStorage.getItem(key)||"{}");return {voice:typeof p.voice==="string"?p.voice:"auto",rate:[.82,.9,1,1.1].includes(p.rate)?p.rate:defaultRate}}catch{return {voice:"auto",rate:defaultRate}}
}
function spokenText(text:string){
 // Expand market terminology only for narration; classroom text is unchanged.
 return text
  .replace(/US\$\s*([\d.]+(?:,\d+)?)/g,"$1 dólares")
  .replace(/R\$\s*([\d.]+(?:,\d+)?)/g,"$1 reais")
  .replace(/\bXAU\s*\/\s*USD\b/gi,"ouro contra o dólar")
  .replace(/\bEUR\s*\/\s*USD\b/gi,"euro contra o dólar")
  .replace(/\bUSD\s*\/\s*JPY\b/gi,"dólar contra o iene")
  .replace(/\bGBP\s*\/\s*USD\b/gi,"libra contra o dólar")
  .replace(/\bS&P\s*500\b/gi,"ésse e pê quinhentos")
  .replace(/\bMT5\b/gi,"MetaTrader cinco")
  .replace(/\bMT4\b/gi,"MetaTrader quatro")
  .replace(/\bM1\b/g,"gráfico de um minuto")
  .replace(/\bM5\b/g,"gráfico de cinco minutos")
  .replace(/\bM15\b/g,"gráfico de quinze minutos")
  .replace(/\bRSI\b/g,"erre ésse i")
  .replace(/\bMACD\b/g,"eme a cê dê")
  .replace(/\bEMA\b/g,"média móvel exponencial")
  .replace(/\bNFP\b/g,"ene efe pê")
  .replace(/\bCPI\b/g,"cê pê i")
  .replace(/\bPCE\b/g,"pê cê é")
  .replace(/\bPMIs?\b/g,"pê eme i")
  .replace(/\bFVG\b/g,"fair value gap")
  .replace(/\bBOS\b/g,"break of structure")
  .replace(/\bCHoCH\b/gi,"mudança de caráter")
  .replace(/\bOPEP\+/g,"OPEP mais")
  .replace(/\bSL\b/g,"stop loss")
  .replace(/\bTP\b/g,"take profit")
  .replace(/\bHH\b/g,"topo mais alto")
  .replace(/\bHL\b/g,"fundo mais alto")
  .replace(/\bLH\b/g,"topo mais baixo")
  .replace(/\bLL\b/g,"fundo mais baixo")
  .replace(/\bWilliams\s*%R\b/gi,"Williams percent erre")
  .replace(/%/g," por cento")
  .replace(/×/g," vezes ").replace(/(?<=\d)–(?=\d)/g," a ").replace(/−/g," menos ").replace(/–/g,", ").replace(/→/g,", depois, ")
  .replace(/\s*·\s*/g,". ").replace(/\s*;\s*/g,"; ")
  .replace(/\.{2,}/g,". ").replace(/\s+/g," ").trim();
}
function passages(text:string){
 const sentences=spokenText(text).split(/(?<=[.!?])\s+/u).filter(Boolean);
 const pieces:string[]=[];
 // Keep coherent sentences together while avoiding long utterances that some browsers truncate.
 for(const sentence of sentences){
  if(sentence.length<=270){pieces.push(sentence);continue}
  let part="";
  for(const word of sentence.split(" ")){
   if(part&&part.length+word.length+1>230){pieces.push(part);part=word}else part=part?part+" "+word:word;
  }
  if(part)pieces.push(part);
 }
 return pieces;
}
function BrowserLessonAudio({text}:{text:string}){
 const [state,setState]=useState<Playback>("idle"),[available,setAvailable]=useState(false),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [prefs,setPrefs]=useState<Preferences>({voice:"auto",rate:defaultRate}),[notice,setNotice]=useState(""),[progress,setProgress]=useState({current:0,total:0}),[preview,setPreview]=useState(false);
 const utterance=useRef<SpeechSynthesisUtterance|null>(null),timer=useRef<number|null>(null),queue=useRef<string[]>([]),cursor=useRef(0),phase=useRef<Playback>("idle"),run=useRef(0);
 const stopRef=useRef<(()=>void)|null>(null),settings=useRef<Preferences>(prefs);
 function cancelTimer(){if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null}}
 function changeState(v:Playback){phase.current=v;setState(v)}
 function stop(update=true){
  run.current++;cancelTimer();
  if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;utterance.current=null}
  if(currentPlayer===stopRef.current&&"speechSynthesis" in window){window.speechSynthesis.cancel();currentPlayer=null}
  phase.current="idle";queue.current=[];cursor.current=0;
  if(update){setState("idle");setPreview(false);setProgress({current:0,total:0})}
 }
 useEffect(()=>{
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window))return;
  setAvailable(true);const initial=readPreferences();settings.current=initial;setPrefs(initial);
  const refresh=()=>setVoices(portugueseVoices());refresh();window.speechSynthesis.addEventListener("voiceschanged",refresh);
  return()=>{window.speechSynthesis.removeEventListener("voiceschanged",refresh);stop(false)}
  // Each audio control owns its own active browser session.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 function save(next:Preferences){
  settings.current=next;setPrefs(next);
  try{localStorage.setItem(key,JSON.stringify(next))}catch{}
 }
 function playNext(voiceId:number){
  if(voiceId!==run.current||phase.current!=="playing")return;
  cancelTimer();
  if(cursor.current>=queue.current.length){utterance.current=null;changeState("idle");setPreview(false);setNotice("Narração concluída.");if(currentPlayer===stopRef.current)currentPlayer=null;return}
  const synth=window.speechSynthesis;
  const selectedVoices=portugueseVoices();
  const configured=selectedVoices.find(v=>v.voiceURI===settings.current.voice);
  const v=configured??selectedVoices[0];
  const u=new SpeechSynthesisUtterance(queue.current[cursor.current]);u.lang=v?.lang||"pt-BR";u.voice=v??null;
  u.rate=settings.current.rate;u.pitch=.98;u.volume=.95;
  utterance.current=u;setProgress({current:cursor.current+1,total:queue.current.length});
  u.onend=()=>{
   if(voiceId!==run.current)return;
   utterance.current=null;cursor.current++;
   if(phase.current==="playing")timer.current=window.setTimeout(()=>playNext(voiceId),245)
  };
  u.onerror=e=>{
   if(voiceId!==run.current)return;
   if(e.error==="interrupted"||e.error==="canceled"){stop();return}
   stop();setNotice("A voz escolhida não pôde ser reproduzida. Escolha outra voz ou use o texto da aula.")
  };
  synth.speak(u);
 }
 function start(sample=false){
 document.querySelectorAll<HTMLAudioElement>("audio[data-narration]").forEach(a=>a.pause());
  if(!available)return;
  // A separate narration (e.g. the tutorial or a candle example) stops when another starts.
  if(currentPlayer)currentPlayer();
  stop();
  stopRef.current=()=>stop();currentPlayer=stopRef.current;
  const latest=readPreferences();settings.current=latest;setPrefs(latest);
  const content=sample?"Olá, seja bem-vindo à Gfoxtrader Academy. Você vai aprender a entender o mercado internacional, com calma, clareza e atenção à sua gestão de risco.":text;
  queue.current=passages(content);cursor.current=0;run.current++;
  if(!queue.current.length){stop();return}
  setNotice("");setPreview(sample);changeState("playing");
  window.speechSynthesis.cancel();playNext(run.current)
 }
 function play(){
  if(state!=="paused"){start();return}
  changeState("playing");if(utterance.current)window.speechSynthesis.resume();else playNext(run.current)
 }
 function pause(){
  if(state!=="playing")return;
  changeState("paused");cancelTimer();
  if(utterance.current)window.speechSynthesis.pause()
 }
 const selected=voices.find(v=>v.voiceURI===prefs.voice)??voices[0];
 const quality=selected?isNatural(selected)?"Voz natural / online disponível":"Voz do dispositivo":voices.length===0?"Buscando vozes em português":"Voz padrão";
 return <section className="gt-audio gt-professor-audio">
  <div><h4>Leitura integral · voz do dispositivo</h4><p>Leitura automática pelo navegador; a qualidade depende do aparelho.</p></div>
  <div className="gt-actions"><button type="button" className="gt-button" onClick={play} disabled={!available||state==="playing"}>{state==="paused"?"▶ Retomar":"▶ Ouvir aula"}</button><button type="button" className="gt-button gt-secondary" disabled={state!=="playing"} onClick={pause}>Pausar</button><button type="button" className="gt-button gt-secondary" disabled={state==="idle"} onClick={()=>stop()}>Parar</button></div>
  <div style={{display:"grid",width:"100%",gap:7}}>
   {state!=="idle"&&progress.total>0&&<div style={{display:"flex",gap:10,alignItems:"center"}}><progress aria-label="Progresso do áudio" max={progress.total} value={progress.current-1} style={{width:"100%",accentColor:"#9ed8ff"}}/><small style={{width:"auto",whiteSpace:"nowrap"}}>{progress.current}/{progress.total}</small></div>}
   <details style={{width:"100%",fontSize:13,color:"#c3d6ea"}}>
    <summary style={{cursor:"pointer",fontWeight:650}}>Personalizar voz e velocidade</summary>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginTop:10}}>
     <label style={{display:"grid",gap:5}}>Voz<select aria-label="Voz do professor" value={prefs.voice} disabled={state!=="idle"} onChange={e=>save({...prefs,voice:e.target.value})} style={{width:"100%",minWidth:0,background:"#1a2c3d",color:"#edf6ff",border:"1px solid #5c7996",borderRadius:7,padding:"9px 6px"}}><option value="auto">Automática · melhor voz disponível</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}{isNatural(v)?" · natural/online":""}</option>)}</select></label>
     <label style={{display:"grid",gap:5}}>Velocidade<select aria-label="Velocidade da narração" value={prefs.rate} disabled={state!=="idle"} onChange={e=>save({...prefs,rate:Number(e.target.value)})} style={{width:"100%",background:"#1a2c3d",color:"#edf6ff",border:"1px solid #5c7996",borderRadius:7,padding:"9px 6px"}}><option value={.82}>Mais suave · 0,82×</option><option value={.9}>Professor · 0,90×</option><option value={1}>Natural · 1×</option><option value={1.1}>Mais rápido · 1,10×</option></select></label>
    </div>
    <button type="button" className="gt-button gt-secondary" style={{marginTop:9,minHeight:36}} disabled={!available||state!=="idle"} onClick={()=>start(true)}>▶ Testar a voz</button>
    <small style={{marginTop:6}}>A voz selecionada é usada em todas as aulas neste dispositivo. As opções naturais dependem das vozes instaladas ou disponibilizadas pelo navegador.</small>
   </details>
  </div>
  <small role="status">{!available?"Este navegador não oferece síntese de voz. O conteúdo continua disponível em texto.":notice||(state==="playing"?(preview?"Testando a voz…":"Reproduzindo narração…"):state==="paused"?"Pausado.":quality+(selected?" · "+selected.name:""))}</small>
 </section>
}


export default function LessonAudio({text,lessonId}:{text:string;lessonId?:string}){
 const [failed,setFailed]=useState(false),[paused,setPaused]=useState(true);
 if(!lessonId)return <BrowserLessonAudio text={text}/>;
 return <div className="gt-lesson-audio-group">{!failed?<section className="gt-audio gt-recorded-audio"><div><span className="gt-kicker">Narração original · Gfoxtrader</span><h4>Resumo narrado da aula</h4><p>Voz masculina brasileira. Escute a introdução em estilo de documentário; a aula completa está abaixo.</p></div><audio controls preload="none" src={"/api/aula-audio/"+encodeURIComponent(lessonId)} data-narration="true" data-paused={paused} onPlay={()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();setPaused(false)}} onPause={()=>setPaused(true)} onEnded={()=>setPaused(true)} onError={()=>setFailed(true)}/></section>:<p className="gt-note">A gravação desta aula ainda não está disponível. Use a leitura integral abaixo.</p>}<details><summary>Leitura integral alternativa (voz do dispositivo)</summary><BrowserLessonAudio text={text}/></details></div>;
}
