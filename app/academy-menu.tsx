"use client";
import {useState,useEffect,useRef} from "react";
export type NavItem={label:string;href:string;detail?:string};
export default function AcademyMenu({items,label="Navegação"}:{items:NavItem[];label?:string}){
 const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);button.current?.focus()}};const outside=(e:PointerEvent)=>{if(root.current&&!root.current.contains(e.target as Node))setOpen(false)};document.addEventListener("keydown",close);document.addEventListener("pointerdown",outside);return()=>{document.removeEventListener("keydown",close);document.removeEventListener("pointerdown",outside)}},[open]);
 return <div className="gf-menu" ref={root}><button ref={button} type="button" className="gf-menu-toggle" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label={open?"Fechar menu":"Abrir menu"}><span className={"hamburger"+(open?" opened":"")} aria-hidden="true"><i/><i/><i/></span><span>Menu</span></button>{open&&<nav className="gf-menu-panel" aria-label={label}>{items.map(item=><a key={item.href} href={item.href} onClick={()=>setOpen(false)}><span>{item.label}{item.detail&&<small>{item.detail}</small>}</span><span aria-hidden="true">›</span></a>)}</nav>}</div>;
}
