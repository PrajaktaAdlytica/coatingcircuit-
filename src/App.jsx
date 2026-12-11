import { Team } from "./Team";
import React, { useRef, useState } from "react";
import { faq, roles, useCases } from "./data.js";
import { Workbench, PilotForm } from "./Review.jsx";
import { Products } from "./Chapters.jsx";

import { SourceGallery, EventReplay, CaseMap, ScopePlanner, Checklist, Library } from "./Visuals.jsx";
import { Camera } from "./Camera.jsx";
import Opening from "./Opening.jsx";

function Intro({ label, title, children }) {
  return <header className="section-intro"><span className="eyebrow">{label}</span><h2>{title}</h2>{children && <p>{children}</p>}</header>;
}

function Media({ name, alt, lazyLoad = true }) {
  return <picture><source media="(max-width: 660px)" srcSet={'/media/' + name + '-mobile.webp'} /><img src={'/media/' + name + '.webp'} alt={alt} loading={lazyLoad ? "lazy" : "eager"} fetchPriority={lazyLoad ? "auto" : "high"} /></picture>;
}

function Film({ name, alt, caption = "" }) {
  return <figure className="chapter-film" data-scene data-reveal="film"><div className="film-image"><Media name={name} alt={alt} /></div>{caption && <figcaption>{caption}</figcaption>}</figure>;
}

function Choices({ items, label }) {
  const [active, setActive] = useState(0);
  return <div className="choice-widget">
    <div role="group" aria-label={label} className="switchers">{items.map((item,i)=><button key={item.title} type="button" aria-pressed={i === active} onClick={()=>setActive(i)}>{item.title}</button>)}</div>
    <div className="choice-copy" aria-live="polite"><p>{items[active].detail}</p><a className="text-link" href={items[active].to}>{items[active].action}</a></div>
  </div>;
}

