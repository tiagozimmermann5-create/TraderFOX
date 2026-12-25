import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import MentorRoom from "./room";
import FoxAssistant from "./fox-assistant";
import type {FoxLesson} from "./fox-answer";
import AcademyMenu from "../academy-menu";
export const dynamic="force-dynamic";
export default async function Mentoria({searchParams}:{searchParams:Promise<{tab?:string}>}){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const {data:p}=await supabase.from("profiles").select("full_name,role,access_granted").eq("id",user.id).maybeSingle();
 if(!p || (!p.access_granted && p.role!=="admin"))redirect("/aluno");
 const admin=p.role==="admin";
 const requested=(await searchParams).tab;
 const ai=requested==="ai";
 const tab=requested==="trade"?"trade":"contato";
 const result=ai?await supabase.from("gainfox_technical_lessons_v2").select("id,title,module_title,summary,method").order("module_order",{ascending:true}).order("lesson_order",{ascending:true}):null;
 const lessons=(result?.data??[]) as FoxLesson[];
 const whatsapp=(process.env.MENTOR_WHATSAPP??"").replace(/\D/g,"");
 const audio=ai?await supabase.from("gainfox_lesson_audio").select("lesson_id"):null;
 const audioLessons=(audio?.data??[]).map(x=>x.lesson_id as string);
 return <main className="mentor-shell"><header className="mentor-header"><Link href={admin?"/admin":"/aluno"}>← {admin?"Painel administrativo":"Área do aluno"}</Link><AcademyMenu items={[{label:"Área do aluno",href:"/aluno"},{label:"Minhas aulas",href:"/aluno?view=curso"},{label:"Fox AI",href:"/mentoria?tab=ai"},{label:"Contato direto",href:"/mentoria"},{label:"Revisão de trades",href:"/mentoria?tab=trade"}]}/></header>
 <section className="mentor-intro"><div className="eyebrow">MENTORIA PRIVADA</div><h1>{admin?"Central de atendimento":"Sala do mentor"}</h1><p>{admin?"Acompanhe as conversas, responda aos alunos e analise os trades enviados.":"Converse diretamente com seu mentor ou envie uma operação para revisão técnica individual."}</p></section>
 {ai?<section className="mentor-grid"><div className="mentor-chat"><nav className="mentor-tabs" aria-label="Opções de atendimento"><Link className="mentor-tab-link" href="/mentoria">Contato direto</Link><Link className="mentor-tab-link" href="/mentoria?tab=trade">Consulta individual de trade</Link><Link className="mentor-tab-link active" aria-current="page" href="/mentoria?tab=ai">Fox AI</Link></nav><FoxAssistant lessons={lessons} whatsapp={whatsapp} audioLessons={audioLessons}/></div><aside className="mentor-guidance"><h3>Seu apoio nos estudos</h3><p>Use a Fox AI para revisar conceitos e encontrar aulas relacionadas. Se precisar de apoio humano, entre em contato com o mentor.</p>{result?.error&&<p role="status">As aulas não puderam ser consultadas neste momento. Algumas respostas básicas continuam disponíveis.</p>}<Link className="btn secondary" href="/aluno?view=curso">Acessar aulas</Link></aside></section>:<MentorRoom key={tab} userId={user.id} displayName={p.full_name||"Aluno"} admin={admin} initialKind={tab}/>}</main>;
}
