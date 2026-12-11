import React,{useState,useEffect,useRef} from "react";
import {stages,products} from "./data.js";
import {makePDF,download,countEvent} from "./record.js";

export const fixtures=[
 {id:"CC-154-027",date:"02 Dec 2026",batch:"C-4027",circuit:"SC-02",title:"Standby branch cited",finding:"The check belongs to Standby B.",gap:"Production A fed this batch. Its verification record is missing.",missing:"QA-A-027",paths:["1 · Standby B — V-BX17 maps to VB-217 under R07.","2 · Production A — the transfer proves the batch route only."],
 sources:[...stages.map(s=>[s.title,s.short,s.time+" UTC",s.desc]),["Circuit map","MAP-SC02 · R07","Effective 28 Nov 2026","Row 17 · V-BX17 → VB-217 · Standby B. The controls lead approved this revision."],["Batch sheet","BS-C4027 · REV 02","06:29:02 UTC","C-4027 references the production transfer TR-4027 on line 2."],["Missing check","QA-A-027","Expected · no timestamp","The source set has no verification for Production A. Request the record from Dev Rao."]]},
 {id:"CC-154-031",date:"03 Dec 2026",batch:"C-4031",circuit:"SC-03",title:"Evidence insufficient",finding:"The recorded check cannot be assigned to either branch.",gap:"Request selector history and a verified clock offset. Keep this case open.",missing:"BSH-SC03-031",paths:["Unranked · Production A served the batch. The check has no branch state.","Unranked · Standby B shares the selector. The event time is unverified."],
 sources:[["Changeover ticket","CO-031 · REV 02","07:13:10 UTC","Field 4 records a complete flush under shared alias V-X09."],["Valve event","VE-SC03-1203 · ROW 81","07:12:40 device time","V-X09 is shared. The clock offset is unverified, so an aligned timestamp is unavailable."],["Batch transfer","TR-4031 · REV 01","07:21:11 UTC","Production A served C-4031. This does not locate the earlier check."],["Circuit map","MAP-SC03 · R04","Effective 01 Dec 2026","V-X09 is at the shared selector. Both branches are plausible."],["Batch sheet","BS-C4031 · REV 01","07:20:04 UTC","Route entry for C-4031 refers to TR-4031."],["Selector history","BSH-SC03-031","Expected · no timestamp","Branch state and a verified clock offset are missing."]]}
];
const storage="cc.review.v1";
function restore(){try{return JSON.parse(sessionStorage.getItem(storage))||{}}catch{return {}}}
function stamp(){return new Date().toISOString().slice(0,19).replace("T"," ")+" UTC"}
export function recordLines(c,log){
 return [c.id+"   /   "+c.date+"   /   "+c.batch+"   /   "+c.circuit+"   /   Revision "+(1+log.length),
 "Reviewer: Mara Sen    |    Records owner: Dev Rao    |    Northbank Coatings","",
 "Finding: "+c.finding,"Outstanding: "+c.gap,c.missing+"  /  "+(log.some(e=>e.kind==="request")?"Requested from Dev Rao":"Request needed"),...c.paths,"",
 "SOURCE REFERENCES",...[3,1,0,4,2,5].map(i=>c.sources[i]).map(([name,id,time,desc])=>name+"  /  "+id+"  /  "+time+"  /  "+desc),"","DECISION HISTORY",...log.slice(-5).map(e=>e.time+"  /  "+e.note)];
}
export function Workbench({full=false,product=-1}){
 const query=new URLSearchParams(location.search);
 const [index,setIndex]=useState(product===2||query.get("case")==="031"?1:0);
 const [source,select]=useState(product===0||query.get("source")==="map"?3:product===2?5:product===3?2:1);
 const [records,setRecords]=useState(restore);
 useEffect(()=>{const sync=()=>setRecords(restore());addEventListener("pageshow",sync);return()=>removeEventListener("pageshow",sync)},[]);
 const [showPaths,show]=useState(full||product===1),[reset,setReset]=useState(false);
 const [exported,mark]=useState(null);
 const modal=useRef(null);
 const c=fixtures[index],log=records[c.id]||[],requested=log.some(e=>e.kind==="request"),decision=log.filter(e=>e.kind!=="request").at(-1)?.kind;
 const ready=!index&&decision==="review";
 const [title,short,time,detail]=c.sources[source];
 const lines=recordLines(c,log);
 useEffect(()=>{if(full){countEvent("demo_open");if(query.get("view")==="export")modal.current.showModal()}},[]);
 function save(next){setRecords(next);try{sessionStorage.setItem(storage,JSON.stringify(next))}catch{}}
 function act(kind){
   if((kind==="review"&&index)||(kind==="request"&&requested)||kind===decision)return;
   const note=kind==="review"?"Mara Sen reviewed the standby branch finding.":kind==="request"?"Mara Sen requested "+c.missing+" from Dev Rao.":"Mara Sen kept the case unresolved.";
   save({...records,[c.id]:[...log,{kind,note,time:stamp()}]});mark(null);countEvent(kind);
 }
 function chooseCase(i){setIndex(i);select(1);mark(null);setReset(false);countEvent("case_select")}
 function pdf(){if(!ready)return;try{download(makePDF(lines),"coatingcircuit-demo-cc-154-027-reviewed.pdf");mark("Download initiated");countEvent("export")}catch{mark("Could not create PDF. Try again.")}}
 const state=ready?"Finding reviewed":decision==="unresolved"?"Unresolved":"Awaiting review";
 return <div className="workbench">
  <header className="workbench-bar"><strong>Flush Reconciliation</strong><span className="mono">DEMO · SIMULATED DATA</span></header>
  <div className="workbench-grid">
   <aside className="case-select"><h3>Review queue</h3><div role="group" aria-label="Review cases">{fixtures.map((item,i)=><button key={item.id} aria-pressed={i===index} onClick={()=>chooseCase(i)}><span className="mono">{item.id}</span><strong>{item.title}</strong><small>{item.circuit} · {item.date}</small></button>)}</div>
   <div className="assigned"><span className="eyebrow">REVIEWER</span><strong>Mara Sen</strong><p>Process quality</p><span className="eyebrow">RECORDS OWNER</span><strong>Dev Rao</strong><p>Batch controls</p></div></aside>
   <div className="workbench-main"><span className="eyebrow">SUGGESTED FINDING &nbsp; / &nbsp; {c.batch}</span><h3>{c.finding}</h3><p>{c.gap}</p>
    <button className="paths-toggle text-link" aria-expanded={showPaths} onClick={()=>show(!showPaths)}>{showPaths?"Hide paths":"Compare paths"}</button>
    {showPaths&&<div className="rankings">{c.paths.map(path=><p key={path}>{path}</p>)}</div>}
    <div className="source-switcher" role="group" aria-label="View source record">{c.sources.map(([name],i)=><button type="button" key={name} aria-pressed={i===source} onClick={()=>{select(i);countEvent("source_inspect")}}>{name}</button>)}</div>
    <div className="review-actions">
     {!index&&<button className="button dark" disabled={ready} onClick={()=>act("review")}>{ready?"Finding reviewed":"Mark finding reviewed"}</button>}
     {!ready&&<button className="button dark" disabled={decision==="unresolved"} onClick={()=>act("unresolved")}>Keep unresolved</button>}
     <button className="text-link" disabled={requested} onClick={()=>act("request")}>{requested?"Record requested":"Request missing record"}</button>
    </div>
    <p className="review-status" role="status"><span className="mobile-owner">Mara Sen · </span>{state} · {c.missing} {requested?"requested from Dev Rao":"still needed"}</p>
   </div>
   <aside className="source-detail" aria-label="Source panel" aria-live="polite"><span className="eyebrow">SOURCE RECORD</span><h3>{title}</h3><span className="mono">{short}</span><span className="mono">{time}</span><strong>{c.id} · {c.date}</strong><p>{detail}</p>
   {source===1&&!index&&<div className="source-stamp"><span className="mono">ORIGINAL & ALIGNED</span><strong>06:18:42 UTC</strong><p>Crosswalk R07 · Row 17</p><p>V-BX17 → VB-217</p></div>}
   </aside>
  </div>
  <div className="history"><div><strong>Decision history</strong>{!log.length&&<p>Assigned to Mara Sen. No decisions recorded.</p>}{log.map(e=><p key={e.kind}><time className="mono">{e.time}</time> {e.note}</p>)}</div>
    <div className="output-controls"><span className="mono" role="status">{exported||(ready?"Ready to export":index?"Unresolved · export unavailable":"Review required for export")}</span>
      <button className="text-link" onClick={()=>modal.current.showModal()}>Preview export</button>{ready&&<button className="button dark" onClick={pdf}>Download reviewed record</button>}
      {reset?<div>Clear both sample cases? <button className="text-link" onClick={()=>{save({});chooseCase(0)}}>Reset both</button> <button className="text-link" onClick={()=>setReset(false)}>Cancel</button></div>:<button className="text-link" onClick={()=>setReset(true)}>Reset sample</button>}</div>
  </div>
  <dialog className="record-dialog" ref={modal} aria-label="Carryover Record"><header><strong className="mono">DEMO · SIMULATED DATA</strong><button className="text-link" onClick={()=>modal.current.close()}>Close</button></header>
   <h2>Carryover Record</h2><strong>{state}</strong>{lines.map((line,i)=><p key={i}>{line}</p>)}<p>Batch disposition remains with authorized QA.</p>
   {ready?<button className="button dark" onClick={pdf}>Download reviewed record</button>:<p>{index?"This case stays open. A reviewed export is unavailable.":"Review the finding in the workbench to enable the PDF."}</p>}<p role="status">{exported}</p>
  </dialog>
 </div>
}