export function Home() {
  const feedback = useRef(null);
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  return <>
    <main id="content">
      <Opening />
      <Camera name="records"><SourceGallery embedded /></Camera>
      <Products />
      <Camera name="platform"><EventReplay embedded /></Camera>
      <section id="workbench" className="section cream workbench-section" data-scene><div className="wrap"><Intro label="WORKBENCH" title="Open a changeover in the workbench.">Inspect the record, review the finding, and carry the open question forward.</Intro><div data-reveal="frame"><Workbench /><a className="text-link full-demo" href="/demo">Open the full review workspace ↗</a></div></div></section>
      <Camera name="case"><CaseMap embedded /></Camera>
      <section id="use-cases" className="section cream"><div className="wrap two-col">
        <Film name="check" alt="A gloved technician inspecting a coating-line equipment tag" />
        <div data-reveal="titles"><Intro label="USE CASES" title="Where to start on a coatings line." /><Choices items={useCases} label="Choose a use case" /></div>
      </div></section>
      <section id="teams" className="section soft teams-chapter"><div className="wrap">
        <Film name="control" alt="Illustrative coating line control room viewed through safety glass" />
        <div className="two-col team-choices" data-reveal="titles"><Intro label="TEAMS" title="Each team works from the same evidence." /><Choices items={roles} label="Choose a review role" /></div>
        <Team showPageLink />
      </div></section>
      <Camera name="scorecard"><section className="section chocolate"><div className="wrap">
        <Intro label="EVALUATION SCORECARD" title="Measure accuracy and reviewer time on the same cases.">Replay 35 closed changeovers across two circuits. Compare each review against your strongest existing workflow.</Intro>
        <ScopePlanner />
      </div></section></Camera>
      <section className="chocolate compare-tail"><div className="wrap">
        <div id="comparison" className="table-scroll" tabIndex={0} aria-label="Workflow comparison"><table><caption>Workflow comparison</caption><thead><tr><th>Review step</th><th>Current process</th><th>CoatingCircuit preview</th></tr></thead><tbody>
          <tr><th scope="row">Find the records</th><td>Open available tickets, events and transfers.</td><td>Inspect sources and revisions together.</td></tr>
          <tr><th scope="row">Confirm the branch</th><td>Consult approved drawings and aliases.</td><td>Inspect the suggested path and cited source.</td></tr>
          <tr><th scope="row">Hand off the review</th><td>Record the finding and next action.</td><td>Carry the owner, request, and record into export.</td></tr>
        </tbody></table></div>
      </div></section>
      <section id="system-fit" className="section cream"><div className="wrap two-col" data-reveal>
        <div><Intro label="SYSTEM FIT" title="Start with approved exports and a known circuit.">Use the evidence your team already works with. Confirm which records it can provide and how the events line up in time.</Intro>
          <div className="record-flow" aria-label="Review data flow" data-reveal="trace"><span>Source exports</span><i aria-hidden="true" /><span>Approved topology</span><i aria-hidden="true" /><span>QA review</span></div></div>
        <Checklist />
      </div></section>
      <section id="pilot" className="section blue pilot-image"><div className="wrap" data-reveal>
        <Intro label="PAID PILOT" title="Run a retrospective with your QA team.">Agree the cases, baseline and scoring criteria before comparing the two workflows.</Intro><a className="text-link full-demo" href="/pilot">See the pilot plan ↗</a>
        <ol id="rollout" className="rollout" data-reveal="trace"><li><strong>Scope</strong><p>Identify the two circuits, data owner and reviewer.</p></li><li><strong>Prepare</strong><p>Confirm topology, source times and scoring rules.</p></li><li><strong>Replay</strong><p>Review the same cases under both workflows.</p></li><li><strong>Decide</strong><p>Assess the evidence and whether to expand.</p></li></ol>
      </div></section>
      <section id="pricing" className="section cream"><div className="wrap two-col">
        <div><Intro label="PRICING" title="Start with a scoped evaluation." /><Film name="coatings" alt="Dusty Blue, Chocolate, and Soft Cream powder-coated samples with exposed steel edges" /></div>
        <div className="commercial readiness-sheet" data-reveal="frame"><div><span>Paid evaluation</span><strong>Agreed after scoping</strong></div><div><span>Proposed annual software price</span><strong>US$54,000</strong></div><p>The annual figure is a pricing hypothesis. Billing scope and implementation effort are confirmed during discovery.</p><a className="button dark" href="/pilot#request">Discuss pilot pricing</a></div>
      </div></section>
      <section id="reviews" className="section soft"><div className="wrap" data-reveal>
        <Intro label="REVIEWER PERSPECTIVES" title="What would make your changeover review easier?">Explore the sample, then share what your team would need before using the evidence in a pilot.</Intro>
        <div className="questions-field"><div className="review-image"><Film name="check" alt="Detail of a coating-line quality inspection" /></div><div className="case-grid questions"><div><span className="eyebrow">Quality operations</span><p>What outcome would justify testing this on another line?</p></div><div><span className="eyebrow">Process quality</span><p>Which source would you inspect first?</p></div><div><span className="eyebrow">Controls</span><p>What would verify the alias and event time?</p></div></div></div>
        <button className="button dark" id="feedback" onClick={()=> {setFeedbackSaved(false);feedback.current.showModal();}}>Share workflow feedback</button>
      </div></section>
      <section id="about" className="section chocolate about" data-scene><div className="wrap two-col" data-reveal="titles">
        <Intro label="ABOUT COATINGCIRCUIT" title="Built around the question QA has to answer.">We’re focused on how coatings quality teams review changeover evidence, find the records that need follow-up, and make the original sources easier to inspect.</Intro>
        <div id="company-team" className="team-contact"><Film name="control" alt="Illustrative coatings manufacturing control station" /><h3>Talk with CoatingCircuit</h3><p>Discuss the evidence problem, implementation context, or a batch-system partnership.</p><a className="text-link" href="/team">Meet the team</a></div>
      </div></section>
      <Library />
      <section id="faq" className="section soft"><div className="wrap two-col"><div><Intro label="FAQ" title="Before you bring a case." /><Film name="detail" alt="" /></div><div className="faqs">{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
      <section id="pilot-request" className="section intake cream"><div className="wrap two-col"><div><Intro label={<><img src="/media/brand/mark-chocolate.svg" alt="" width="24" height="24" className="intake-mark" />PILOT INTAKE</>} title="Which changeovers would you replay?">Tell us which evidence your team can access and what your QA reviewer needs to establish.</Intro><Film name="entrance" alt="Dusk seen from inside an illustrative coatings factory" /></div><PilotForm /></div></section>
      <section className="closing" data-scene><div className="closing-photo"><Media name="entrance" alt="" /></div><div className="wrap"><h2>Follow the evidence<br />to the right branch.</h2><div><a className="button light" href="/demo">Explore the demo</a><a className="button outline" href="/pilot#request">Request a paid pilot</a></div></div></section>
    </main>
    <dialog ref={feedback} className="feedback-dialog" aria-labelledby="feedback-title">
      <h2 id="feedback-title">Share workflow feedback</h2>
      <p>When did this gap last delay a decision?</p>
      <form onSubmit={(e)=>{e.preventDefault();e.currentTarget.reset();setFeedbackSaved(true);}}>
        <label>What should the reviewer see?<textarea rows="4" required placeholder="Describe the review step without including confidential records." /></label>
        <button className="button dark">Save preview feedback</button>
      </form>
      {feedbackSaved && <p role="status">Preview complete. Your feedback was not sent.</p>}
      <button type="button" className="text-link" onClick={()=>feedback.current.close()}>Close</button>
    </dialog>
  </>;
}
