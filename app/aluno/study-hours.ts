export const studyMinutes:Record<string,number>={
 "gt-intro":15,"gt-bretton":15,"gt-indices":20,"gt-platform":25,"gt-prop":25,
 "gt-rates":25,"gt-inflation":20,"gt-jobs":15,"gt-growth":15,"gt-oil":25,"gt-calendar":20,
 "gt-trend":20,"gt-bos":25,"gt-ob":20,"gt-fvg":20,"gt-liquidity":25,"gt-supply":20,"gt-candles":35,"gt-risk":35,
 "gt-rsi":20,"gt-williams":20,"gt-macd":25,"gt-ema":25,
 "gt-larry":20,"gt-wyckoff":20,"gt-fib":15,"gt-dow":15,"gt-elliott":20
};
export const courseMinutes=Object.values(studyMinutes).reduce((a,b)=>a+b,0);
export function duration(minutes:number){
 const hours=Math.floor(minutes/60),rest=minutes%60;
 return hours?(rest?hours+"h "+rest+"min":hours+"h"):rest+"min";
}
