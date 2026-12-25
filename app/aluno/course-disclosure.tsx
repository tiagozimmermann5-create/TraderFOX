"use client";
import {useState,type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export function CourseModule({title,count,done,initialOpen=false,children}:{title:string;count:number;done:number;initialOpen?:boolean;children:ReactNode}){
 const [open,setOpen]=useState(initialOpen);
 return <details open={open} className="gf-module" onToggle={e=>setOpen(e.currentTarget.open)}><summary><span>{title}</span><small>{done}/{count} concluídas</small></summary>{open&&children}</details>
}
export function CourseLesson({title,id,userId,completed,children}:{title:string;id:string;userId:string;completed:boolean;children:ReactNode}){
 const [open,setOpen]=useState(false),[done,setDone]=useState(completed),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const router=useRouter();
 async function toggle(){
  setBusy(true);setError("");
  try{
   const db=createClient();
   const result=done?await db.from("gainfox_lesson_progress").delete().eq("student_id",userId).eq("lesson_id",id):await db.from("gainfox_lesson_progress").insert({student_id:userId,lesson_id:id});
   if(result.error)throw result.error;
   setDone(!done);router.refresh();
  }catch{setError("Não foi possível salvar. Tente novamente.")}finally{setBusy(false)}
 }
 return <details className="gf-lesson" onToggle={e=>setOpen(e.currentTarget.open)}><summary><span className={"lesson-status-dot"+(done?" complete":"")} aria-label={done?"Concluída":"Não concluída"}>{done?"✓":"○"}</span><h3>{title}</h3></summary>{open&&<><div className="gf-lesson-content">{children}</div><div className="lesson-complete-row"><button className={"btn"+(done?" secondary":"")} disabled={busy} onClick={()=>void toggle()}>{busy?"Salvando…":done?"✓ Concluída · desfazer":"Marcar aula como concluída"}</button><span role="status">{error|| (done?"Progresso salvo.":"Salve seu avanço ao terminar.")}</span></div></>}</details>
}

export function LessonSections({theory,graph,exercise,audio}:{theory:ReactNode;graph:ReactNode;exercise:ReactNode;audio?:ReactNode}){
 const [tab,setTab]=useState("theory");
 const tabs=[{id:"theory",name:"Explicação"},{id:"graph",name:"Gráfico & etapas"},{id:"exercise",name:"Exercício"},...(audio?[{id:"audio",name:"Áudio"}]:[])];
 return <div className="lesson-window"><nav aria-label="Etapas da aula" className="lesson-window-tabs">{tabs.map(t=><button type="button" key={t.id} aria-pressed={tab===t.id} onClick={()=>setTab(t.id)}>{t.name}</button>)}</nav><div className="lesson-window-content">{tab==="theory"?theory:tab==="graph"?graph:tab==="exercise"?exercise:audio}</div></div>;
}
