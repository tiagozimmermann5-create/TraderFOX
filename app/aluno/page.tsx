import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";
import { MarketTape, MarketTerminal } from "../market-terminal";
import { LessonLab } from "./lesson-lab";
import LessonFigure from "./lesson-figure";
import { CourseModule, CourseLesson, LessonSections } from "./course-disclosure";
import AcademyMenu from "../academy-menu";


type Series = {name:string; values:number[]; color:string};
type MarketZone = {start:number;end:number;low:number;high:number;label:string;detail:string;color:string};
type MarketMarker = {at:number;price:number;detail:string};
type Graph = {
  kind:"line"|"macd"|"candles"|"bars"|"sessions"|"market"; title:string; note:string;
  series?:Series[]; min?:number; max?:number; labels?:[number,string][]|string[];
  levels?:[number,string][]; candles?:[number,number,number,number][]; values?:number[]; suffix?:string; decimals?:number; zones?:MarketZone[]; markers?:MarketMarker[];
};
type Lesson = {
  id:string; module_order:number; lesson_order:number; module_title:string; title:string;
  summary:string; method:string; example:string; graph:Graph|null; question:string; answer:string; rationale:[string,string][]|null;
};
export const dynamic = "force-dynamic";
const chartBg="#101b20", grid="#35464a", ink="#b5c5c6";
const styles=`
.gf-course{max-width:1600px;width:100%;margin:auto;padding:24px clamp(15px,3vw,50px) 56px;color:#e9efec;box-sizing:border-box}
.gf-course *{box-sizing:border-box}
.gf-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.gf-course h1{font-size:clamp(24px,5vw,38px);line-height:1.15;margin:20px 0 8px}
.gf-course p{line-height:1.65;max-width:80ch}
.gf-sub{color:#b5c5c6;margin-top:0}
.gf-module{border:1px solid #33464a;border-radius:14px;background:#132125;margin:16px 0;overflow:hidden}
.gf-module>summary{padding:18px 20px;display:flex;gap:12px;align-items:center;cursor:pointer;font-weight:700;list-style:none}
.gf-module>summary::-webkit-details-marker{display:none}.gf-module>summary:after{content:'+';margin-left:auto;font-size:24px;color:#3dd6a2}.gf-module[open]>summary:after{content:'−'}
.gf-module>summary small{font-size:12px;color:#9bb4b6;white-space:nowrap}
.gf-lesson{padding:0 20px;border-top:1px solid #33464a}
.gf-lesson>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:18px 0}
.gf-lesson>summary::-webkit-details-marker{display:none}
.gf-lesson>summary:after{content:'+';color:#3dd6a2;margin-left:auto;font-size:20px}
.gf-lesson[open]>summary:after{content:'−'}
.gf-lesson>summary h3{margin:0}
.gf-lesson-body{padding:0 0 20px}
.gf-rationale{margin:14px 0;overflow:hidden;border:1px solid #35464a;border-radius:8px}
.gf-rationale h4{margin:0;background:#1d3337;padding:12px 14px;font-size:15px}
.gf-rationale dl{margin:0}
.gf-rationale-row{display:grid;grid-template-columns:minmax(95px,1fr) minmax(0,2fr);gap:12px;padding:10px 14px;border-top:1px solid #35464a;align-items:start;font-size:14px}
.gf-rationale-row dt{font-weight:700;color:#81e2bd;overflow-wrap:anywhere}
.gf-rationale-row dd{margin:0;line-height:1.55;overflow-wrap:anywhere}

.gf-lesson h3{font-size:clamp(19px,3vw,22px);margin:0 0 8px;line-height:1.3;color:#f4f6f1}
.gf-lesson p{margin:8px 0;font-size:15px;line-height:1.65}
.gf-example{border-left:3px solid #e7ba65;background:#1b2a2e;padding:12px 15px;border-radius:0 8px 8px 0;margin:12px 0}
.gf-visual{border:1px solid #39635c;border-radius:10px;margin:14px 0;background:#122825;overflow:hidden}
.gf-visual>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;padding:14px 16px;list-style:none;font-size:15px;font-weight:700;color:#a8f3d3}
.gf-visual>summary::-webkit-details-marker{display:none}.gf-visual>summary:after{content:'▸';font-size:18px}.gf-visual[open]>summary:after{content:'▾'}
.gf-visual>summary:focus-visible{outline:2px solid #81e2bd;outline-offset:-3px}
.gf-visual .gf-chart{margin:0;border:0;border-radius:0}
.gf-market-key{display:grid;gap:8px;margin:12px 0 4px;padding:0;list-style:none}
.gf-market-key li{display:flex;gap:8px;align-items:flex-start;line-height:1.5;font-size:13px;margin:0}
.gf-market-key b{background:#e9efec;color:#132125;border-radius:50%;flex:0 0 20px;width:20px;height:20px;display:grid;place-items:center;font-size:12px}
.gf-zone-key{display:grid;gap:6px;font-size:13px;margin:7px 0;line-height:1.5}
.gf-zone-key span{display:flex;gap:8px;align-items:flex-start}
.gf-zone-key i{flex:0 0 12px;width:12px;height:12px;margin-top:4px;border-radius:2px}
.gf-chart{margin:14px 0;background:#101b20;border:1px solid #35464a;border-radius:12px;padding:12px;overflow:hidden}
.gf-chart figcaption{font-size:15px;font-weight:700;margin:0 0 6px}
.gf-chart svg{display:block;width:100%;height:auto;max-width:1000px;margin:auto}
.gf-chart small{font-size:12px;color:#b5c5c6;display:block;line-height:1.5;margin:8px 0 0}
.gf-legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12px;margin:8px 0;color:#d9e4df}
.gf-legend span{display:flex;gap:6px;align-items:center}.gf-legend i{width:10px;height:10px;border-radius:2px}
.gf-quiz{padding:12px 14px;background:#0f1b1e;border:1px solid #35464a;border-radius:8px;margin:12px 0 0}
.gf-quiz summary{color:#81e2bd;cursor:pointer;font-size:14px;font-weight:600}
.gf-quiz p{color:#e5f1eb;margin-bottom:0}
.gf-sources{padding:16px 0;color:#a9bcba;font-size:13px}.gf-sources a{color:#88e2c1;overflow-wrap:anywhere}
.gf-sources li{margin:6px 0}
@media(max-width:480px){.gf-course{padding:16px 10px 38px}.gf-lesson{padding:0 12px}.gf-rationale-row{grid-template-columns:minmax(75px,1fr) minmax(0,2fr);padding:10px;gap:8px}.gf-module>summary{padding:15px 12px}.gf-module>summary small{display:none}.gf-chart{padding:6px}}
`;



