import Link from "next/link";
import {redirect} from "next/navigation";
import Brand from "@/app/brand";
import {createClient} from "@/lib/supabase/server";
import ReviewButton from "./review-button";
export const dynamic="force-dynamic";
type Student={id:string;full_name:string|null;email:string|null;access_granted:boolean;review_status:string};
export default async function Review({searchParams}:{searchParams:Promise<{student?:string;decision?:string}>}){
 const {student,decision}=await searchParams;
 if(!student||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(student)||!["approve","deny"].includes(decision||""))redirect("/admin");
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 const next="/admin/autorizar?student="+encodeURIComponent(student)+"&decision="+decision;
 if(!user)redirect("/login?next="+encodeURIComponent(next));
 const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
 if(profile?.role!=="admin")redirect("/aluno");
 const {data,error}=await db.rpc("admin_approval_students");
 const target=(data as Student[]|null)?.find(s=>s.id===student);
 const approve=decision==="approve";
 return <main className="authwrap"><section className="authbox"><Brand/><h1>{approve?"Autorizar acesso":"Recusar acesso"}</h1>{error||!target?<p>Não foi possível encontrar o pedido.</p>:<><p><strong>{target.full_name||"Aluno"}</strong></p><p>{target.email||"E-mail não informado"}</p>{target.access_granted?<p>Este aluno já possui acesso liberado.</p>:target.review_status==="refused"&&!approve?<p>Este pedido já foi recusado.</p>:<><p>{approve?"Confirme somente se o pagamento da mentoria foi verificado.":"O aluno continuará sem acesso às aulas."}</p><ReviewButton student={target.id} approve={approve}/></>}</>}<p><Link href="/admin">← Voltar ao painel</Link></p></section></main>;
}
