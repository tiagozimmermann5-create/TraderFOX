"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {answerFox,type FoxLesson,type FoxAnswer} from "./fox-answer";
type Message={role:"student"|"fox";text:string;lesson?:string;lessonId?:string};
const welcome="Olá! Sou a Fox AI, assistente educacional da Gain Fox Academy. Pergunte sobre nossas aulas, indicadores, estrutura de mercado e Forex.";
const suggestions=["Quando o ouro tem mais volatilidade?","O que é Order Block?","Como funcionam as médias móveis?","O que é FVG?"];
export default function FoxAssistant({lessons,whatsapp}:{lessons:FoxLesson[];whatsapp:string}){
 const [messages,setMessages]=useState<Message[]>([{role:"fox",text:welcome}]);
 const [input,setInput]=useState("");
 const bottom=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(messages.length>1)bottom.current?.scrollIntoView({block:"nearest",behavior:"smooth"});},[messages]);
 const submit=(value:string)=>{const q=value.trim().slice(0,500);if(!q)return;const result:FoxAnswer=answerFox(q,lessons);setMessages(prev=>[...prev,{role:"student",text:q},{role:"fox",...result}].slice(-31) as Message[]);setInput("");};
 const url=/^\d{10,15}$/.test(whatsapp)?"https://wa.me/"+whatsapp+"?text="+encodeURIComponent("Olá, mentor! Sou aluno da Gain Fox Academy e gostaria de tirar uma dúvida."):"";
 return <div className="fox-ai"><div className="fox-ai-heading"><div className="fox-ai-avatar" aria-hidden="true">FX</div><div><h2>Fox AI — Assistente educacional</h2><p>Respostas automáticas por conteúdo das aulas · sem IA generativa</p></div><button type="button" className="mentor-secondary" onClick={()=>{setMessages([{role:"fox",text:welcome}]);setInput("")}}>Nova conversa</button></div>
 <div className="fox-ai-messages" role="log" aria-live="polite" aria-label="Conversa com Fox AI">{messages.map((m,i)=><article key={i} className={"fox-message "+m.role}><strong>{m.role==="fox"?"Fox AI":"Você"}</strong><p>{m.text}</p>{m.role==="fox"&&<>{m.lesson&&<Link href="/aluno#curso" className="fox-lesson">Aula relacionada: {m.lesson} →</Link>}<div className="fox-follow"><b>Você quer falar com o mentor?</b><span>Se tiver dúvidas sobre as aulas, pode me perguntar. Estarei à disposição!</span>{url?<a href={url} target="_blank" rel="noopener noreferrer" className="fox-wa">Falar com o mentor pelo WhatsApp ↗</a>:<Link href="/mentoria" className="fox-wa">Falar com o mentor na sala privada →</Link>}</div></>}</article>)}<div ref={bottom}/></div>
 <div className="fox-suggestions" aria-label="Sugestões de perguntas">{suggestions.map(q=><button type="button" key={q} onClick={()=>submit(q)}>{q}</button>)}</div>
 <form className="fox-ai-form" onSubmit={e=>{e.preventDefault();submit(input)}}><label htmlFor="fox-question">Sua dúvida</label><div><input id="fox-question" maxLength={500} value={input} onChange={e=>setInput(e.target.value)} placeholder="Digite sua pergunta sobre trading…" autoComplete="off"/><button type="submit" className="btn" disabled={!input.trim()}>Enviar</button></div><small>Conteúdo educacional, sem sinais ou garantia de rentabilidade. As perguntas não são salvas nem enviadas ao mentor automaticamente.</small></form></div>;
}
