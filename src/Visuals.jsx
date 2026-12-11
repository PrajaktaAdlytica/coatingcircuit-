import React, {useState, useEffect, useRef} from "react";
import {stages} from "./data.js";


const ids = ["evidence","valve-event","batch-transfer"];
const two = v=>String(v).padStart(2,"0");
const clock = seconds=>"06:"+two(15+Math.floor(seconds/60))+":"+two(seconds%60);
const seconds = time=>Number(time.slice(3,5))*60+Number(time.slice(6))-900;
const times = stages.map(stage=>seconds(stage.time));
const order=[1,0,2];
const label = "DEMO · SIMULATED DATA";
const Arrow = ()=><svg className="go-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 19 19 5M5 5H19V19"/></svg>;

function Vessel({x=0,y=0,scale=1}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="currentColor" strokeWidth="1.35" fill="var(--vessel)">
    <path d="M-34 32v19l8 4V37M34 32v19l-8 4V37M-4 45v19h8V45"/>
    <path d="M-40 -35q0 -28 40 -28t40 28v66c0 27 -80 27 -80 0Z"/>
    <ellipse cy="-35" rx="40" ry="16" fill="none"/>
    <path d="M-40 -30c0 22 80 22 80 0M-40 24c0 22 80 22 80 0M-40 19c0 22 80 22 80 0M-31 -18V28M-27 -14V29M23 -14V30M27 -16V28M31 -18V26" fill="none"/>
    <path d="M-13 -58v-8h26v8c0 7 -26 7 -26 0Z"/><ellipse cy="-66" rx="13" ry="5"/>
    <path d="M0 -66v-13l14 -7" strokeWidth="4" fill="none"/>
    <path d="M-14 -8l23 1V14l-23 -1z"/><path d="M-10 -2H4M-10 3H0M-10 8H5"/>
  </g>
}

function Drawing({i}) {
  return <svg className="engineering" viewBox="0 0 320 180" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
    <g opacity=".45" strokeWidth=".7"><path d="M23 90h274M160 8v164M43 26h234M43 154h234" strokeDasharray="3 5"/>{[26,154].map(y=><path key={y} d={`M35 ${y}h16m-8 -8v16M269 ${y}h16m-8 -8v16`}/>)}</g>
    {i===0?<g transform="matrix(.93 .22 -.53 .7 155 20)">
      {[18,9,0].map(a=><g key={a} transform={`translate(${a} ${a})`}><rect x="-44" width="112" height="151" rx="2" fill="var(--vessel)"/><path d="M-30 17h45M-30 23h30M-30 39H53M-30 47H53M-30 55H29M-30 68H53V104H-30ZM-30 80H53M-30 92H53M7 68V104M-30 118H9M-30 126H3"/><circle cx="39" cy="124" r="13"/><path d="M33 124l4 4 8 -9"/></g>)}
    </g>:i===1?<g transform="translate(160 90) rotate(-23)">
      <g transform="translate(0 -3)"><path d="M-85 -21h170v42h-170z" fill="var(--vessel)"/>{[-85,-77,-46,46,77,85].map(x=><ellipse key={x} cx={x} rx="10" ry="30" fill="var(--vessel)"/>)}<ellipse cx="85" rx="6" ry="21"/>
      <circle r="42" fill="var(--vessel)"/><circle r="38"/><circle r="27"/><circle r="21"/>{Array.from({length:10},(_,k)=><circle key={k} r="2.2" cy="32.5" transform={`rotate(${k*36})`}/>)}<path d="M-13 -8 13 8V-8L-13 8Z"/>
      <path d="M-9 -41v-18h18v18M-25 -58v-9h50v9z" fill="var(--vessel)"/><ellipse cy="-67" rx="25" ry="6" fill="var(--vessel)"/><path d="M-18 -67h36M0 -72v10M-62 -21v42M62 -21v42"/></g>
    </g>:<><path d="M56 123l86 36 127 -49 -86 -36zM56 127l86 36 127 -49"/><Vessel x={116} y={98} scale={.8}/><Vessel x={205} y={78} scale={.78}/><path d="M115 101v22l36 14 58 -21v-18" strokeWidth="5"/><path d="M115 101v22l36 14 58 -21v-18" stroke="var(--vessel)" strokeWidth="2.2"/></>}
  </svg>;
}

