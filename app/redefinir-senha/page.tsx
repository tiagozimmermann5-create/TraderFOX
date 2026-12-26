"use client";
import Link from "next/link";
import Brand from "../brand";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
export default function Reset(){
 const [valid,setValid]=useState<boolean|null>(null),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[ok,setOk]=useState(false);
 useEffect(()=>{void createClient().auth.getUser().then(({data,error})=>setValid(!error&&!!data.user)).catch(()=>setValid(false))},[]);
 async function update(e:React.FormEvent){e.preventDefault();if(password!==confirm){setMessage("As senhas não coincidem.");return}if(password.length<10){setMessage("Escolha uma senha com pelo menos 10 caracteres.");return}setBusy(true);setMessage("");try{const client=createClient();const {error}=await client.auth.updateUser({password});if(error)throw error;await client.auth.signOut({scope:"global"});setOk(true);setPassword("");setConfirm("");setMessage("Senha atualizada. Entre novamente com sua nova senha.")}catch{setMessage("Não foi possível atualizar a senha. Solicite um novo link ou tente outra senha.")}finally{setBusy(false)}}
 return <main className="authwrap"><section className="authbox"><Brand/><h1>Definir nova senha</h1>{valid===null?<p>Validando sessão…</p>:!valid?<><p>O link não é válido ou a sessão expirou.</p><Link href="/recuperar-senha" className="btn">Solicitar novo link</Link></>:!ok?<form onSubmit={update}><label className="field">Nova senha<input type="password" autoComplete="new-password" minLength={10} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="field">Confirmar senha<input type="password" autoComplete="new-password" minLength={10} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button className="btn" style={{width:"100%"}} disabled={busy}>{busy?"Salvando…":"Salvar nova senha"}</button></form>:null}{message&&<p role="status" className="notice">{message}</p>}<p><Link href="/login">← Voltar ao login</Link></p></section></main>
}
