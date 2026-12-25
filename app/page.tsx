import { MarketTape, MarketTerminal, BrandRibbon } from "./market-terminal";
import PreviewLesson from "./preview-lesson";

const tracks = [
  {icon:"capital",title:"Gestão de ativos e capital",desc:"Forex, commodities, índices, exposição, alavancagem e dimensionamento de posições.",tags:"Ativos · risco · capital"},
  {icon:"mind",title:"Psicologia do trader",desc:"Disciplina emocional, diário operacional, construção de rotina e avaliação de desempenho.",tags:"Processo · disciplina"},
  {icon:"macro",title:"Macroeconomia",desc:"Federal Reserve, juros, inflação, PIB, comércio internacional, sessões e leitura de dados econômicos.",tags:"Fed · ciclos · intermercados"},
  {icon:"chart",title:"Análise gráfica e Price Action",desc:"LTA, LTB, tendência, liquidez, BOS, CHoCH, FVG, order blocks e laboratórios de execução.",tags:"Estrutura · indicadores"},
  {icon:"indicator",title:"Indicadores técnicos",desc:"Médias exponenciais e aritméticas, RSI, MACD, Williams %R, ATR, VWAP e confluências.",tags:"EMA · SMA · osciladores"},
  {icon:"firms",title:"Corretoras e mesas proprietárias",desc:"Acesso ao mercado, custos, contas próprias, avaliações, regras de exposição, drawdown e saques.",tags:"Corretoras · prop firms"},
];
function TrackIcon({kind}:{kind:string}){
  // Simple CSS-built pictograms rather than external assets.
  return <span className={"academy-track-icon "+kind} aria-hidden="true"><i/><i/><i/></span>;
}
export default function Home(){
  return <main className="academy-home">
    <header className="academy-nav"><div className="academy-shell academy-nav-inner"><a href="/" className="academy-logo"><span className="academy-mark" aria-hidden="true"><i/><i/><i/></span><span>GAIN<span className="brand-accent">FOX</span><small>TRADING ACADEMY</small></span></a><nav aria-label="Navegação principal"><a href="#mercados">Mercados</a><a href="#programa">Formação</a><a href="#experimente">Aula grátis</a><a href="#metodo">Metodologia</a></nav><div className="academy-actions"><a className="academy-login" href="/login">Área do aluno</a><a href="/cadastro" className="academy-btn">Começar</a></div></div></header>
    <MarketTape/>
    <section className="academy-hero" id="mercados"><div className="academy-grid-glow" aria-hidden="true"/><div className="academy-shell academy-hero-inner"><div className="academy-hero-copy"><div className="academy-kicker"><span/> EDUCAÇÃO DE MERCADOS INTERNACIONAIS</div><h1>O mercado muda.<br/><em>Seu método evolui.</em></h1><p>Domine a leitura do mercado, compreenda o cenário global e desenvolva uma execução baseada em estrutura, disciplina e gestão de risco.</p><div className="academy-hero-actions"><a href="/cadastro" className="academy-btn academy-btn-lg">Acessar a plataforma</a><a href="#experimente" className="academy-btn-secondary">Experimentar aula grátis</a></div><div className="academy-principles"><span>Conhecimento aplicado</span><span>Leitura independente</span><span>Preservação de capital</span></div></div><MarketTerminal/></div></section>
    <BrandRibbon/>
    <section id="programa" className="academy-section"><div className="academy-shell"><div className="academy-section-heading"><div><div className="academy-kicker">PROGRAMA DE FORMAÇÃO</div><h2>Seis pilares. Uma visão de mercado.</h2></div><p>Aprenda por trilhas, conecte teoria à prática e evolua de forma estruturada.</p></div><div className="academy-tracks">{tracks.map(t=><article className="academy-track-card" key={t.title}><TrackIcon kind={t.icon}/><h3>{t.title}</h3><p>{t.desc}</p><span>{t.tags}</span></article>)}</div><a href="/login" className="academy-btn academy-btn-lg">Entrar na área do aluno</a></div></section>
    <PreviewLesson/>
    <section id="metodo" className="academy-method"><div className="academy-shell academy-method-inner"><div><div className="academy-kicker">A METODOLOGIA GAIN FOX</div><h2>Processo acima de previsão.</h2><p>Um gráfico não é uma promessa: é uma ferramenta de leitura. Construa cenários, teste suas hipóteses e defina o risco antes de executar.</p></div><div className="academy-method-list"><article><h3>Leia a estrutura</h3><p>Tendências, zonas, liquidez e deslocamento de preço.</p></article><article><h3>Valide o contexto</h3><p>Conecte macroeconomia, volatilidade e confirmações técnicas.</p></article><article><h3>Gerencie a exposição</h3><p>Planeje invalidação, tamanho de posição e custos.</p></article></div></div></section>
    <footer className="academy-footer"><div className="academy-shell"><div className="academy-footer-top"><a href="/" className="academy-logo">GAIN<span className="brand-accent">FOX</span></a><div><a href="/login">Área do aluno</a><a href="#programa">Formação</a></div></div><p>Conteúdo educacional. Operações financeiras envolvem risco e não há garantia de resultados. Os gráficos de mercado são informativos, não sinais de negociação.</p><small>© 2026 GAIN FOX · Educação, análise e gestão de risco</small></div></footer>
  </main>;
}
