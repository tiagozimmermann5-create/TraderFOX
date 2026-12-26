"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import {duration} from "./study-hours";
import {playTransition} from "../motion-sound";
type Item={id:string;title:string;module:string;minutes:number;content:ReactNode};
export default function CourseNavigator({items,completedIds,userId,startId,showCertificate=true}:{items:Item[];completedIds:string[];userId:string;startId?:string;showCertificate?:boolean}){
 const router=useRouter();const explicit=items.findIndex(x=>x.id===startId);const first=items.findIndex(x=>!completedIds.includes(x.id));const [index,setIndex]=useState(explicit>=0?explicit:Math.max(0,first));const [completed,setCompleted]=useState(()=>new Set(completedIds));const [busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const swipe=useRef<{x:number;y:number}|null>(null),heading=useRef<HTMLHeadingElement>(null);
 const item=items[Math.min(index,Math.max(0,items.length-1))];
 useEffect(()=>{setCompleted(new Set(completedIds))},[completedIds]);
 useEffect(()=>{if(explicit>=0){setIndex(explicit);return}try{const saved=sessionStorage.getItem("gt-lesson-"+userId);const i=items.findIndex(x=>x.id===saved);if(i>=0)setIndex(i)}catch{}},[startId,userId]); 
 function move(i:number){if(busy||i<0||i>=items.length)return;playTransition();setIndex(i);setNotice("");try{sessionStorage.setItem("gt-lesson-"+userId,items[i].id)}catch{};requestAnimationFrame(()=>heading.current?.scrollIntoView({behavior:"smooth",block:"start"}))}
 async function finish(){
  if(!item||busy)return;if(completed.has(item.id)){if(index<items.length-1)move(index+1);return}
  setBusy(true);setNotice("");
  try{const db=createClient();const res=await db.from("gainfox_lesson_progress").insert({student_id:userId,lesson_id:item.id});if(res.error&&res.error.code!=="23505")throw res.error;
   setCompleted(old=>new Set([...old,item.id]));setNotice("Aula concluída. Progresso salvo.");router.refresh();
   if(index<items.length-1){playTransition();setIndex(index+1);try{sessionStorage.setItem("gt-lesson-"+userId,items[index+1].id)}catch{};requestAnimationFrame(()=>heading.current?.scrollIntoView({behavior:"smooth",block:"start"}))}
  }catch{setNotice("Não foi possível salvar seu progresso. Tente novamente.")}finally{setBusy(false)}
 }
 if(!item)return <p role="status">Nenhuma aula disponível no momento.</p>;
 function arrows(){
  return <div className="gt-lesson-navigation" aria-label="Navegar por uma, duas ou três aulas">
   <div className="gt-lesson-jumps"><button type="button" className="gt-button gt-secondary" title="Voltar três aulas" aria-label="Voltar três aulas" disabled={index<3||busy} onClick={()=>move(index-3)}>« 3</button><button type="button" className="gt-button gt-secondary" title="Voltar duas aulas" aria-label="Voltar duas aulas" disabled={index<2||busy} onClick={()=>move(index-2)}>« 2</button><button type="button" className="gt-button gt-secondary" disabled={index===0||busy} onClick={()=>move(index-1)}>← Anterior</button></div>
   <span className="gt-lesson-position">Aula {index+1} de {items.length}</span>
   <div className="gt-lesson-jumps"><button type="button" className="gt-button" disabled={index===items.length-1||busy} onClick={()=>move(index+1)}>Próxima →</button><button type="button" className="gt-button gt-secondary" title="Avançar duas aulas" aria-label="Avançar duas aulas" disabled={index+2>=items.length||busy} onClick={()=>move(index+2)}>2 »</button><button type="button" className="gt-button gt-secondary" title="Avançar três aulas" aria-label="Avançar três aulas" disabled={index+3>=items.length||busy} onClick={()=>move(index+3)}>3 »</button></div>
  </div>
 }
 return <section aria-label="Sequência de aulas" style={{minWidth:0}}>
 <div style={{background:"#1d2935",border:"1px solid #42586e",borderRadius:12,padding:16,marginBottom:16}}>
 <label style={{display:"grid",gap:8,fontSize:13,color:"#becfe0"}}>Escolha uma aula ou avance pelas setas<select value={item.id} disabled={busy} onChange={e=>move(items.findIndex(i=>i.id===e.target.value))} style={{width:"100%",background:"#253748",color:"#f0f6fc",border:"1px solid #557089",borderRadius:7,padding:10,font:"inherit"}}>{[...new Set(items.map(x=>x.module))].map(m=><optgroup key={m} label={m}>{items.map((x,i)=>x.module===m?<option key={x.id} value={x.id}>{completed.has(x.id)?"✓ ":""}{i+1}. {x.title}</option>:null)}</optgroup>)}</select></label>
 <div style={{marginTop:12}}>{arrows()}</div></div>
 <article key={item.id} className="gt-sequential-lesson" style={{background:"#1c2631",border:"1px solid #465a6c",borderRadius:14,padding:"clamp(12px, 3vw, 27px)",touchAction:"pan-y"}} onTouchStart={e=>{const t=e.target as HTMLElement;if(t.closest?.("input,select,button,a,summary,svg,iframe")){swipe.current=null;return}swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(!swipe.current)return;const dx=e.changedTouches[0].clientX-swipe.current.x,dy=e.changedTouches[0].clientY-swipe.current.y;swipe.current=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)move(index+(dx<0?1:-1))}} onTouchCancel={()=>{swipe.current=null}}>
 <span className="gt-kicker">{item.module}</span><h2 ref={heading} style={{fontSize:"clamp(23px,4vw,35px)",lineHeight:1.2,margin:"10px 0 16px",scrollMarginTop:20}}>{item.title}</h2>
 <small style={{display:"block",color:"#aabfd3",marginBottom:16}}>{completed.has(item.id)?"✓ Aula concluída":"Deslize para o lado ou use as setas para mudar de aula."} · Estudo estimado: {duration(item.minutes)}</small>
 {item.content}
 <div style={{borderTop:"1px solid #46596e",marginTop:18,paddingTop:18,display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}}><button type="button" className="gt-button" disabled={busy||(completed.has(item.id)&&index===items.length-1)} onClick={()=>void finish()}>{busy?"Salvando…":completed.has(item.id)?"✓ Concluída · próxima →":index===items.length-1?"Concluir última aula":"Concluir e avançar →"}</button>{showCertificate&&index===items.length-1&&<Link href="/aluno?view=certificado" className="gt-button gt-secondary">Certificado e relatório</Link>}<span role="status" style={{color:"#c8dce9",fontSize:13}}>{notice}</span></div>
 </article><div style={{marginTop:16}}>{arrows()}</div>
 </section>
}

