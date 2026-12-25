export type FoxLesson = {id:string;title:string;module_title:string;summary:string;method:string};
export type FoxAnswer = {text:string;lesson?:string;lessonId?:string};
const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const topics:{words:string[];text:string}[]=[
 {words:["horario","sessao","volatilidade","londres","nova york","horas","melhor hora"],text:"O ouro costuma ter maior liquidez e volatilidade durante a sessão americana e a sobreposição de Londres e Nova York. Os horários variam com o horário de verão internacional. Notícias como CPI, Payroll e decisões do Fed podem aumentar o risco de movimentos bruscos. Observe o calendário econômico e o contexto; volatilidade não garante oportunidade."},
 {words:["order block","ob"],text:"Order block é uma região que alguns traders associam à última vela contrária antes de um deslocamento relevante. Observe a estrutura, a liquidez e a confirmação do movimento. Uma zona isolada não garante reação do preço."},
 {words:["fair value gap","fvg","fervele gap","imbalance"],text:"Fair Value Gap (FVG) é uma região de desequilíbrio identificada em uma sequência de três velas quando os pavios da primeira e da terceira não se sobrepõem. O preço pode revisitar essa região, mas não é obrigado a fazê-lo."},
 {words:["media movel","medias moveis","media exponencial","ema","media de 200","media 200","media","medias"],text:"A média móvel suaviza a variação de preço. A EMA dá mais peso aos preços recentes; a média simples atribui pesos iguais. Na academia, a média de 200 representa a referência de contexto mais longo, enquanto as menores respondem mais rapidamente. Compare a inclinação, o alinhamento e a estrutura, sem usar cruzamentos como garantia."},
 {words:["smc","ict","smart money"],text:"SMC e ICT são abordagens de leitura de estrutura, liquidez e zonas de desequilíbrio. Conceitos como BOS, CHoCH, order block e FVG são ferramentas de interpretação, não provas de ordens institucionais nem previsões garantidas."},
 {words:["choch","bos","quebra de estrutura"],text:"BOS (Break of Structure) é a quebra de um ponto estrutural na direção do movimento predominante. CHoCH (Change of Character) indica uma mudança potencial de comportamento. Confirme a relevância do topo ou fundo, o fechamento e o contexto de tempos maiores."},
 {words:["pavio","pavios","candle","candles","martelo","engolfo","estrela cadente"],text:"Cada candle mostra abertura, fechamento, máxima e mínima. O corpo representa a distância entre abertura e fechamento; os pavios mostram os extremos. Martelo, engolfo e estrela cadente são padrões cuja interpretação depende do contexto e da confirmação."},
 {words:["stop loss","risco","drawdown","gestao","lote","alavancagem"],text:"Gestão de risco começa pela definição do ponto de invalidação, do risco financeiro aceitável e do tamanho da posição. A alavancagem amplia ganhos e perdas. Antes de operar, confira as regras da corretora ou mesa e considere custos e slippage."},
 {words:["fed","federal reserve","juros","inflacao","payroll","cpi"],text:"O Federal Reserve conduz a política monetária dos Estados Unidos. Juros, inflação e emprego influenciam expectativas sobre o dólar e os rendimentos dos títulos. Esses fatores podem afetar o ouro, mas a reação depende do contexto e do que já estava precificado."},
 {words:["xauusd","ouro","gold"],text:"XAUUSD representa a cotação do ouro em dólares americanos. Seu preço pode reagir a juros reais, dólar, expectativas macroeconômicas e demanda por proteção. Para estudar uma entrada, comece pelo cenário de tempo gráfico maior e defina a invalidação antes de avaliar a execução."},
 {words:["scalping","scalper","day trade"],text:"Scalping busca movimentos de curta duração. Custos, spread, volatilidade e execução são importantes. Analise o contexto maior e as regras da sua mesa antes de praticar em ambiente de simulação."},
 {words:["oi","ola","bom dia","boa tarde","boa noite","obrigado","obrigada"],text:"Olá! Sou a Fox AI, assistente educacional da academia. Posso ajudar com conceitos de Forex, médias móveis, gestão de risco, estrutura gráfica e conteúdos das aulas."}
];
const stop=new Set("o a os as um uma uns umas de da do das dos em na no nas nos e ou que qual quais como por pra para com se sou meu minha me voce pode explica explicar sobre mais quando quanto funciona quero diga significado".split(" "));
const tokens=(s:string)=>normalize(s).split(" ").filter(w=>w.length>2&&!stop.has(w));
const phrase=(s:string,w:string)=>(" "+s+" ").includes(" "+w+" ");
export function answerFox(question:string,lessons:FoxLesson[]):FoxAnswer {
 const q=normalize(question);
 if(!q)return {text:"Escreva uma pergunta sobre as aulas para que eu possa ajudar."};
 if(/\b(mentor|whatsapp|zap|atendimento|suporte)\b/.test(q))return {text:"Você pode abrir o WhatsApp do mentor pelo botão abaixo ou enviar uma mensagem privada na opção Contato direto."};
 if(/\b(agora|hoje|cotacao|sinal|previsao|recomenda|recomendacao)\b/.test(q)&&/\b(comprar|vender|compra|venda|entrada|preco|cotacao|sinal|ouro|xauusd|mercado)\b/.test(q))return {text:"Não forneço sinais de compra ou venda nem cotações em tempo real. Posso explicar os conceitos das aulas e ajudar você a estudar estrutura, contexto e risco. Para uma revisão individual, use a consulta de trades."};
 const query=tokens(q);
 const ranked=lessons.map(l=>{const title=normalize(l.title);const titleTokens=tokens(l.title);const body=normalize(l.summary+" "+l.method);const matched=query.filter(w=>phrase(title,w));const bodyMatch=query.filter(w=>phrase(body,w));return {l,score:matched.length*5+bodyMatch.length*.45+(titleTokens.length&&titleTokens.every(w=>phrase(q,w))?8:0),matched:matched.length};}).filter(x=>x.matched>0&&x.score>=5).sort((a,b)=>b.score-a.score);
 const matchedTopic=topics.map(t=>({t,score:Math.max(0,...t.words.filter(w=>phrase(q,w)).map(w=>w.length))})).sort((a,b)=>b.score-a.score)[0];
 const best=ranked[0];
 if(matchedTopic.score&&(matchedTopic.score>=3||!best)){
  return {text:matchedTopic.t.text, ...(best?{lesson:best.l.title,lessonId:best.l.id}:{})};
 }
 if(best){return {text:best.l.summary+(best.l.method?"\n\nComo interpretar: "+best.l.method:""),lesson:best.l.title,lessonId:best.l.id};}
 return {text:"Ainda não encontrei uma resposta confiável para essa pergunta no meu conteúdo. Tente reformular usando o nome do conceito ou da aula, ou envie sua dúvida ao mentor."};
}