function Course({lessons,audioIds,completed,userId,track,q=""}:{lessons:Lesson[];audioIds:Set<string>;completed:Set<string>;userId:string;track?:string;q?:string}) {
  const groups=Array.from(new Set(lessons.map(l=>l.module_order)));
  const tracks=[
    {id:"capital",title:"Gestão de Ativos e Capital",description:"Ativos internacionais, dimensionamento, risco e preservação de capital.",modules:[2,7]},
    {id:"psicologia",title:"Psicologia do Trader",description:"Disciplina, gestão emocional, diário e avaliação.",modules:[10]},
    {id:"macro",title:"Macroeconomia",description:"Sessões, volatilidade, Federal Reserve, juros, PIB e relações internacionais.",modules:[3,6]},
    {id:"grafico",title:"Análise Gráfica e Price Action",description:"Estrutura, LTA, LTB, Elliott, Dow, Supply & Demand, SMC, ICT e execução técnica.",modules:[4,9]},
    {id:"indicadores",title:"Indicadores Técnicos",description:"EMA, SMA, RSI, MACD, Williams %R, ATR, VWAP e confluências.",modules:[5]},
    {id:"corretoras",title:"Corretoras e Mesas Proprietárias",description:"Introdução ao day trade, mercados brasileiro e internacional, custos, contas e regras de mesas.",modules:[1,8]},
  ];
  const assigned=new Set(tracks.flatMap(t=>t.modules));
  const other=groups.filter(n=>!assigned.has(n));
  if(other.length)tracks.push({id:"outros",title:"Conteúdo complementar",description:"Outros módulos da plataforma.",modules:other});
  const shown=tracks.filter(t=>lessons.some(l=>t.modules.includes(l.module_order)));
  const selected=shown.find(t=>t.id===track);
  if(!selected)return <section className="track-browser"><p className="gf-sub">Escolha sua trilha para abrir os módulos em uma nova tela.</p><div className="track-browser-grid">{shown.map(t=><Link href={"/aluno?view=curso&track="+t.id} key={t.id} className="academy-track-card"><h3>{t.title}</h3><p>{t.description}</p><span>{lessons.filter(l=>t.modules.includes(l.module_order)&&completed.has(l.id)).length} de {lessons.filter(l=>t.modules.includes(l.module_order)).length} aulas concluídas · Abrir trilha →</span></Link>)}</div></section>;
  const trackLessons=lessons.filter(l=>selected.modules.includes(l.module_order));
  const normalize=(value:string)=>value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const term=normalize(q.trim()).slice(0,120);
  const filtered=term?trackLessons.filter(l=>normalize(l.title+" "+l.module_title).includes(term)):trackLessons;
  const trackDone=trackLessons.filter(l=>completed.has(l.id)).length;
  return <div>
    <Link href="/aluno?view=curso" className="track-back">← Todas as trilhas</Link>
    <div className="course-track-progress"><div><strong>{trackDone} de {trackLessons.length} aulas concluídas</strong><progress value={trackDone} max={Math.max(1,trackLessons.length)} aria-label="Progresso desta trilha"/></div><span>{new Set(trackLessons.map(l=>l.module_order)).size} módulos</span></div>
    <form className="course-search" action="/aluno" method="get"><input type="hidden" name="view" value="curso"/><input type="hidden" name="track" value={selected.id}/><label htmlFor="lesson-query">Buscar aula</label><div><input id="lesson-query" name="q" defaultValue={q} maxLength={120} placeholder="Ex.: médias, tendência, RSI"/><button className="btn" type="submit">Buscar</button>{term&&<Link href={"/aluno?view=curso&track="+selected.id} className="btn secondary">Limpar</Link>}</div></form>
    {term&&<p className="gf-sub" role="status">{filtered.length} aulas encontradas.</p>}
    {[selected].map(t=><section className="gf-track-section" key={t.id} id={t.id}><h2>{t.title}</h2><p className="gf-sub">{t.description}</p>
    {t.modules.filter(n=>filtered.some(l=>l.module_order===n)).map(order=>{
      const group=filtered.filter(l=>l.module_order===order);
      return <CourseModule key={order+"-"+term} title={group[0].module_title} count={group.length} done={group.filter(l=>completed.has(l.id)).length} initialOpen={Boolean(term)}>
        {group.map(l=><CourseLesson key={l.id} id={l.id} title={l.title} userId={userId} completed={completed.has(l.id)}>
          <div className="gf-lesson-body"><div className="lesson-teacher"><img src="/images/fox.webp" alt="" width="56" height="56"/><span>Professor GFOX</span></div><LessonSections theory={<><p><strong>O que é:</strong> {l.summary}</p><p><strong>Como interpretar:</strong> {l.method}</p>
          {Array.isArray(l.rationale)&&l.rationale.length>0&&<section className="gf-rationale"><h4>Racional de interpretação</h4><dl>{l.rationale.map(([label,meaning],index)=><div className="gf-rationale-row" key={index}><dt>{label}</dt><dd>{meaning}</dd></div>)}</dl></section>}
          <div className="gf-example"><p><strong>Na prática:</strong> {l.example}</p></div></>} audio={audioIds.has(l.id)?<section className="gf-recorded-audio"><h4>Ouvir narração da aula e análise gráfica</h4><p>Voz de apoio didático em português. Acompanhe o exemplo escrito e a animação ao mesmo tempo. {["gf-v2-04-06","gf-v2-04-07","gf-v2-04-08","gf-v2-05-04","gf-v2-04-01"].includes(l.id)&&"Gravação original — consulte também os exemplos e explicações atualizados abaixo."}</p><audio controls preload="none" src={"/api/aula-audio/"+l.id}>Seu navegador não oferece reprodução de áudio.</audio></section>:undefined} graph={<><LessonLab id={l.id} title={l.title} moduleOrder={l.module_order}/>
          {l.graph&&<details className="gf-visual" open><summary>Exemplo no gráfico — clique para recolher</summary><LessonFigure g={l.graph}/></details>}{!l.graph&&l.module_order!==4&&l.module_order!==9&&<p className="gf-sub">Quando disponível, o laboratório da aula é exibido acima. Revise também a explicação e o exercício.</p>}</>} exercise={<details className="gf-quiz"><summary>Teste rápido: {l.question}</summary><p>{l.answer}</p></details>}/>
        </div></CourseLesson>)}
      </CourseModule>;
    })}</section>)}
    <p className="gf-sub">Exemplos educacionais, não são sinais nem recomendações individuais. CFD e Forex alavancados podem causar perdas. Preços, amplitudes, contratos de CFD e gráficos de exemplo são hipotéticos, salvo indicação expressa em contrário. Consulte as especificações atuais do seu símbolo e os termos vigentes da sua mesa.</p>
    <details className="gf-sources"><summary>Referências para aprofundamento</summary><ul>
      <li><a href="https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/dirpf/p-r-irpf-2026-v1-00-2026-04-23.pdf" target="_blank" rel="noopener noreferrer">Receita Federal — IRPF 2026, day trade e renda variável</a></li>
      <li><a href="https://www.gov.br/fazenda/pt-br/acesso-a-informacao/perguntas-frequentes/tributacao-offshore/perguntas-e-respostas-offshores-in-rfb-2-180-22-05-24.pdf" target="_blank" rel="noopener noreferrer">Receita Federal — aplicações financeiras no exterior</a></li>
      <li><a href="https://www.b3.com.br/pt_br/noticias/calendario-de-negociacao-da-b3-confira-o-funcionamento-da-bolsa-em-2026.htm" target="_blank" rel="noopener noreferrer">B3 — calendário de negociação</a></li>
      <li><a href="https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/overview" target="_blank" rel="noopener noreferrer">Fidelity — guia de indicadores técnicos</a></li>
      <li><a href="https://www.ecb.europa.eu/euro/intro/html/index.en.html" target="_blank" rel="noopener noreferrer">BCE — introdução do euro</a></li>
      <li><a href="https://indexes.nasdaq.com/Index/Overview/NDX" target="_blank" rel="noopener noreferrer">Nasdaq — Nasdaq-100</a></li>
      <li><a href="https://www.spglobal.com/spdji/en/indices/equity/dow-jones-industrial-average/" target="_blank" rel="noopener noreferrer">S&amp;P DJI — Dow Jones</a></li>
      <li><a href="https://stoxx.com/index/dax/" target="_blank" rel="noopener noreferrer">STOXX — DAX 40</a></li>
      <li><a href="https://www.cashmarket.deutsche-boerse.com/cash-en/trading/trading-calendar-and-trading-hours" target="_blank" rel="noopener noreferrer">Deutsche Börse — sessões da Xetra</a></li>
      <li><a href="https://www.snb.ch/en/the-snb/mandates-goals/monetary-policy" target="_blank" rel="noopener noreferrer">SNB — política monetária suíça</a></li>
      <li><a href="https://www.metatrader5.com/pt/terminal/help/trading/market_watch" target="_blank" rel="noopener noreferrer">MetaTrader 5 — especificação de símbolos</a></li>
      <li><a href="https://www.federalreserve.gov/monetarypolicy/fomc.htm" target="_blank" rel="noopener noreferrer">Federal Reserve — FOMC</a></li>
      <li><a href="https://www.bls.gov/" target="_blank" rel="noopener noreferrer">BLS — emprego e inflação nos EUA</a></li>
      <li><a href="https://www.bls.gov/schedule/2027/01_sched_list.htm" target="_blank" rel="noopener noreferrer">BLS — calendário de janeiro de 2027</a></li>
      <li><a href="https://www.bea.gov/news/schedule/next-year" target="_blank" rel="noopener noreferrer">BEA — calendário do PIB e PCE</a></li>
      <li><a href="https://www.bea.gov/data/personal-consumption-expenditures-price-index" target="_blank" rel="noopener noreferrer">BEA — índice PCE</a></li>
      <li><a href="https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm" target="_blank" rel="noopener noreferrer">Fed — calendário FOMC</a></li>
      <li><a href="https://www.federalreserve.gov/faqs/money_12856.htm" target="_blank" rel="noopener noreferrer">Fed — transmissão da política monetária</a></li>
      <li><a href="https://www.cboe.com/tradable_products/vix/faqs" target="_blank" rel="noopener noreferrer">Cboe — metodologia e interpretação do VIX</a></li>
      <li><a href="https://www.spglobal.com/spdji/en/methodology/article/sp-us-indices-methodology/" target="_blank" rel="noopener noreferrer">S&P DJI — metodologia do S&P 500</a></li>
    </ul></details>
  </div>;
}