const config={
 pilot:["Preview pilot request","Paid evaluation"],guided:["Preview demo request","Guided demo"],contact:["Preview inquiry","Contact"],feedback:["Preview feedback","Evaluation feedback"]
};
export function PilotForm({kind="pilot"}){
 const [draft,setDraft]=useState(null);
 const option=new URLSearchParams(location.search).get("product");
 const product=products.find(p=>p.title.toLowerCase().replaceAll(" ","-")===option)?.title||products[1].title;
 function submit(e){e.preventDefault();setDraft(Object.entries(Object.fromEntries(new FormData(e.currentTarget))).map(([k,v])=>k+": "+v).join("\n"));countEvent(kind+"_preview")}
 return <form className="pilot-form" onSubmit={submit} onChange={()=>setDraft(null)}>
   <div className="field-pair"><label>Name<input name="Name" autoComplete="name" required /></label><label>Work email<input name="Work email" type="email" autoComplete="email" required /></label></div>
   <div className="field-pair"><label>Organization<input name="Organization" autoComplete="organization" required /></label><label>Role<select name="Role" defaultValue="" required><option value="" disabled>Select a role</option><option>Quality operations</option><option>Process quality</option><option>Batch records and controls</option><option>Batch system integration</option><option>Other</option></select></label></div>
   {kind==="guided"&&<label>Product or workflow<select name="Product" defaultValue={product}>{products.map(p=><option key={p.title}>{p.title}</option>)}<option>Whole review workflow</option></select></label>}
   {kind==="contact"&&<label>Topic<select name="Topic"><option>Product question</option><option>Batch system partnership</option><option>Privacy and permissions</option><option>Other</option></select></label>}
   {(kind==="pilot"||kind==="guided")&&<label>Available record types<select name="Records" defaultValue="" required><option value="" disabled>Select available records</option><option>Tickets, valve events, batch sheets, transfers and circuit maps</option><option>Changeover tickets and batch sheets</option><option>Valve events and transfer records</option><option>Approved circuit maps and aliases</option><option>Other combination</option><option>Still confirming availability</option></select></label>}
   <label>{kind==="contact"?"Your question":kind==="feedback"?"What would make this review more useful?":"Where does the review slow down? (optional)"}<textarea name="Message" rows="3" maxLength="1400" required={kind==="contact"||kind==="feedback"} placeholder="Leave out confidential plant and batch information."/></label>
   <label className="checkbox"><input name="Follow-up permission" value="Yes" type="checkbox" required /> Permit follow-up about this request</label>
   <button className="button dark">{config[kind][0]}</button>
   <p className="form-note">Local preview only. Nothing is sent. <a href="/privacy">Privacy</a></p>
   {draft&&<div className="draft" role="status"><strong>{config[kind][1]} · Draft ready</strong><p>{draft}</p><button type="button" className="text-link" onClick={()=>download(new Blob([draft],{type:"text/plain"}),"coatingcircuit-request.txt")}>Save a copy</button></div>}
 </form>
}
