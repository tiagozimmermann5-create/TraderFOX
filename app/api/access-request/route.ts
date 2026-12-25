import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c));
export async function POST(){
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user||!user.email||!user.email_confirmed_at)return NextResponse.json({status:"unauthorized"},{status:401});
 const key=process.env.RESEND_API_KEY, from=process.env.APPROVAL_FROM_EMAIL, to=process.env.ADMIN_APPROVAL_EMAIL;
 if(!key||!from||!to)return NextResponse.json({status:"pending"});
 const {data:profile}=await db.from("profiles").select("full_name,role,access_granted,access_review_status,approval_email_sent_at").eq("id",user.id).maybeSingle();
 if(!profile||profile.role!=="student"||profile.access_granted||profile.access_review_status!=="pending")return NextResponse.json({status:"pending"});
 if(profile.approval_email_sent_at)return NextResponse.json({status:"notified"});
 const {data:claimed,error}=await db.rpc("claim_access_email");
 if(error||!claimed)return NextResponse.json({status:"pending"});
 const link="https://trader-fox.vercel.app/admin/autorizar?student="+encodeURIComponent(user.id)+"&decision=";
 const name=profile.full_name||user.email;
 let sent=false;
 try{
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"gfox-access-"+user.id},body:JSON.stringify({from,to:[to],subject:"Gfoxtrader Academy · Novo pedido de acesso",text:"Novo aluno: "+name+" ("+user.email+"). Confirme o pagamento antes de aprovar. Sim: "+link+"approve\nNão: "+link+"deny\nOs links exigem login administrativo.",html:'<div style="font-family:Arial,sans-serif;max-width:560px;color:#182433"><h2>Gfoxtrader Academy</h2><h3>Novo pedido de acesso</h3><p>Aluno: '+escape(name)+'</p><p>E-mail: '+escape(user.email)+'</p><p>Confirme a aquisição da mentoria antes de aprovar.</p><p><a style="display:inline-block;background:#173d65;color:white;padding:12px 18px;border-radius:8px;text-decoration:none" href="'+escape(link+"approve")+'">Sim · Autorizar</a> &nbsp; <a style="display:inline-block;background:#e5e7eb;color:#182433;padding:12px 18px;border-radius:8px;text-decoration:none" href="'+escape(link+"deny")+'">Não · Recusar</a></p><p>Por segurança, entre na sua conta de administrador e confirme a decisão.</p></div>'}),signal:AbortSignal.timeout(12000)});
  sent=response.ok;
 }catch{sent=false;}
 await db.rpc("finish_access_email",{sent});
 return NextResponse.json({status:sent?"notified":"pending"});
}
