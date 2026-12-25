import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import MentorRoom from "./room";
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
 if(requested==="ai")redirect("/mentoria");
 const tab=requested==="trade"?"trade":"contato";
 const whatsapp=(process.env.MENTOR_WHATSAPP??"").replace(/\D/g,"");
 const whatsappLink=/^\d{10,15}$/.test(whatsapp)?"https://wa.me/"+whatsapp+"?text="+encodeURIComponent("Olá! Sou aluno da GFOX Academy e gostaria de falar com meu mentor."):"";
 return <main className="mentor-shell"><header className="mentor-header"><Link href={admin?"/admin":"/aluno"}>← {admin?"Painel administrativo":"Área do aluno"}</Link><AcademyMenu items={[{label:"Área do aluno",href:"/aluno"},{label:"Minhas aulas",href:"/aluno?view=curso"},{label:"Contato direto",href:"/mentoria"},{label:"Revisão de trades",href:"/mentoria?tab=trade"}]}/></header>
 <section className="mentor-intro"><div className="eyebrow">MENTORIA PRIVADA</div><h1>{admin?"Central de atendimento":"Sala do mentor"}</h1><p>{admin?"Acompanhe as conversas, responda aos alunos e analise os trades enviados.":"Converse diretamente com seu mentor ou envie uma operação para revisão técnica individual."}</p></section>
 {!admin&&whatsappLink&&<a className="btn secondary mentor-whatsapp" href={whatsappLink} target="_blank" rel="noopener noreferrer">Falar com o mentor no WhatsApp</a>}
 <MentorRoom key={tab} userId={user.id} displayName={p.full_name||"Aluno"} admin={admin} initialKind={tab}/></main>;
}
