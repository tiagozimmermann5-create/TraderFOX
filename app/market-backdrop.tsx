import type { CSSProperties } from "react";

// Background only: no prices or claims about current market direction.
const candleShape = Array.from({length:36},(_,i)=>{
 const top = 60 - (i%18)*1.65 + Math.sin(i*.87)*11 + Math.cos(i*.34)*8;
 const height = 5+Math.abs(Math.sin(i*1.91))*11;
 return {top,height,rising:Math.cos(i*1.37)>.03};
});
export default function MarketBackdrop(){
 return <div className="gfox-market-backdrop" aria-hidden="true">
   <div className="gfox-backdrop-grid"/>
   <div className="gfox-backdrop-candles">{[0,1].map(group=><div key={group} className="gfox-backdrop-sequence">{candleShape.map((c,i)=><i key={i} className={c.rising?"up":"down"} style={{"--candle-top":c.top+"%","--candle-height":c.height+"%"} as CSSProperties}/>)}</div>)}</div>
 </div>;
}
