import { MarketTape, MarketTerminal, BrandRibbon } from "./market-terminal";
import PreviewLesson from "./preview-lesson";
import AcademyMenu from "./academy-menu";

import DiscountDemo from "./discount-demo";
const tracks = [
  {icon:"capital",title:"Gestão de ativos e capital",desc:"Forex, commodities, índices, exposição, alavancagem e dimensionamento de posições.",tags:"Ativos · risco · capital"},
  {icon:"mind",title:"Psicologia do trader",desc:"Disciplina emocional, diário operacional, construção de rotina e avaliação de desempenho.",tags:"Processo · disciplina"},
  {icon:"macro",title:"Macroeconomia",desc:"Federal Reserve, juros, inflação, PIB, comércio internacional, sessões e leitura de dados econômicos.",tags:"Fed · ciclos · intermercados"},
  {icon:"chart",title:"Análise gráfica e Price Action",desc:"LTA, LTB, tendência, liquidez, BOS, CHoCH, FVG, zonas de oferta e demanda, SMC, ICT, Elliott e laboratórios de execução.",tags:"Estrutura · indicadores"},
  {icon:"indicator",title:"Indicadores técnicos",desc:"Médias exponenciais e aritméticas, RSI, MACD, Williams %R, ATR, VWAP e confluências.",tags:"EMA · SMA · osciladores"},
  {icon:"firms",title:"Corretoras e mesas proprietárias",desc:"Acesso ao mercado, custos, contas próprias, avaliações, regras de exposição, drawdown e saques.",tags:"Corretoras · prop firms"},
];
function TrackIcon({kind}:{kind:string}){
  // Simple CSS-built pictograms rather than external assets.
  return <span className={"academy-track-icon "+kind} aria-hidden="true"><i/><i/><i/></span>;
}

const items=[{label:"Início",href:"/"},{label:"Mercados",href:"/?view=mercados"},{label:"Formação",href:"/?view=programa"},{label:"Aula grátis",href:"/?view=experimente"},{label:"Metodologia",href:"/?view=metodo"},{label:"Mentoria",href:"/?view=mentoria"},{label:"Descontos",href:"/?view=descontos"},{label:"Área do aluno",href:"/login"},{label:"Criar conta",href:"/cadastro"}];
export default async function Home({searchParams}:{searchParams:Promise<{view?:string}>}){
 const view=(await searchParams).view;
 return <main className="academy-home orbital-home">
 <header className="academy-nav"><div className="academy-shell academy-nav-inner"><a href="/" className="academy-logo"><span>G<span className="brand-accent">FOX</span><small>TRADING ACADEMY</small></span></a><AcademyMenu items={items}/></div></header>
 {!view||!items.some(item=>item.href==="/?view="+view)?<div className="academy-view"><section className="academy-section"><div className="academy-shell"><div className="academy-section-heading"><div><h1>GFOX Academy</h1><p>Aprenda a operar analisando o cenário correto.</p></div><a className="academy-btn" href="/login">Área do aluno</a></div><MarketTape/><MarketTerminal/><h2 style={{marginTop:40}}>Planos de mentoria</h2><div className="academy-tracks">{[{name:"GFOX Lounge",price:"R$ 1.000",desc:"Aulas com professor virtual."},{name:"GFOX Advanced",price:"R$ 2.500",desc:"Mentoria individual e acesso vitalício às aulas."},{name:"GFOX Intensive",price:"R$ 3.500",desc:"Mentoria individual, sala ao vivo, aulas vitalícias e acompanhamento para mesa de US$ 10 mil."}].map(p=><article key={p.name} className="academy-track-card"><h3>{p.name}</h3><h2>{p.price}</h2><p>{p.desc}</p><a className="academy-btn" href="/?view=mentoria">Saiba mais</a></article>)}</div><h2>Roleta da sorte</h2><DiscountDemo/></div></section></div>: <div className="academy-view"><div className="academy-shell academy-view-back"><a href="/">← Voltar ao início</a></div>
 {view==="mercados"&&<section className="academy-section"><div className="academy-shell"><h1>Mercados globais</h1><MarketTape/><MarketTerminal/><BrandRibbon/></div></section>}
 {view==="programa"&&<section className="academy-section"><div className="academy-shell"><div className="academy-section-heading"><div><h1>Formação</h1><p>Explore as seis trilhas de aprendizagem.</p></div></div><div className="academy-tracks">{tracks.map(t=><article className="academy-track-card" key={t.title}><TrackIcon kind={t.icon}/><h3>{t.title}</h3><p>{t.desc}</p><span>{t.tags}</span></article>)}</div><a href="/login" className="academy-btn academy-btn-lg">Entrar na área do aluno</a></div></section>}
 {view==="experimente"&&<PreviewLesson/>}
 {view==="mentoria"&&<section className="academy-section"><div className="academy-shell mentor-intro-panel"><img src="/images/fox.webp" alt="Mascote Fox, assistente da academia" width="180" height="180"/><div><h1>Mentoria Gain Fox</h1><p>Estude com o assistente Fox AI, entre em contato com seu mentor e envie suas operações para revisão técnica individual.</p><a className="academy-btn" href="/mentoria">Acessar sala do mentor</a></div></div></section>}
 {view==="metodo"&&<section className="academy-method"><div className="academy-shell academy-method-inner"><div><h1>Processo acima de previsão.</h1><p>Construa cenários, teste hipóteses e estabeleça seu risco antes de executar.</p></div><div className="academy-method-list"><article><h3>Leia a estrutura</h3><p>Tendências, zonas, liquidez e deslocamento de preço.</p></article><article><h3>Valide o contexto</h3><p>Conecte macroeconomia, volatilidade e confirmações técnicas.</p></article><article><h3>Gerencie a exposição</h3><p>Planeje invalidação, tamanho de posição e custos.</p></article></div></div></section>}
 {view==="descontos"&&<section className="academy-section"><div className="academy-shell"><h1>Descontos da mentoria</h1><DiscountDemo/></div></section>}
 </div>}
 <footer className="academy-footer orbital-footer"><div className="academy-shell"><small>© 2026 GFOX · Educação, análise e gestão de risco. Operações financeiras envolvem risco.</small></div></footer></main>;
}