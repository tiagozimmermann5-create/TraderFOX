"use client";
import {useState} from "react";
export default function GlobeHero(){
 const [focus,setFocus]=useState(false);
 return <section className="orbital-hero"><button type="button" className={"orbital-visual"+(focus?" orbital-focus":"")} aria-pressed={focus} aria-label={focus?"Voltar à órbita normal":"Aproximar o planeta Terra"} onClick={()=>setFocus(v=>!v)}><div className="orbital-drift"><img src="/images/earth.webp" alt="Planeta Terra iluminado em azul com gráficos de mercado em órbita" fetchPriority="high"/><div className="orbital-scanner" aria-hidden="true"/></div><span className="orbital-cue">{focus?"Toque para afastar":"Toque no planeta"}</span></button><div className="orbital-copy"><h1>Aprenda a operar <em>do jeito certo.</em></h1><p>Analisando o cenário correto.</p><span>Sua decisão vale dinheiro. Entenda o contexto.</span></div></section>;
}
