"use client";
import Link from "next/link";
import Brand from "../brand";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function Recover(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[sent,setSent]=useState(false);
 useEffect(()=>{if(new URLSearchParams(window.location.search).has("erro"))setMessage("O link expirou ou foi aberto em outro navegador. Solicite um novo link e abra-o neste navegador.")},[]);
 async function send(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{
 const {error}=await createClient().auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/callback"});
 if(error)throw error;
 setSent(true);setMessage("Se houver uma conta com esse e-mail, você receberá um link de recuperação. Abra-o neste mesmo navegador e confira também a caixa de spam.");
 }catch{setMessage("Não foi possível processar o pedido agora. Aguarde alguns minutos e tente novamente.")}finally{setBusy(false)}}
 return <main className="authwrap"><section className="authbox"><Brand/><h1>Recuperar senha</h1><p>Informe o e-mail cadastrado para receber um link seguro de redefinição.</p><form onSubmit={send}><label className="field">E-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="btn" disabled={busy||sent} style={{width:"100%"}}>{busy?"Enviando…":sent?"Pedido registrado":"Enviar link de recuperação"}</button></form>{message&&<p role="status" className="notice">{message}</p>}<Link href="/login">← Voltar ao login</Link></section></main>
}