export function SourceGallery({embedded=false}){
  return <section id={embedded?undefined:"records"} className="section cream"><div className="wrap">
    <div className="spread"><div><span className="eyebrow">SOURCE RECORDS &nbsp; / &nbsp; DEMO · SIMULATED DATA</span><h2>Three records.<br/>One changeover.</h2></div><p>Start with the records your plant already keeps. Open a source to see where it sits in the assembly.</p></div>
    <div className="source-gallery" data-scene>{stages.map((s,i)=><a className={"specimen specimen-"+i} href={"/#"+ids[i]} key={s.title} style={{"--i":i}}>
      <div className="spec-top"><span className="mono">0{i+1} / {s.short}</span><Arrow/></div>
      <Drawing i={i}/><div><h3>{s.title}</h3><div className="spec-end"><span>{s.flag}</span><time className="mono">{s.time}</time></div></div>
    </a>)}</div>
    <div className="small-print mono"><span>CC-154-027 &nbsp; / &nbsp; UTC</span><span>{label}</span></div>
  </div></section>;
}

// Illustrative historian samples at 30-second intervals. The decision stays tied to the cited records.
const traces=[
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,23,32,34,33,35,32,33,31],
  [0,2,6,18,24,26,23,28,25,16,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];
const val=(i,t)=>{
  const j=Math.floor(t/30), a=traces[i];
  return a[j]+((a[j+1]??a[j])-a[j])*(t/30-j);
};
const paths=traces.map((a,i)=>a.map((v,j)=>(j?"L":"M")+(j*25)+" "+(200-v*5)).join(" "));
const branches=["Production A","Standby B"];
export function EventReplay({embedded=false}) {
  const [t,setT]=useState(times[1]);
  const [mode,setMode]=useState(2);
  const [playing,setPlaying]=useState(false);
  const [reduced,setReduced]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const panel=useRef(null);
  const current=useRef(t);
  const selected=times.indexOf(t);
  function seek(next){
    setPlaying(false);
    current.current=next;
    setT(next);
  }
  function toggle(){
    if(reduced){seek(times[order[(order.indexOf(selected)+1)%3]]);setMode(2);return}
    if(!playing && current.current===1200) seek(0);
    setPlaying(!playing);
  }
  useEffect(()=>{
    const mq=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>{setReduced(mq.matches);setPlaying(false)};
    mq.addEventListener("change",update);
    const view=new IntersectionObserver(([e])=>{if(!e.isIntersecting)setPlaying(false)});
    view.observe(panel.current);
    return ()=>{mq.removeEventListener("change",update);view.disconnect()};
  },[]);
  useEffect(()=>{
    if(!playing)return;
    let frame, last=performance.now(),resume=last,precise=current.current;
    function advance(now){
      if(now>=resume){
        const next=Math.min(1200,precise+Math.max(0,Math.min(now-last,65))*.088);
        const stop=times.find(n=>n>precise && n<=next);
        if(stop!==undefined)resume=now+1300;
        precise=stop??next;
        current.current=Math.floor(precise);
        setT(current.current);
        if(precise===1200){setPlaying(false);return}
      }
      last=now;
      frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  const x=t/12;
  return <section id={embedded?undefined:"platform"} className="section blue"><div className="wrap">
    <div className="spread"><div><span className="eyebrow">PLATFORM &nbsp; / &nbsp; EVENT REPLAY</span><h2>Review the timeline.</h2></div><p>Compare valve events, batch sheets and transfers on one clock. Select a record to see which branch was active.</p></div>
    <div className="replay-console" ref={panel} data-scene>
      <div className="plot-side">
        <div className="chart-head"><div><span className="mono demo-badge">{label}</span><h3>Branch flow</h3></div><div className="chart-switch" role="group" aria-label="Visible flow series">{["Both","A","B"].map((s,k)=><button key={s} aria-pressed={mode===[2,0,1][k]} onClick={()=>setMode([2,0,1][k])}>{s}</button>)}</div></div>
        <div className="series-key">{branches.map((b,i)=><span key={b} className={mode!==2&&mode!==i?"muted":""}><i className={"swatch s"+i}/>{b} <strong className="mono">{val(i,t).toFixed(1)} L/min</strong></span>)}</div>
        <div className="signal-chart">
          <div className="plot-area">
            {[40,30,20,10,0].map(n=><div key={n} className="level" style={{bottom:n*2.5+"%"}}><span className="mono">{n}</span></div>)}
            {[15,20,25,30,35].map((n,k)=><div className="chart-tick" key={n} style={{left:k*25+"%"}}><span className="mono">06:{n}</span></div>)}
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
              <defs>{paths.map((_,i)=><linearGradient key={i} id={"shade"+i} x1="0" x2="0" y1="0" y2="1"><stop stopColor={i?"#f3bc8f":"#b9d8ee"} stopOpacity=".52"/><stop offset="1" stopColor={i?"#f3bc8f":"#b9d8ee"} stopOpacity=".03"/></linearGradient>)}</defs>
              {paths.map((d,i)=><g key={i} opacity={mode===2||mode===i?1:0}><path d={d+"L1000 200H0Z"} fill={"url(#shade"+i+")"}/><path className="signal-line" pathLength="1" d={d} fill="none" stroke={i?"#f3bc8f":"#b9d8ee"} vectorEffect="non-scaling-stroke" strokeWidth="2.4"/></g>)}
            </svg>
            <div className="scrub-cursor" style={{left:x+"%"}}><time className="mono" style={{transform:"translateX(-"+x+"%)"}}>{clock(t)}</time>
              {branches.map((b,i)=>(mode===2||mode===i)&&<i key={b} className={"s"+i} style={{bottom:val(i,t)*2.5+"%"}}/>)}
            </div>
            <input type="range" aria-label="Inspect simulated branch flow" min="0" max="1200" step="1" value={t} aria-valuetext={clock(t)+" UTC, "+branches.map((b,i)=>b+" "+val(i,t).toFixed(1)+" liters per minute").join(", ")} onChange={e=>seek(+e.target.value)}/>
          </div>
        </div>
        <div className="plot-note"><button className="play-chart" onClick={toggle}><svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d={playing?"M1 1H5V11H1ZM7 1H11V11H7Z":"M2 1L11 6 2 11Z"}/></svg>{reduced?"Next event":playing?"Pause replay":t===1200?"Replay again":"Play timeline"}</button><span>Drag to inspect flow · UTC</span></div>
      </div>
      <div className="log-side"><span className="eyebrow">EVENT LOG &nbsp; / &nbsp; SC-02</span>
        {order.map(i=><button key={i} aria-pressed={selected===i} onClick={()=>{seek(times[i]);setMode(2)}}><time className="mono">{stages[i].time}</time><strong>{stages[i].title}</strong><span>{stages[i].flag}</span></button>)}
        <a className="text-link" href="/demo">Inspect the source records</a>
      </div>
    </div>
    <div className="small-print"><span>Illustrative flow samples every 30 seconds, interpolated between readings. Flow alone cannot verify a flush.</span><span className="mono">{label}</span></div>
  </div></section>;
}

function CircuitScene({active}) {
  const routes=["M99 207L210 260Q222 266 234 260L330 214Q342 208 354 214L453 261Q464 266 475 260L543 227","M99 207L210 260Q222 266 234 260L330 214Q342 208 342 196V159Q342 147 353 142L439 101"];
  return <div className="circuit-stage">
    <div className="small-print mono"><span>SC-02 &nbsp; / &nbsp; R07</span><span>{label}</span></div>
    <svg viewBox="0 0 660 392" role="img" aria-label={active===0?"Production A carried the batch. The check for this branch is missing.":"Standby B has the recorded check for valve VB-217."}>
      <defs><pattern id="iso" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 0L80 40M0 40L80 0" stroke="#fff0d8" opacity=".115" strokeWidth=".9"/></pattern></defs>
      <path d="M-40 192 348 0 725 190 328 388Z" fill="url(#iso)"/>
      {[[99,204],[460,100],[559,227]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><ellipse rx="80" ry="35" stroke={i===2-active?"currentColor":"#e9ddc94a"} strokeDasharray="3 6" fill="none"/><ellipse rx="55" ry="24" fill="#1d1b1b" opacity=".55"/></g>)}
      <Vessel x={99} y={156} scale={1.02}/>
      {routes.map((d,i)=><g key={i} opacity={active===i?1:.44}><path d={d} fill="none" stroke="#211c18" strokeWidth="17"/><path d={d} fill="none" stroke="#b1a28d" strokeWidth="13"/><path d={d} fill="none" stroke="#584538" strokeWidth="10"/><path d={d} fill="none" stroke="#997961" strokeWidth="5"/></g>)}
      <path key={active} className="branch-light" pathLength="1" d={routes[active]} stroke={active?"#f5bf8b":"#c5e0f6"} fill="none" strokeWidth="6"/>
      <g fill="#35251f" stroke="currentColor" strokeWidth="1.5"><path d="M320 202l40 17V199l-40 20Z"/><path d="M340 210v-21"/><ellipse cx="340" cy="188" rx="13" ry="5"/></g>
      <g className={active===1?"lit":"dim"}><Vessel x={460} y={65} scale={.71}/><path d="M382 125V84H285" stroke="currentColor" strokeDasharray="4 4" fill="none"/><text x="285" y="74">VB-217</text><text x="502" y="61">Standby B</text></g>
      <g className={active===0?"lit":"dim"}><Vessel x={559} y={177} scale={1.04}/><text x="559" y="302" textAnchor="middle">Production A</text></g>
      <text x="40" y="268">Shared line</text>
      <g transform="translate(238 304)" fill="none" stroke="currentColor"><path d="M0 -27v44h140"/><circle cy="-30" r="4"/></g>
      <text x="238" y="348">SC-02</text>
    </svg>
  </div>;
}

export function CaseMap({embedded=false}){
  const [active,setActive]=useState(1);
  return <section id={embedded?undefined:"case"} className="section chocolate"><div className="wrap">
    <div className="spread"><div><span className="eyebrow">ANNOTATED CASE &nbsp; / &nbsp; CC-154-027</span><h2>One check, two branches.</h2></div><p>The ticket says the flush was complete. Follow the two routes to see why QA still needs a record.</p></div>
    <div className="route-explorer" data-scene>
      <CircuitScene active={active}/>
      <div className="branch-picker"><span className="eyebrow">TRACE A BRANCH</span>
        {branches.map((b,i)=><button key={b} aria-pressed={i===active} onClick={()=>setActive(i)}><i className={"swatch s"+i}/><span>{b}</span><small>{i?"Check recorded":"Record missing"}</small></button>)}
        <div className="branch-finding" key={active} aria-live="polite"><span className="mono">{stages[active?1:2].short}</span><p>{stages[active?1:2].desc}</p></div>
        <a className="button light" href="/demo">Inspect the three sources</a>
      </div>
    </div>
  </div></section>;
}

export function ScopePlanner(){
  const [count,setCount]=useState(18);
  return <div className="plan-grid" data-scene>
    <div className="allocation">
      <div className="dial">
        <svg viewBox="0 0 220 220" aria-hidden="true">{Array.from({length:35},(_,i)=><path key={i} d="M110 9V40" strokeWidth="9" stroke={i<count?"#b7d1e5":"#f1bb8d"} transform={`rotate(${360*i/35} 110 110)`} style={{"--i":i}} />)}
        <circle cx="110" cy="110" r="61" stroke="#e9ddc965" strokeDasharray="1 3" fill="none"/></svg>
        <div><strong>35</strong><span>changeovers</span></div>
      </div>
      <div className="allocation-input"><span className="eyebrow">SAMPLE PLANNER</span><h3>Split the replay across two circuits.</h3>
        <div className="allocation-labels"><span><i className="swatch s0"/>SC-02 <b>{count}</b></span><span><i className="swatch s1"/>SC-03 <b>{35-count}</b></span></div>
        <input type="range" min="1" max="34" value={count} style={{"--split":((count-1)/33)*100+"%"}} onChange={e=>setCount(+e.target.value)} aria-label="Changeovers assigned to circuit SC-02" aria-valuetext={count+" on SC-02, "+(35-count)+" on SC-03"}/>
        <p>Adjust the example split. Your team selects the final sample.</p></div>
    </div>
    <div className="metrics"><div><span className="mono">01 &nbsp; / &nbsp; ACCURACY</span><h3>Branch attribution</h3><p>Compare each branch assignment with the QA reference. Count unresolved cases separately.</p></div>
    <div><span className="mono">02 &nbsp; / &nbsp; TIME</span><h3>Reviewer minutes</h3><p>Compare the time spent reviewing each case in both workflows.</p></div></div>
    <div className="small-print mono"><span>PROPOSED PILOT SCOPE</span><span>RESULTS PENDING</span></div>
  </div>;
}

export function Checklist(){
  const items=["Changeover tickets, batch sheets, valve events and transfer records","Approved circuit map and the applicable valve alias revision","A data owner who can authorize the sample","A reviewer, a baseline workflow and a scoring plan"];
  const [checked,setChecked]=useState([]);
  return <div id="readiness" className="prep-card" data-reveal="frame">
    <div className="small-print mono"><span>PILOT CHECKLIST</span><span aria-live="polite">{checked.length} / 4 READY</span></div>
    <div className="prep-meter">{items.map((_,i)=><i key={i} className={i<checked.length?"done":""}/>)}</div>
    <h3>What to bring</h3>
    {items.map((s,i)=><label key={i}><input type="checkbox" checked={checked.includes(i)} onChange={e=>setChecked(e.target.checked?[...checked,i]:checked.filter(v=>v!==i))}/><span>{s}</span></label>)}
    <p>{checked.length===4?"All four items checked. Confirm access with your data owner.":"Use this list to plan your review. Checks stay on this page."}</p>
  </div>;
}

export function Library(){
  return <section id="resources" className="section cream"><div className="wrap">
    <div className="spread"><div><span className="eyebrow">RESOURCES</span><h2>For your next quality review.</h2></div></div>
    <div className="field-library" data-scene>
      <a href="/resources/standby-branch" className="field-main"><img src="/media/detail.webp" alt="" loading="lazy"/><div className="spec-top"><span className="mono">01 &nbsp; / &nbsp; CASE STUDY · SIMULATED</span><Arrow/></div><div><h3>The standby-branch case</h3><p>Trace the disputed check from the ticket to the batch transfer.</p></div></a>
      {["Pilot checklist","Evaluation scorecard"].map((s,i)=><a href={i?"/results#scorecard":"/resources/pilot-checklist"} key={s} className="field-side">
        <div><span className="mono">0{i+2} &nbsp; / &nbsp; {i?"EVALUATE":"PREPARE"}</span><h3>{s}</h3><p>{i?"Compare branch accuracy and reviewer time.":"Identify the people and records you need."}</p></div>
        <svg viewBox="0 0 130 130" aria-hidden="true" stroke="currentColor" fill="none">{i?Array.from({length:35},(_,j)=><path d="M65 7V27" strokeWidth="4" transform={`rotate(${360*j/35} 65 65)`} key={j}/>):<g transform="rotate(-15 65 65)"><rect x="27" y="14" width="76" height="102" rx="2"/>{[34,55,76,97].map(y=><path key={y} d={`M37 ${y}l4 4 8 -9M55 ${y}h35`}/>)}</g>}</svg><Arrow/>
      </a>)}
    </div>
  </div></section>;
}
