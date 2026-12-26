"use client";
import {useState} from "react";
import {MarketTape,MarketTerminal} from "./market-terminal";
import {playTransition} from "./motion-sound";
export default function GlobalScenario(){
 const [open,setOpen]=useState(false);
 return <section className="gt-section gt-container gt-reveal" id="mercados" aria-label="Cenário global">
  <div className="gt-global-intro"><div><span className="gt-kicker">Mercados globais</span><h2>Observar cenário global</h2><p>Acompanhe Forex, bolsas internacionais, commodities e juros em um só painel.</p><div className="gt-global-markets"><span>Europa</span><span>Ásia</span><span>Américas</span><span>Forex</span></div></div><button type="button" className="gt-button" aria-expanded={open} aria-controls="global-terminal" onClick={()=>{playTransition();setOpen(!open)}}>{open?"Ocultar gráficos ↑":"Explorar mercados ↘"}</button></div>
  {open&&<div id="global-terminal" className="gt-global-terminal"><div className="gt-section-title"><h3>Terminal de mercados</h3><a href="https://br.investing.com/economic-calendar" target="_blank" rel="noreferrer">Calendário econômico ↗</a></div><MarketTape/><MarketTerminal/></div>}
 </section>
}
