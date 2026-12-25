const links=[
 {group:"Fontes oficiais",items:[
 ["Federal Reserve · FOMC","Política monetária, calendário, decisões e atas dos EUA.","https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"],
 ["FRED · Federal Reserve Bank de St. Louis","Séries de juros, inflação, dólar e atividade.","https://fred.stlouisfed.org/"],
 ["Banco Mundial · Commodities","Pink Sheet, preços de energia, metais, agricultura e relatórios.","https://www.worldbank.org/en/research/commodity-markets"],
 ["FMI · World Economic Outlook","PIB, inflação, comércio e projeções globais.","https://data.imf.org/datasets/WEO"],
 ["BLS · Economia dos EUA","CPI, emprego, NFP e desemprego.","https://www.bls.gov/"],
 ["BEA · Contas nacionais","PIB e PCE dos EUA.","https://www.bea.gov/"],
 ["OPEP · Petróleo","Comunicados, relatórios e decisões de produção.","https://www.opec.org/"],
 ["BRICS · Cooperação internacional","Comércio, finanças e cooperação entre membros.","https://brics.br/pt-br/sobre-o-brics"],
 ["World Gold Council · Ouro","Demanda, compras de bancos centrais e reservas.","https://www.gold.org/about-us/what-we-do/central-banks/gold-reserve-asset"]
 ]},
 {group:"Calendários, gráficos e notícias",items:[
 ["Investing.com","Calendário de eventos, classificação de impacto e notícias em português.","https://br.investing.com/economic-calendar"],
 ["TradingView","Gráficos, calendários e comparação de ativos.","https://www.tradingview.com/economic-calendar/"],
 ["Forex Factory","Calendário e notícias voltados ao mercado Forex, em inglês.","https://www.forexfactory.com/calendar"]
 ]}
];
export default function MacroSources(){
 return <section className="gt-replay gt-macro-sources" aria-label="Biblioteca de fontes macroeconômicas">
  <h4>Fontes de macroeconomia e mercado internacional</h4>
  <p className="gt-replay-note">Consulte o calendário antes da sessão e confirme resultados, revisões e comunicados nas fontes oficiais. Ajuste o fuso horário para Brasília.</p>
  {links.map(g=><div key={g.group}><h5>{g.group}</h5><div className="gt-source-directory">{g.items.map(([title,desc,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer"><strong>{title} ↗</strong><small>{desc}</small></a>)}</div></div>)}
 </section>
}
