"use client";
import Link from "next/link";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type Kind="contato"|"trade";
type Msg={id:string;student_id:string;author_id:string;kind:Kind;sender_label:string;body:string;created_at:string};
export default function MentorRoom({userId,displayName,admin,initialKind}:{userId:string;displayName:string;admin:boolean;initialKind:Kind}){
 const db=useMemo(()=>createClient(),[]);
 const [kind,setKind]=useState<Kind>(initialKind),[rows,setRows]=useState<Msg[]>([]),[people,setPeople]=useState<Msg[]>([]),[student,setStudent]=useState(admin?"":userId),[body,setBody]=useState(""),[asset,setAsset]=useState("XAUUSD"),[side,setSide]=useState("Compra"),[tf,setTf]=useState("M5"),[entry,setEntry]=useState(""),[exit,setExit]=useState(""),[risk,setRisk]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[sent,setSent]=useState(""),[offset,setOffset]=useState(0);
 const loadPeople=useCallback(async()=>{
   if(!admin)return;
   // Only student-authored rows identify inbox owners; messages remain governed by RLS.
   const {data,error:e}=await db.from("gainfox_mentor_messages").select("id,student_id,author_id,kind,sender_label,body,created_at").order("created_at",{ascending:false}).range(offset,offset+499);
   if(e){setError("Não foi possível carregar a caixa de entrada.");return}
   setPeople((data||[]) as Msg[]);
 },[admin,db,offset]);
 const refresh=useCallback(async()=>{
   if(!student){setRows([]);setLoading(false);return}
   setLoading(true);
   const {data,error:e}=await db.from("gainfox_mentor_messages").select("id,student_id,author_id,kind,sender_label,body,created_at").eq("student_id",student).eq("kind",kind).order("created_at",{ascending:false}).order("id",{ascending:false}).limit(100);
   if(e)setError("Não foi possível carregar a conversa. Tente novamente.");
   else {setRows(((data||[]) as Msg[]).reverse());setError("");}
   setLoading(false);
 },[db,student,kind]);
 useEffect(()=>{void loadPeople()},[loadPeople]);
 useEffect(()=>{void refresh()},[refresh]);
 const inbox=Array.from(new Map(people.filter(m=>m.author_id===m.student_id).reverse().map(m=>[m.student_id,m])).values()).reverse();
 const send=async(e:React.FormEvent)=>{
   e.preventDefault(); if(!student||!body.trim()||busy)return;
   setBusy(true);setError("");setSent("");
   const text=kind==="trade"&&!admin?`Ativo: ${asset.trim()} | ${side} | ${tf}\nEntrada: ${entry||"não informada"} | Saída: ${exit||"não informada"} | Risco planejado: ${risk||"não informado"}\n\n${body.trim()}`:body.trim();
   if(text.length>4000){setError("A mensagem completa deve ter até 4.000 caracteres.");setBusy(false);return}
   const {error:e2}=await db.from("gainfox_mentor_messages").insert({student_id:student,author_id:userId,kind,sender_label:(admin?"Mentor":displayName).slice(0,100),body:text});
   setBusy(false);if(e2){setError("Não foi possível enviar a mensagem. Verifique seu acesso e tente novamente.");return}
   setBody("");setEntry("");setExit("");setRisk("");setSent("Mensagem enviada.");await refresh();await loadPeople();
 };
 return <section className={"mentor-grid"+(admin?" mentor-admin":"")}>
 {admin&&<aside className="mentor-inbox"><h2>Alunos</h2><button className="mentor-secondary" onClick={()=>void loadPeople()}>Atualizar caixa</button>{!inbox.length&&<p>Nenhuma conversa nesta página.</p>}{inbox.map(m=><button key={m.student_id} aria-pressed={student===m.student_id} onClick={()=>{setStudent(m.student_id);setKind(m.kind);setBody("");setSent("")}}><strong>{m.sender_label}</strong><small>{m.kind==="trade"?"Consulta de trade":"Mensagem"} · {new Date(m.created_at).toLocaleDateString("pt-BR")}</small></button>)}<div className="mentor-actions"><button disabled={!offset} onClick={()=>setOffset(Math.max(0,offset-500))}>Anterior</button><button disabled={people.length<500} onClick={()=>setOffset(offset+500)}>Mais</button></div></aside>}
 <div className="mentor-chat"><div className="mentor-tabs"><button aria-pressed={kind==="contato"} onClick={()=>{setKind("contato");setBody("");setSent("")}}>Contato direto</button><button aria-pressed={kind==="trade"} onClick={()=>{setKind("trade");setBody("");setSent("")}}>Consulta individual de trade</button><Link className="mentor-tab-link" href="/mentoria?tab=ai">Fox AI</Link></div>
 <div className="mentor-conversation"><div className="mentor-chathead"><div><h2>{kind==="trade"?"Revisão de operações":"Conversa privada"}</h2><small>Somente aluno e administração · últimas 100 mensagens</small></div><button type="button" className="mentor-secondary" onClick={()=>void refresh()}>Atualizar</button></div>
 {error&&<p role="alert" className="mentor-error">{error}</p>}
 {admin&&!student?<p className="mentor-empty">Selecione um aluno na caixa de entrada.</p>:loading?<p className="mentor-empty">Carregando conversa…</p>:rows.length===0?<p className="mentor-empty">Nenhuma mensagem nesta sala. Inicie uma conversa.</p>:<div className="mentor-messages">{rows.map(m=><article key={m.id} className={m.author_id===userId?"mine":""}><div><strong>{m.author_id===m.student_id?m.sender_label:"Mentor"}</strong><time>{new Date(m.created_at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})}</time></div><p>{m.body}</p></article>)}</div>}
 </div>
 {student&&<form onSubmit={send} className="mentor-form">{kind==="trade"&&!admin&&<><h3>Dados da operação</h3><div className="mentor-fields"><label>Ativo<input required maxLength={32} value={asset} onChange={e=>setAsset(e.target.value)}/></label><label>Direção<select value={side} onChange={e=>setSide(e.target.value)}><option>Compra</option><option>Venda</option></select></label><label>Tempo gráfico<select value={tf} onChange={e=>setTf(e.target.value)}>{["M1","M5","M15","M30","H1","H4","D1"].map(v=><option key={v}>{v}</option>)}</select></label><label>Entrada<input maxLength={40} value={entry} onChange={e=>setEntry(e.target.value)} placeholder="Preço"/></label><label>Saída<input maxLength={40} value={exit} onChange={e=>setExit(e.target.value)} placeholder="Preço"/></label><label>Risco planejado<input maxLength={80} value={risk} onChange={e=>setRisk(e.target.value)} placeholder="Stop, risco em % ou R"/></label></div></>}
 <label>{kind==="trade"&&!admin?"Contexto, motivo da entrada e dúvida":"Sua mensagem"}<textarea required rows={4} maxLength={kind==="trade"&&!admin?3600:4000} placeholder={kind==="trade"&&!admin?"Descreva a estrutura, as médias, a execução e o que deseja revisar.":"Escreva sua mensagem…"} value={body} onChange={e=>setBody(e.target.value)}/></label>
 <div className="mentor-actions"><span role="status">{sent||"A resposta fica registrada nesta sala. Não compartilhe senhas ou dados da conta."}</span><button className="btn" type="submit" disabled={busy||!body.trim()}>{busy?"Enviando…":kind==="trade"&&!admin?"Enviar para revisão":"Enviar mensagem"}</button></div></form>}
 </div><aside className="mentor-guidance"><h3>{kind==="trade"?"Como enviar um trade":"Como funciona"}</h3><ol>{(kind==="trade"?["Informe o ativo e o tempo gráfico.","Descreva a tese, a invalidação e a execução.","Acompanhe a resposta do mentor nesta sala."]:["Escreva sua dúvida.","O administrador acompanha pelo painel.","Volte à sala e atualize para consultar respostas."]).map(t=><li key={t}>{t}</li>)}</ol><p>Atendimento assíncrono, sem promessa de horário de resposta. A análise tem finalidade educacional e não constitui sinais, gestão de conta ou garantia de retorno.</p></aside>
 </section>
}
