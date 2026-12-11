import { Team } from "./Team";
import React,{useState} from "react";
import {products,faq,stages,useCases} from "./data.js";
import {Workbench,PilotForm} from "./Review.jsx";
import {ScopePlanner,CaseMap,Checklist,Library,EventReplay} from "./Visuals.jsx";
import {RouteDiagram} from "./Chapters.jsx";

const slug=p=>p.title.toLowerCase().replaceAll(" ","-");
const path=i=>"/products/"+slug(products[i]);
const specs=[
 ["Put historical valve names on the right branch.","detail","Inspect the sample crosswalk","/demo?source=map",
  "The controls lead supplies approved topology, tag names, equipment aliases and revision dates.",
  "Compare the event date with the approved revision. Follow each old tag to its line, vessel and branch.",
  "The analyst gets a versioned mapping for reconciliation. An ambiguous alias remains open.",
  "Which name applied on 2 December?","V-BX17 appears in row 147 of the event export. The crosswalk effective 28 November maps it to VB-217 on Standby B. The original name stays visible beside the approved one.",
  "What happens after a line changes?","Controls must confirm each effective revision. A later name cannot establish the route of an earlier check."],
 ["Find the branch behind the flush record.","coatings","Explore the demo","/demo",
  "Start with the ticket, event sequence, batch sheet, transfer and approved circuit map.",
  "Align source clocks. Rank the plausible paths for the recorded check and cite the equipment step that distinguishes them.",
  "Process quality reviews the suggested branch and identifies the verification record still needed.",
  "A complete ticket, a different branch.","The valve check at 06:18:42 maps to Standby B. The transfer at 06:31:08 places the batch on Production A. That transfer supports the batch route but cannot verify the earlier check.",
  "Does a suggested path release the batch?","No. Authorized QA decides disposition. The preview offers no operating or purge instructions."],
 ["Give every exception a next action.","check","Inspect an open exception","/demo?case=031",
  "Open a cited contradiction, the affected equipment step, and the name of the process reviewer.",
  "Assign the gap to a reviewer. Ask the record owner for the specific evidence that could settle it.",
  "The next shift sees the reviewer’s decision alongside the outstanding request, even after the finding is reviewed.",
  "A shared tag leaves two possible paths.","V-X09 identifies a shared selector. The event clock has no verified offset. Mara Sen keeps the case open and requests the branch state and clock history from Dev Rao.",
  "Can a reviewed finding still have an open request?","Yes. The reviewer can confirm what the evidence supports while waiting for a different record."],
 ["Hand over the timeline and the open questions.","entrance","Preview the record","/demo?view=export",
  "Bring the review decision, source revisions, assigned owner, open questions and agreed export permissions.",
  "Read the chronology and check the request history before creating a reviewed copy.",
  "The next reviewer gets a dated record with citations, a reviewer decision and the evidence gap that still needs work.",
  "Preserve the gap across shifts.","A reviewer can acknowledge the Standby B finding while Production A verification stays open. The reviewed record carries both facts into the next shift.",
  "Can I export the unresolved case?","You can inspect its snapshot. A reviewed PDF is available only for the supported case once the finding has been reviewed."]
];
const solutions=[
 ["shared-circuit-changeovers","The batch took Branch A. Where was the check?","hero","Inspect the ticket’s verification field, then compare the event tag with the transfer line. A completed ticket can leave the production branch unverified.",1],
 ["valve-alias-revisions","Use the name that applied at the time.","detail","Check the event’s original tag and the effective date of the approved equipment map. If multiple paths remain plausible, ask controls for the selector history.",0],
 ["reviewer-handoffs","Leave the next shift a clear question.","control","Keep the observation, the evidence still needed and the person responsible together. A reviewed finding and an outstanding record request can coexist.",3]
];
function Hero({label,title,body,photo,action="Explore the demo",to="/demo",children}){
 return <section className={"inner-hero"+(children?" has-plate":"")} data-scene>
  <div className="inner-photo"><picture><source media="(max-width:660px)" srcSet={"/media/"+photo+"-mobile.webp"}/><img src={"/media/"+photo+".webp"} alt="" fetchPriority="high"/></picture></div>
  <div className="wrap inside"><div className="inner-title"><span className="eyebrow">{label}</span><h1>{title}</h1><p>{body}</p>
   <a className="button light" href={to}>{action}<span aria-hidden="true"> ↗</span></a></div>{children}</div></section>
}
function Rows({label,title,items,id,blue=false}){
 return <section id={id} className={"section detail-rows "+(blue?"blue":"cream")}><div className="wrap two-col">
 <div className="section-intro"><span className="eyebrow">{label}</span><h2>{title}</h2></div>
 <div className="rows">{items.map(([name,text,url],i)=><article key={name} data-reveal="titles"><span className="mono">0{i+1}</span><div><h3>{name}</h3><p>{text}</p>{url&&<a href={url} className="text-link">Explore {name} ↗</a>}</div></article>)}</div>
 </div></section>
}
function Close({title="Bring a closed case to the review.",to="/pilot#request",action="Request a paid pilot"}){
 return <section className="closing" data-scene><div className="closing-photo"><img src="/media/entrance.webp" loading="lazy" alt=""/></div><div className="wrap"><h2>{title}</h2><div><a className="button light" href={to}>{action}</a><a className="button outline" href="/demo">Explore the demo</a></div></div></section>
}
function Questions({items=faq}){
 return <section className="section soft"><div className="wrap two-col"><div className="section-intro"><span className="eyebrow">FAQ</span><h2>Before you start.</h2></div><div className="faqs">{items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
}
function ProductSurface({i}){
 const [option,choose]=useState(0);
 const controls=[["R07","R04"],["Valve check","Transfer"],["Open","Requested"],["Review","Sources"]][i];
 return <div className={"proof-plate plate"+i}>
   <div className="proof-label mono"><span>{["MAP","REPLAY","QUEUE","EXPORT"][i]} / 0{i+1}</span><span>DEMO · SIMULATED DATA</span></div>
   <div className="proof-body" key={option} aria-live="polite">
    {i===0&&<><strong>{option?"V-X09 → Shared":"V-BX17 → VB-217"}</strong><p>{option?"01 Dec 2026 · SC-03 · Branch unknown":"28 Nov 2026 · SC-02 · Standby B"}</p>{!option?<RouteDiagram variant="alias"/>:<div className="plate-row"><span>Selector history</span><b>Required</b></div>}</>}
    {i===1&&<><strong>{option?"Production A":"Standby B"}</strong><p>{option?"The transfer identifies the batch route.":"The event identifies the recorded check."}</p>{[1,0,2].map(k=><div className={"plate-row"+(k===(option?2:1)?" lit-row":"")} key={k}><span>{stages[k].title}</span><time className="mono">{stages[k].time}</time></div>)}</>}
    {i===2&&<><strong>CC-154-031</strong><p>Selector history and verified time required.</p>{[["Reviewer","Mara Sen"],["Record owner","Dev Rao"],["Evidence request",option?"Requested":"Needed"],["Finding","Unresolved"]].map(([a,b])=><div className="plate-row" key={a}><span>{a}</span><b>{b}</b></div>)}</>}
    {i===3&&<><strong>Carryover · C-4027</strong><p>Example reviewed record</p>{(option?[["Map","MAP-SC02 R07"],["Event","VE-SC02-1202"],["Transfer","TR-4027"]]:[["Standby B","Reviewed"],["Production A","Record open"],["Reviewer","Mara Sen"]]).map(([a,b])=><div key={a} className="plate-row"><span>{a}</span><b>{b}</b></div>)}</>}
   </div>
   <div className="proof-actions">{controls.map((s,k)=><button key={s} aria-pressed={k===option} onClick={()=>choose(k)}>{s}</button>)}</div>
 </div>
}
function ProductCapture({index,title}){
 const modal=React.useRef(null);
 return <div className="capture">
   <button className="text-link" onClick={()=>modal.current.showModal()}>View {title} screenshot ↗</button>
   <dialog ref={modal} aria-label={title+" screenshot"}>
     <header><strong>{title}</strong><button className="text-link" onClick={()=>modal.current.close()}>Close</button></header>
     <img loading="lazy" src={"/media/preview-"+index+".jpg"} width="1440" height="1050" alt={title+" in the simulated review workspace"}/>
   </dialog>
 </div>
}
function ProductPage({i}){
 const p=products[i],d=specs[i],next=(i+1)%4;
 return <><Hero label={"PRODUCT 0"+(i+1)+" / "+p.title} title={d[0]} body={p.body} photo={d[1]} action={d[2]} to={d[3]}><ProductSurface i={i}/></Hero>
 <Rows label={p.title} title={["A reference for every tag.","From ticket to cited finding.","Track the unanswered question.","A record the next shift can use."][i]} items={[["Inputs",d[4]],["Review",d[5]],["Handoff",d[6]]]}/>
 <section className="section chocolate sample-case"><div className="wrap"><div className="section-intro"><span className="eyebrow">SAMPLE CASE &nbsp; / &nbsp; {i===2?"CC-154-031":"CC-154-027"}</span><h2>{d[7]}</h2><p>{d[8]}</p><a className="text-link" href={d[3]}>{d[2]} ↗</a></div>
 <ProductCapture index={i} title={p.title}/><Workbench product={i}/></div></section>
 <Questions items={[[d[9],d[10]],faq[0],faq[4]]}/>
 <section className="product-next"><div className="wrap"><a className="text-link" href={"/request-demo?product="+slug(p)}>Request a guided demo</a><a href={path(next)}>Next · {products[next].title} →</a></div></section>
 <Close/></>
}
function Score(){
 return <section className="section chocolate" id="scorecard"><div className="wrap"><div className="section-intro"><span className="eyebrow">PLANNED EVALUATION</span><h2>Agree on the score before the replay.</h2><p>Use the same 35 closed cases in both workflows. Document exclusions and ask QA to establish the reference branch independently.</p></div><ScopePlanner/>
 <div className="evaluation">{[["Branch accuracy","Correct assignments divided by cases with a known branch."],["False attribution","Count wrong assignments and claims made on insufficient evidence."],["Unresolved cases","Measure how often genuinely ambiguous cases stay open."],["Reviewer time","Compare active minutes per case. Record waiting time separately."],["Setup effort","Track mapping, clock alignment and specialist review time."]].map(([a,b])=><div key={a}><b>{a}</b><span>{b}</span><span className="mono">PENDING</span></div>)}</div></div></section>
}
function FormIdentity({ label }) {
 return <div className="form-identity">
   <img src="/media/brand/logo-chocolate.svg" alt="CoatingCircuit" />
   <span className="eyebrow">{label}</span>
 </div>;
}
function Intake({kind="pilot",title="Which changeovers would you replay?",description="Identify the records available for a retrospective. Keep plant records and confidential details out of this form.",id="request"}){
 return <section id={id} className="section cream"><div className="wrap two-col"><div className="section-intro"><FormIdentity label="PREVIEW" /><h2>{title}</h2><p>{description}</p></div><PilotForm kind={kind}/></div></section>
}
const permissions=[["Data owner","Authorize the specific closed cases and the people allowed to supply, review and export the records."],["Batch records & controls","Validate the equipment map, effective alias revision and source clock alignment. Preserve original timestamps."],["Process quality analyst","Inspect the suggested path, cite disagreements and request evidence when a branch cannot be determined."],["Authorized QA","Decide disposition under plant procedures. CoatingCircuit supplies no purge instructions or equipment commands."]];
const prep=[["Scope","Name the budget owner, data owner and reviewer. Select two shared circuits and 35 representative closed changeovers."],["Prepare","Check topology, crosswalk versions and source clocks. Agree on the strongest current process and the tolerance for false assignments."],["Replay","Compare both workflows on the same cases. Include clear, conflicting and insufficient evidence. Measure active reviewer time."],["Decide","Review exclusions, disagreements and setup effort. Reuse approved mappings only where plant revisions and local controls support them."]];
function Preparation(){return <section className="section cream"><div className="wrap two-col"><div className="section-intro"><span className="eyebrow">PILOT PREPARATION</span><h2>Start with approved records.</h2><p>Agree on scoring, acceptable errors and a current-process baseline before the evaluation begins.</p><a href="/trust" className="text-link">Review permissions ↗</a></div><Checklist/></div></section>}
function Demo(){
 return <section id="workbench" className="section demo-stage"><div className="wrap"><div className="demo-intro"><div><span className="eyebrow">NORTHBANK COATINGS &nbsp; / &nbsp; SAMPLE WORKSPACE</span><h1>Changeover review</h1></div><a className="text-link" href="/request-demo">Request a guided demo ↗</a></div>
 <Workbench full/>
 <div className="demo-bottom"><p>All names and records are fictional. Decisions stay in this tab. Authorized QA retains batch disposition.</p><a className="text-link" href="/pilot#request">Request a paid pilot ↗</a></div>
 <details className="sample-account"><summary>Sample account & evaluation plan</summary><p>Northbank Coatings · Ellis Hart, Quality Operations Director</p><p>Dev Rao authorizes records. Mara Sen reviews evidence. The baseline combines batch review, historian exports and a controls specialist.</p><p>Proposed scope · 35 closed changeovers across two circuits. Next, obtain funding, confirm authorized access and agree on scoring with the named reviewer.</p></details></div></section>
}
function Access(){
 const [sent,setSent]=useState(false);
 return <section className="access"><div className="access-photo"><img src="/media/control.webp" alt="Illustrative plant control room"/><span className="mono">SC-02 &nbsp; / &nbsp; REVIEW WORKSPACE</span></div><div className="access-side"><form onSubmit={e=>{e.preventDefault();setSent(true)}}><FormIdentity label="CONCEPT" /><h1>Workspace sign in</h1><p>Use a work email to preview the secure-link flow. No credentials are collected or emails sent.</p><label>Work email<input type="email" placeholder="name@company.com" required onChange={()=>setSent(false)}/></label><button className="button dark">Preview sign-in link</button>{sent&&<p role="status">Link preview ready. Use the sample workspace to continue.</p>}<a className="button" href="/demo">Open sample workspace ↗</a><a className="text-link" href="/contact">Need help with access?</a></form></div></section>
}

function Policy({privacy}){
 const rows=privacy?[["The public sample","All case files and identities are invented. The demo stores simulated decisions and counts of selected actions in this tab’s session storage. Closing the tab ends that session. Reset sample clears both cases."],["Forms and feedback","Name, email, organization, permissions and workflow answers remain in the form. This preview has no submission service. Saving a copy creates a file on your device."],["Measurement","Local counters record actions such as a source inspection, reviewer decision or export. They exclude source contents, case notes and form values. No third-party analytics service is connected."],["Plant records","Do not enter confidential production information. Any future pilot needs a separate agreement on access, processing, retention, deletion and export."],["Questions","The contact page lets you prepare a privacy inquiry. It does not send an email."]]:[["Scope of this preview","CoatingCircuit demonstrates a proposed evidence-review workflow with invented source records. Product availability, evaluation fees and annual scope are subject to agreement."],["Human review","This sample cannot determine whether an actual flush occurred or whether a batch can be released. Only authorized plant QA decides disposition."],["Acceptable use","Use the preview to explore the supplied cases. Do not submit confidential or production data, or use the examples to operate equipment."],["Sample exports","Keep the simulated-data label with any shared example. The exported record is an illustration and carries no approval for production use."],["Commercial evaluation","A paid pilot requires separate authorization, funding and an agreed scoring plan. No subscription or payment is created here."]];
 return <section className="policy section"><div className="wrap"><span className="eyebrow">PREVIEW &nbsp; / &nbsp; 11 DEC 2026</span><h1>{privacy?"Privacy":"Preview terms"}</h1>{rows.map(([a,b])=><article key={a}><h2>{a}</h2><p>{b}</p></article>)}<a href="/contact" className="text-link">Contact CoatingCircuit ↗</a></div></section>
}
export function Page({route}){
 const i=products.findIndex((_,k)=>path(k)===route);
 if(i>=0)return <ProductPage i={i}/>;
 const solution=solutions.find(s=>route==="/solutions/"+s[0]);
 if(solution){const j=solution[4],d=specs[j];return <><Hero label="SOLUTIONS" title={solution[1]} body={solution[3]} photo={solution[2]} action={"Explore "+products[j].title} to={path(j)}><ProductSurface i={j}/></Hero><Rows label="WORKFLOW" title={d[7]} items={[["Collect the records",d[4]],["Trace the evidence",d[8]],["Carry the decision forward",d[6]]]}/><Close/></>}
 switch(route){
 case "/products":return <><Hero label="PRODUCTS" title="Four products. One changeover record." body="Map the equipment, compare the records, route exceptions and hand off the reviewed timeline." photo="control" action="Explore Flush Reconciliation" to={path(1)}/><section className="section cream"><div className="wrap offer-index">{products.map((p,k)=><article key={p.title} data-reveal="frame"><ProductSurface i={k}/><div><span className="eyebrow">{p.tag}</span><h2>{p.title}</h2><p>{p.body}</p><a className="text-link" href={path(k)}>Explore {p.title} ↗</a></div></article>)}</div></section><Close/></>;
 case "/platform":return <><Hero label="PLATFORM" title="See what supports each equipment step." body="A temporal model would align event sequences, batch sheets and transfers, then rank plausible paths. The preview shows the reasoning behind a sample finding." photo="detail" action="Replay the events" to="#platform"/><EventReplay/><Rows id="capabilities" label="CAPABILITIES" title="From the original tag to the QA decision." items={products.map((p,k)=>[p.title,p.body,path(k)])}/><Rows blue id="system-fit" label="SYSTEM FIT" title="Build on the records your plant uses." items={[["Source exports","Begin with authorized records from the batch system and historian. Direct integrations are outside this preview."],["Equipment and batch history",<>Compare the evidence already available from <a href="https://www.durr.com/en/products/paint-shop-application-technology/paint-application/color-changer">Dürr color-change equipment</a> and <a href="https://www.emerson.com/is/content/emerson/de/systems-and-software/deltav-distributed-control-system-dcs/product-data-sheets/documents/deltav-batch-software-suites.pdf">Emerson DeltaV Batch</a> with the pilot review.</>],["Review boundaries","Agree on the available topology, permissions and clock alignment before comparing paths.","/trust"]]}/><Close/></>;
 case "/solutions":return <><Hero label="SOLUTIONS" title="Where does your review get stuck?" body="Start with the problem your team needs to settle, from historical valve tags to unanswered requests at shift change." photo="check"/><Rows label="USE CASES" title="Choose the review you need." items={solutions.map(([key,title],k)=>[useCases[k].title,title,"/solutions/"+key])}/><Close/></>;
 case "/why-change":return <><Hero label="THE EVIDENCE GAP" title="A complete ticket can leave a branch unverified." body="On a shared circuit, a check may be recorded on one branch while a different branch feeds the batch." photo="hero" action="Trace the two branches" to="#case"/><CaseMap/><Rows label="WHAT TO CHECK" title="Which record is missing?" items={stages.map(s=>[s.title,s.desc])}/><Close/></>;
 case "/demo":return <Demo/>;
 case "/request-demo":return <><Hero label="GUIDED DEMO" title="Walk through a review with us." body="Choose the workflow you want to discuss. We’ll use the fictional standby-branch case to frame the conversation." photo="control" action="Plan a walkthrough" to="#request"/><Intake kind="guided" title="What should we walk through?" description="Choose a product and describe the part of your process you want to examine."/></>;
 case "/pilot":return <><Hero label="FLUSH RECONCILIATION / PAID PILOT" title="Replay 35 closed changeovers across two circuits." body="Compare the same cases with your strongest current review process. Agree on outcomes before reviewing the records." photo="hero" action="Request a paid pilot" to="#request"/><Rows label="PILOT PLAN" title="One retrospective, from scope to decision." items={prep}/><Score/><Preparation/><Intake/><Questions/></>;
 case "/results":return <><Hero label="EVALUATION & FEEDBACK" title="What would count as a better review?" body="The pilot will measure where reviewers agree, where they need more evidence and how long each decision takes. No outcomes have been measured yet." photo="check" action="View the scorecard" to="#scorecard"/><Score/><div id="reviews"><Intake id="feedback" kind="feedback" title="Where does the review slow down?" description="Tell us how you handle this step today and what would make the evidence easier to assess. Feedback is never published as a testimonial here."/></div></>;
 case "/pricing":return <><Hero label="PRICING" title="Start with a scoped evaluation." body="The pilot fee depends on the work required to prepare the records and compare both reviews." photo="coatings" action="Discuss pilot pricing" to="/pilot#request"><div className="price-plate"><span className="eyebrow">PROPOSED ANNUAL PRICE</span><strong>US$54,000</strong><p>Annual software hypothesis. Billing unit, setup effort and renewal criteria remain open for discussion.</p></div></Hero><Rows label="COMMERCIAL SCOPE" title="What goes into the proposal?" items={[["Sample preparation","Confirm the equipment revisions, export formats and effort to align clocks."],["Paid retrospective","Evaluate Flush Reconciliation across 35 closed cases on two circuits. Agree a separate fee before starting.","/pilot"],["Annual use","Define plants, lines and roles, and decide which approved crosswalks can be reused. Establish renewal criteria against measured evidence."]]}/><Questions/></>;
 case "/trust":return <><Hero label="RECORDS & PERMISSIONS" title="Agree who can supply, review and export." body="Begin with one authorized sample. Agree the data boundary before handling plant records." photo="control" action="Prepare a question" to="/contact"/><Rows label="RESPONSIBILITIES" title="Each decision has an owner." items={permissions}/><Preparation/><Questions/></>;
 case "/resources":return <><Hero label="RESOURCE LIBRARY" title="Prepare for your next quality review." body="Follow the annotated case, plan record access or explore the evaluation scorecard." photo="check" action="Browse resources" to="#resources"/><Library/><Questions/></>;
 case "/resources/standby-branch":return <><Hero label="ANNOTATED CASE  /  DEMO · SIMULATED DATA" title="How one valve tag changed the review." body="A ticket for C-4027 shows a complete flush. The event export points to a different branch. Follow the records from 2 December to identify the gap." photo="detail" action="Trace the two branches" to="#case"/><CaseMap/><Rows label="CC-154-027 / 02 DEC 2026" title="Read the events in sequence." items={[1,0,2].map(k=>[stages[k].time+" · "+stages[k].title,stages[k].desc])}/><EventReplay/><Close/></>;
 case "/resources/pilot-checklist":return <><Hero label="PILOT CHECKLIST" title="Which cases are ready for review?" body="Check the source records, permissions and time alignment for your two circuits. Mark the items your team has confirmed." photo="control" action="Open the checklist" to="#readiness"/><Preparation/><Rows blue title="Before the replay." label="EVALUATION GUIDE" items={prep}/><Close/></>;
 case "/about":return <><Hero label="ABOUT COATINGCIRCUIT" title="A shared record for coating-line changeovers." body="We’re exploring a specific problem for multi-line coatings manufacturers. Can quality teams establish which branch a recorded check covered?" photo="entrance" action="Talk with us" to="/contact"/><Rows label="RESEARCH STAGE" title="What we’re testing." items={[["The problem","A complete ticket and a branch-specific equipment record can tell different stories.","/why-change"],["The approach","Give the reviewer a timeline of versioned evidence, a suggested path and a place to record uncertainty.","/platform"],["The test","Compare closed cases with the strongest process already used by the plant. Publish outcomes only after measurement and permission.","/results"]]}/><Team/><Close/></>;
 case "/contact":return <><Hero label="CONTACT" title="Tell us about your changeover review." body="For questions about product fit, batch-system partnerships, record access or privacy, prepare a note for the team." photo="entrance" action="Prepare an inquiry" to="#request"/><Intake kind="contact" title="What would you like to discuss?" description="For an evaluation, start with the date of the last delayed decision and the types of closed cases you could replay."/></>;
 case "/sign-in":return <Access/>;
 case "/privacy":case "/terms":return <Policy privacy={route==="/privacy"}/>;
 default:return <><Hero label="404 / PAGE NOT FOUND" title="This route is missing." body="Return to the factory overview or open the sample workspace." photo="hero" action="Return home" to="/"/><Close/></>;
 }
}
