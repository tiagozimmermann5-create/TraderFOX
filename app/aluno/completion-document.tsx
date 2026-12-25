"use client";
import Brand from "../brand";
import {duration} from "./study-hours";
type Module={title:string;done:number;total:number;minutes:number;completedMinutes:number;lessons:{title:string;minutes:number;done:boolean}[]};
export function CompletionDocument({student,done,total,ready,date,modules,minutes}:{student:string;done:number;total:number;ready:boolean;date?:string;modules:Module[];minutes:number}){
 const formatted=date?new Date(date).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"}):"";
 const recorded=modules.reduce((n,m)=>n+m.completedMinutes,0);
 function printDocument(kind:"certificate"|"report"){
  if(kind==="certificate"&&!ready)return;
  const root=document.documentElement;root.dataset.gfoxPrint=kind;
  window.addEventListener("afterprint",()=>{delete root.dataset.gfoxPrint},{once:true});
  window.print();
 }
 return <div className="gt-completion">
 <div className="gt-stats"><article><small>Aulas registradas</small><strong>{done}/{total}</strong><progress max={total} value={done}/><p>Carga planejada das aulas concluídas: {duration(recorded)}.</p></article><article><small>Carga horária total planejada</small><strong>{duration(minutes)}</strong><p>Tempo estimado de estudo com audiobooks, exemplos, exercícios e prática em demo.</p></article></div>
 <div className="gt-document-actions">
 <button className="gt-button" disabled={!ready} onClick={()=>printDocument("certificate")}>Salvar certificado Academy em PDF</button>
 <button className="gt-button gt-secondary" onClick={()=>printDocument("report")}>Salvar relatório em PDF</button>
 {!ready&&<small>Conclua as {Math.max(0,total-done)} aulas restantes para liberar o certificado oficial da Academy. O relatório de progresso já pode ser salvo.</small>}
 </div>
 <div id="gt-print-area">
 {ready&&<section className="gt-certificate gt-institutional-certificate"><Brand large/><p className="gt-kicker">Certificado de conclusão</p><h2>{student}</h2><p>Concluiu as {total} aulas do programa <strong>Gfoxtrader Academy — Mercado Internacional e Forex</strong>, abrangendo fundamentos, macroeconomia, análise gráfica, gestão de capital e indicadores técnicos e avançados.</p><div className="gt-certificate-highlight"><small>Carga horária estimada do programa</small><strong>{duration(minutes)}</strong></div><div className="gt-certificate-modules">{modules.map(m=><div key={m.title}><span>{m.title}</span><strong>{duration(m.minutes)}</strong></div>)}</div><p>Data de conclusão: {formatted}</p><div className="gt-certificate-sign">Gfoxtrader Academy <small>Formação educacional</small></div><small>Carga horária programada, não medição individual do tempo. Emitido por conclusão registrada. Não constitui licença profissional ou garantia de aptidão operacional e rentabilidade.</small></section>}
 <section className="gt-report"><Brand/><h2>Relatório de aprendizagem</h2><p>Aluno: <strong>{student}</strong> · {done} de {total} aulas concluídas.</p><p><strong>{duration(minutes)}</strong> de carga horária estimada do programa · {duration(recorded)} referentes a aulas concluídas.</p><div className="gt-report-table"><table><thead><tr><th>Módulo</th><th>Aulas</th><th>Carga estimada</th></tr></thead><tbody>{modules.map(m=><tr key={m.title}><td>{m.title}</td><td>{m.done}/{m.total}</td><td>{duration(m.minutes)}</td></tr>)}<tr><th>Total</th><th>{done}/{total}</th><th>{duration(minutes)}</th></tr></tbody></table></div>
 <h3>Detalhamento por aula</h3>{modules.map(m=><div className="gt-report-module" key={m.title}><h4>{m.title} · {duration(m.minutes)}</h4><table><thead><tr><th>Aula</th><th>Tempo estimado</th><th>Status</th></tr></thead><tbody>{m.lessons.map((l,i)=><tr key={i}><td>{l.title}</td><td>{duration(l.minutes)}</td><td>{l.done?"Concluída":"Pendente"}</td></tr>)}</tbody></table></div>)}
 <h3>Competências abordadas</h3><ul>{["Mercado internacional, plataformas MT4/MT5, índices, ouro e contratos;","Leitura de notícias, juros, inflação, commodities, BRICS e fluxos de capital;","Reconhecimento de estruturas, liquidez e cálculo de risco, pips, ticks e lotes;","Interpretação de RSI, Williams %R, MACD e EMA;","Análise de Wyckoff, Larry Williams, Fibonacci, Dow e Elliott."].map((t,i)=><li key={i}>{t}</li>)}</ul><p>{ready?"Próxima etapa: praticar execução, dimensionamento e disciplina em conta demonstrativa, com avaliação do mentor.":"Continue a formação e os exercícios antes de simular a execução."}</p><small>Relatório de conteúdo e conclusão autodeclarada. Carga estimada de estudo inclui leitura, acompanhamento das animações, exercícios e prática em demo; o ritmo real pode variar. Não é avaliação individual de capacidade em mercado real.</small></section>
 </div></div>
}