export default async function AlunoPage({searchParams}:{searchParams:Promise<{view?:string;track?:string;q?:string}>}) {
  const {view,track,q}=await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, access_granted, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return (
      <main className="authwrap">
        <section className="authbox">
          <a className="logo" href="/">G<span>FOX</span></a>
          <h1>Quase lá!</h1>
          <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>
            Sua conta foi autenticada, mas a configuração inicial do perfil ainda precisa ser concluída.
            Entre em contato com o suporte da GFOX.
          </p>
          <Link href="/" style={{ color: "var(--green)" }}>Voltar ao início</Link>
        </section>
      </main>
    );
  }

  if (!profile.access_granted) {
    return (
      <main className="authwrap">
        <section className="authbox">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
            <a className="logo" href="/">G<span>FOX</span></a><LogoutButton/>
          </div>
          {profile.role==="admin"&&<div style={{marginTop:24}}><Link className="btn" href="/admin">Abrir painel administrativo</Link></div>}
          <div className="eyebrow" style={{marginTop:32}}>ÁREA DO ALUNO</div>
          <h1>Olá, {profile.full_name || user.email}.</h1>
          <p style={{color:"var(--muted)",lineHeight:1.6}}>Seu cadastro foi concluído. O acesso às aulas ainda depende da confirmação do pagamento e da liberação pelo administrador.</p>
          <div className="notice" style={{marginTop:20}}>Aguardando liberação do acesso.</div>
        </section>
      </main>
    );
  }

  // The Supabase client uses the student's own authenticated session.
  // RLS repeats the access_granted check; no service-role key is needed.
  const { data, error: courseError } = await supabase
    .from("gainfox_technical_lessons_v2")
    .select("id,module_order,lesson_order,module_title,title,summary,method,example,graph,question,answer,rationale")
    .order("module_order",{ascending:true})
    .order("lesson_order",{ascending:true});
  const lessons=(data??[]) as Lesson[];
  const {data:audioRows}=await supabase.from("gainfox_lesson_audio").select("lesson_id");
  const audioIds=new Set<string>((audioRows??[]).map(row=>row.lesson_id));
  const {data:progressRows}=await supabase.from("gainfox_lesson_progress").select("lesson_id").eq("student_id",user.id);
  const completed=new Set<string>((progressRows??[]).map(row=>row.lesson_id));
  const pct=lessons.length?Math.round(completed.size/lessons.length*100):0;
  const moduleCount=new Set(lessons.map(l=>l.module_order)).size;
  return (
    <main className="gf-course">
      <style>{styles}</style>
      <header className="gf-top gf-student-header">
        <a className="logo" href="/aluno">G<span>FOX</span></a>
        <div className="gf-top"><AcademyMenu label="Menu do aluno" items={[{label:"Visão geral",href:"/aluno"},{label:"Minhas aulas",href:"/aluno?view=curso"},{label:"Meu progresso",href:"/aluno?view=progresso"},{label:"Mercados ao vivo",href:"/aluno?view=mercado"},{label:"Contato com o mentor",href:"/mentoria"},{label:"Consulta de trades",href:"/mentoria?tab=trade"},...(profile.role==="admin"?[{label:"Painel administrativo",href:"/admin"}]:[]),{label:"Site público",href:"/"}]}/><LogoutButton/></div>
      </header>
      <div className="student-windows">
        {view==="curso"?<section className="dash-course"><div className="dash-section-head"><h1>Minhas aulas</h1><Link href="/aluno" className="track-back">← Início</Link></div>{courseError||!lessons.length?<div className="notice" role="status">Acesso ativo. O conteúdo do curso não está disponível no momento. Entre em contato com o administrador.</div>:<Course lessons={lessons} audioIds={audioIds} completed={completed} userId={user.id} track={track} q={typeof q==="string"?q.slice(0,120):""}/>}</section>:
        view==="mercado"?<section className="dash-market"><div className="dash-section-head"><h1>Terminal de mercado</h1><Link href="/aluno" className="track-back">← Início</Link></div><MarketTape/><MarketTerminal/></section>:
        view==="progresso"?<section><div className="dash-section-head"><h1>Meu progresso</h1><Link href="/aluno" className="track-back">← Início</Link></div><div className="dash-stat-grid"><article><small>Aulas disponíveis</small><strong>{lessons.length}</strong></article><article><small>Módulos</small><strong>{moduleCount}</strong></article><article><small>Aulas com áudio</small><strong>{audioIds.size}</strong></article><article><small>Concluído</small><strong>{pct}%</strong><progress value={completed.size} max={Math.max(lessons.length,1)} aria-label="Progresso do curso"/><span>{completed.size} de {lessons.length} aulas</span></article></div></section>:
        <section className="student-welcome single-column"><div><div className="eyebrow">GFOX ACADEMY</div><h1>Olá, {profile.full_name||user.email}.</h1><p>Aprenda a operar do jeito certo, analisando o cenário correto.</p><span className="student-progress-label">{completed.size} de {lessons.length} aulas concluídas</span><progress max={Math.max(lessons.length,1)} value={completed.size} aria-label="Seu progresso"/><div className="student-shortcuts"><Link href="/aluno?view=curso" className="btn">Minhas aulas</Link><Link href="/aluno?view=mercado" className="btn secondary">Mercados</Link><Link href="/mentoria" className="btn secondary">Falar com o mentor</Link></div></div></section>}
      </div>
    </main>
  );
}
