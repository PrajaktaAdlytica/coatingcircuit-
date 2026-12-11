import { Team } from "./Team";
import React,{useState,useEffect,useRef} from "react";
import {Home} from "./App.jsx";
import {useChapters} from "./Chapters.jsx";
import {products} from "./data.js";
import {Page} from "./Pages.jsx";

const groups=[
  ["Products",[["/products","Product overview","Follow a changeover through all four products."],...products.map(p=>["/products/"+p.title.toLowerCase().replaceAll(" ","-"),p.title,p.tag]),["/demo","Interactive demo","Inspect a simulated case and record a decision."]]],
  ["Platform",[["/platform","How it works","Align records and compare branch evidence."],["/why-change","The evidence gap","Why a complete ticket can leave a question."],["/trust","Records & permissions","Check ownership, access and QA authority."],["/#teams","Teams","Explore the roles behind the review."]]],
  ["Solutions",[["/solutions","All use cases","Where to start on a coatings line."],["/solutions/shared-circuit-changeovers","Shared circuits","Compare two branches of the same line."],["/solutions/valve-alias-revisions","Valve alias revisions","Find the name that applied at the time."],["/solutions/reviewer-handoffs","Reviewer handoffs","Carry open questions into the next shift."]]],
  ["Resources",[["/resources","Resource library","Cases, guides and evaluation tools."],["/resources/standby-branch","Annotated case","Trace the standby-branch check."],["/resources/pilot-checklist","Pilot checklist","Confirm the evidence and owners."],["/results","Evaluation & feedback","Plan the baseline comparison."],["/pilot","Paid pilot","Replay 35 closed changeovers."],["/#faq","Common questions","Review scope and limitations."]]],
  ["Company",[["/about","About CoatingCircuit","Our focus in factory quality."],["/team","Team","The people behind the research preview."],["/contact","Contact","Product questions and partnerships."],["/request-demo","Guided demo","Plan a walkthrough for your team."],["/sign-in","Sign in","Preview the reviewer workspace."]]]
];
const route=location.pathname.replace(/\/+$/,"")||"/";
function Brand({ compact = false }) {
  return <a className="brand" href="/" aria-label="CoatingCircuit home">
    <picture>
      {compact && <source media="(max-width: 345px)" srcSet="/media/brand/mark-cream.svg" />}
      <img src="/media/brand/logo-cream.svg" alt="CoatingCircuit" />
    </picture>
  </a>;
}
function Header(){
 const [open,set]=useState(-1),[menu,expand]=useState(false),head=useRef(null),toggle=useRef(null);
 function close(){set(-1);expand(false)}
 useEffect(()=>{function outside(e){if(!head.current.contains(e.target))close()}document.addEventListener("pointerdown",outside);document.addEventListener("focusin",outside);return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside)}},[]);
 return <header className={"site-header global-head"+(open>=0||menu?" unfolded":"")} ref={head} onKeyDown={e=>{if(e.key==="Escape"){if(open>=0){head.current.querySelectorAll(".nav-trigger")[open].focus();set(-1)}else if(menu){close();toggle.current.focus()}}}}>
   <Brand compact/><button className="menu-toggle" ref={toggle} aria-controls="site-menu" aria-expanded={menu} onClick={()=>{expand(!menu);set(-1)}}>{menu?"Close":"Menu"}</button>
   <nav className={"nav-groups"+(menu?" expanded":"")} id="site-menu" aria-label="Main navigation">
   {groups.map(([name,links],i)=><React.Fragment key={name}>{i===3&&<a href="/pricing">Pricing</a>}<div className="nav-item">
    <button className="nav-trigger" aria-expanded={open===i} aria-controls={"pop"+i} onClick={()=>set(open===i?-1:i)}>{name}<svg width="10" height="7" viewBox="0 0 10 7" fill="none" stroke="currentColor"><path d="m1 1 4 4 4-4"/></svg></button>
    <div className="nav-pop" id={"pop"+i} hidden={open!==i}>{links.map(([url,title,detail])=><a key={url} href={url} onClick={close}><strong>{title}</strong><small>{detail}</small></a>)}</div>
   </div></React.Fragment>)}
   <a className="sign-route" href="/sign-in">Sign in</a><a className="compact-demo" href="/demo">Explore the demo</a></nav>
   <a className="button light header-cta" onClick={close} href="/pilot#request">Request a paid pilot</a>
 </header>
}
function Footer(){return <footer className="site-footer directory"><div className="wrap">
  <div className="foot-brand"><Brand/><a href="#top">Back to top ↑</a></div>
  <nav aria-label="Footer navigation">{groups.map(([name,links])=><div key={name}><h3 className="eyebrow">{name}</h3>{links.map(([url,title])=><a key={url} href={url}>{title}</a>)}{name==="Products"&&<a href="/pricing">Pricing</a>}</div>)}</nav>
  <div className="foot-last"><span>© 2026 CoatingCircuit</span><a href="/privacy">Privacy</a><a href="/terms">Preview terms</a><a href="/trust">Records & permissions</a></div>
 </div></footer>}
export function App(){
 useChapters();
 useEffect(()=>{
   const page=groups.flatMap(g=>g[1]).find(x=>x[0]===route)?.[1]||({"/pricing":"Pricing","/privacy":"Privacy","/terms":"Preview terms"})[route];
   document.title=route==="/"? "CoatingCircuit — Coating-line changeover evidence":(page||"Page not found")+" · CoatingCircuit";
   if(location.hash)document.fonts.ready.then(()=>requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"})));
 },[]);
 return <><a className="skip" href="#content">Skip to content</a><div id="top"/><Header/>{route==="/"?<Home/>:<main className="page-main" id="content">{route==="/team"?<Team standalone/>:<Page route={route}/>}</main>}<Footer/></>;
}
