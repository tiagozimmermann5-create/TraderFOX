import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import MentorRoom from "./room";
export const dynamic="force-dynamic";
export default async function Mentoria({searchParams}:{searchParams:Promise<{tab?:string}>}){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const {data:p}=await supabase.from("profiles").select("full_name,role,access_granted").eq("id",user.id).maybeSingle();
 if(!p || (!p.access_granted && p.role!=="admin"))redirect("/aluno");
 const admin=p.role==="admin";
 const tab=(await searchParams).tab==="trade"?"trade":"contato";
 return <main className="mentor-shell"><header className="mentor-header"><Link href={admin?"/admin":"/aluno"}>← {admin?"Painel administrativo":"Área do aluno"}</Link><Link href="/" className="logo">GAIN<span>FOX</span></Link></header>
 <section className="mentor-intro"><div className="eyebrow">MENTORIA PRIVADA</div><h1>{admin?"Central de atendimento":"Sala do mentor"}</h1><p>{admin?"Acompanhe as conversas, responda aos alunos e analise os trades enviados.":"Converse diretamente com seu mentor ou envie uma operação para revisão técnica individual."}</p></section>
 <MentorRoom userId={user.id} displayName={p.full_name||"Aluno"} admin={admin} initialKind={tab}/></main>;
}
