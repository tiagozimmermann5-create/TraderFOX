import Link from "next/link";
import GlobalScenario from "./global-scenario";
import MotionSound, {RevealSections} from "./motion-sound";
import Brand from "./brand";
import MarketMotion, {HeroMotion} from "./market-motion";
const program=[
 ["01","Mercado internacional","Forex, índices, Bretton Woods e introdução ao MT5."],
 ["02","Macroeconomia","Juros, CPI, PCE, NFP, PIB, PMIs, geopolítica e petróleo."],
 ["03","Análise gráfica","Estrutura, BOS, CHoCH, FVG, liquidez e oferta e demanda."],
 ["04","Gestão de risco","Dimensionamento de lote, stop, gestão de capital e mesa proprietária."],
 ["05","Indicadores técnicos","RSI 14, Williams %R, MACD 14/26/9 e médias exponenciais."],
 ["06","Aulas avançadas","Larry Williams, Wyckoff, Fibonacci 50%, Dow e Elliott."],
];
export default function Home(){
 const whatsapp=(process.env.MENTOR_WHATSAPP??"").replace(/\D/g,"");
 const contact=/^\d{10,15}$/.test(whatsapp)?"https://wa.me/"+whatsapp+"?text="+encodeURIComponent("Olá! Gostaria de informações sobre a mentoria Gfoxtrader Academy."):null;
 return <main className="gt-site"><RevealSections/>
  <header className="gt-public-header"><div className="gt-container gt-nav"><Brand/><nav aria-label="Navegação principal"><a href="#mercados">Mercados</a><a href="#formacao">Formação</a><a href="#mentoria">Mentoria</a></nav><MotionSound/><Link href="/login" className="gt-button gt-secondary">Área do aluno <span>↗</span></Link></div></header>
  <section className="gt-hero gt-container gt-hero-cinema">
   <HeroMotion video={true}/>
   <div className="gt-hero-copy"><span className="gt-kicker">Mercado internacional · Forex</span>
    <h1>Aprenda a operar em <strong>mesas proprietárias.</strong></h1><p>Prepare-se para avaliações de prop firms nos mercados internacionais, com contas nominais de US$ 5 mil a US$ 200 mil.</p><p className="gt-hero-disclaimer">Os valores são referências de tamanho de conta; não são crédito pessoal, acesso garantido ou promessa de aprovação.</p>
    <blockquote>“O mais difícil é aceitar que as convicções estão erradas quando o mercado está em tendência.”</blockquote>
    <div className="gt-actions"><a className="gt-button" href="#mentoria">Conhecer a mentoria <span>↗</span></a><Link className="gt-button gt-secondary" href="/login">Acessar minhas aulas</Link></div>
   </div>

  </section>
  <div className="gt-container gt-motion-summary"><div><strong>28 aulas</strong><span>Formação técnica com áudio</span></div><div><strong>Laboratórios</strong><span>Aprendizado com gráficos</span></div><div><strong>Mentoria ao vivo</strong><span>Contato com seu mentor</span></div><div><strong>Certificado</strong><span>Após concluir as aulas</span></div></div>
  <section className="gt-container gt-capital-story gt-reveal"><div><span className="gt-kicker">Prop firms · mercados internacionais</span><h2>Do conhecimento à avaliação.</h2><p>Aprenda a analisar o contexto, entender as regras das mesas e controlar a exposição ao risco antes de buscar uma conta de avaliação.</p></div><div className="gt-capital-steps" aria-label="Exemplos de tamanhos nominais de contas">{[5,10,25,50,100,200].map((v,i)=><div key={v} style={{"--step":i,"--amount":Math.log(v/5+1)/Math.log(41)} as React.CSSProperties}><strong>US$ {v} mil</strong><i/></div>)}</div></section><div className="gt-container gt-reveal"><MarketMotion/></div>
  <GlobalScenario/>
  <section className="gt-section gt-container gt-reveal" id="formacao"><div className="gt-section-title"><div><span className="gt-kicker">Formação</span><h2>O que contém na mentoria</h2></div></div><div className="gt-program-grid">{program.map(([n,title,desc])=><article key={n} className="gt-program-card"><span className="gt-index">{n}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
  <section className="gt-section gt-container gt-reveal" id="mentoria"><div className="gt-price-card"><div><span className="gt-kicker">Gfoxtrader Academy</span><h2>Mentoria internacional</h2><p>Aprenda de forma autônoma a utilizar a plataforma, entender mesas proprietárias, gerenciar risco e interpretar indicadores macroeconômicos e gráficos. Acesso a planos de operação e calls educacionais, conforme programação da mentoria.</p><ul><li>Aulas com economista e analista, ao vivo</li><li>28 aulas com leitura em áudio e laboratórios animados</li><li>Gestão de mesa, gestão de risco e análise de mercado</li><li>Certificado de conclusão e relatório de aprendizagem</li></ul></div><div className="gt-price-side"><span>Investimento</span><strong>R$ 3.500</strong><p>O acesso à plataforma é liberado exclusivamente pelo mentor após a confirmação da aquisição da mentoria.</p>{contact?<a className="gt-button" href={contact} target="_blank" rel="noreferrer">Solicitar mentoria ↗</a>:<Link href="/cadastro" className="gt-button">Solicitar cadastro ↗</Link>}<Link className="gt-button gt-secondary" href="/indicacao">Cartão de indicação</Link></div></div></section>
  <footer className="gt-footer gt-container"><Brand/><p>Educação financeira. Operações alavancadas envolvem risco; não há garantia de retorno.</p><Link href="/indicacao">Indicação</Link></footer>
 </main>
}

