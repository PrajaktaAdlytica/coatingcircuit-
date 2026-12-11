import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { initialEntry, LiquidMirror } from "./LiquidMirror.jsx";
import { stages } from "./data.js";

const Assembly = lazy(() => import("./EvidenceModel.jsx"));
const chapterStops = [2.05, 3.25, 4.73];
const verbs = ["Record", "Trace", "Compare"];
const mediaQuery = "(prefers-reduced-motion: reduce), (max-height: 510px)";
const clamp = n => Math.min(1, Math.max(0, n));

export function phase(value, start, end) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function Photograph({ name, alt }) {
  return <picture>
    <source media="(max-width:660px)" srcSet={`/media/${name}-mobile.webp`} />
    <img src={`/media/${name}.webp`} alt={alt} fetchPriority={name === "hero" ? "high" : "auto"} />
  </picture>;
}

export default function Opening() {
  const run = useRef(null);
  const stage = useRef(null);
  const camera = useRef(null);
  const [paused,setPaused] = useState(false);
  const [reduced,setReduced] = useState(() => matchMedia(mediaQuery).matches);
  const [current,setCurrent] = useState(0);
  const [view,setView] = useState("factory");
  const [loadModel,setLoadModel] = useState(false);
  const still = reduced || paused;
  const [entry, setEntry] = useState(() => reduced ? "ready" : initialEntry());
  const playing = !still && entry !== "ready" && entry !== "arrived";
  const position = useRef(0);
  useEffect(() => {
    if (still) setEntry("ready");
  }, [still]);

  useEffect(() => {
    if (playing) return;
    const warmup = setTimeout(() => setLoadModel(true), 700);
    return () => clearTimeout(warmup);
  }, [playing]);

  function replay() {
    window.scrollTo({top: 0, behavior: "instant"});
    setEntry("liquid");
  }

  useEffect(()=>{
    document.documentElement.classList.toggle("motion-off",paused);
    window.dispatchEvent(new Event("motion-settings"));
    return ()=>document.documentElement.classList.remove("motion-off");
  },[paused]);

  useEffect(() => {
    const media = matchMedia(mediaQuery);
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const container = run.current;
    const screen = stage.current;
    const header = document.querySelector(".site-header");
    let frame;
    function draw() {
      frame = 0;
      const bounds = container.getBoundingClientRect();
      header.classList.toggle("over-film", bounds.bottom > header.offsetHeight + 160);
      if (still) {
        setLoadModel(true);
        return;
      }
      if (bounds.bottom < -innerHeight) return;
      const p = clamp(-bounds.top / Math.max(1, bounds.height - screen.offsetHeight)) * 5;
      position.current = p;
      if (p > .18) setLoadModel(true);
      const style = screen.style;
      const push = phase(p, 0, 1.06);
      const cut = phase(p, .26, .86);
      const extract = phase(p, 1.17, 1.92);
      style.setProperty("--push", push);
      style.setProperty("--cut", cut);
      style.setProperty("--pull", extract);
      style.setProperty("--hero-out", phase(p, .02, .44));
      style.setProperty("--problem-in", phase(p, .49, .86));
      style.setProperty("--problem-out", phase(p, 1.19, 1.58));
      style.setProperty("--assembly-in", phase(p, 1.43, 1.88));
      style.setProperty("--stage-progress", clamp((p - 1.7) / 3.3));
      const active = p < 2.77 ? 0 : p < 3.82 ? 1 : 2;
      setCurrent(active);
      setView(p < .51 ? "factory" : p < 1.57 ? "detail" : "assembly");
      camera.current?.seek(p);
    }
    function queue() { if (!frame) frame = requestAnimationFrame(draw); }
    const resize = new ResizeObserver(queue);
    resize.observe(container);
    addEventListener("scroll", queue, {passive:true});
    addEventListener("resize", queue);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      header.classList.remove("over-film");
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [still]);

  useEffect(() => {
    let frame;
    const syncAnchor = () => {
      const target = location.hash.slice(1);
      const source = ["evidence","valve-event","batch-transfer"].indexOf(target);
      if (source < 0 && target !== "problem") return;
      if (still && source >= 0) setCurrent(source);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.getElementById(still && source >= 0 ? "evidence" : target)?.scrollIntoView({behavior:"instant"});
      });
    };
    syncAnchor();
    if (still) addEventListener("hashchange", syncAnchor);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("hashchange", syncAnchor);
    };
  }, [still]);

  function choose(i) {
    if (still) {
      setCurrent(i);
      camera.current?.seek(chapterStops[i]);
      return;
    }
    const box = run.current.getBoundingClientRect();
    const distance = box.height - stage.current.offsetHeight;
    window.scrollTo({top:scrollY + box.top + distance * chapterStops[i] / 5, behavior:"smooth"});
  }
  const selected = stages[current];
  return <div ref={run} className={"film-run" + (still ? " still" : "")}>
    {!still && <><span id="problem" className="film-anchor problem-anchor"/><span id="evidence" className="film-anchor evidence-anchor"/><span id="valve-event" className="film-anchor valve-anchor"/><span id="batch-transfer" className="film-anchor transfer-anchor"/></>}
    <div className="film-screen" ref={stage} data-entry={still ? "ready" : entry}>
      <section className="hero factory-scene" inert={!still && view !== "factory"} aria-labelledby="hero-title">
        <div className="hero-image">
          <Photograph name="hero" alt="Coating vessels beside the skylit factory aisle" />
          {playing && <LiquidMirror setEntry={setEntry} />}
        </div>
        <div className="hero-shade" />
        <div className="hero-layout">
          <div className="hero-copy">
            <h1 id="hero-title">Verify the flush covered<span className="desktop-break"> </span>the circuit that fed the batch.</h1>
            <p>See what happened between the completed ticket and the next batch.</p>
            <a className="button light" href="/demo">Explore the demo</a>
          </div>
          <div className="hero-case">
            <a href="#case">The standby-branch case</a>
            <span className="mono">DEMO · SIMULATED DATA</span>
            {!reduced && <div className="hero-controls">
              <button className="motion-toggle" aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
              {!paused && <button type="button" className="replay-film" onClick={replay} aria-label="Replay opening film" title="Replay opening film">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 10a8.25 8.25 0 1 1 1 7M4 4v6h6" />
                  <path d="M10 9v6l5-3Z" fill="currentColor" stroke="none" />
                </svg>
              </button>}
            </div>}
          </div>
        </div>
      </section>
      <section className="detail-scene" id={still ? "problem" : undefined} inert={!still && view !== "detail"}>
        <Photograph name="detail" alt="Bolted access flange on a blue-coated vessel" />
        <div className="detail-copy">
          <span className="eyebrow">The evidence gap</span>
          <h2>Flush complete.<br/><em>Which branch?</em></h2>
          <p>The batch ticket says the flush was approved. The equipment history puts one check on the standby branch.</p>
          <a className="text-link" href="#case">The standby-branch case</a>
        </div>
      </section>
      <section id={still ? "evidence" : undefined} className="assembly-scene" inert={!still && view !== "assembly"} aria-label="One changeover, three records">
        <div className="draft-grid" aria-hidden="true" />
        <div className="assembly-stage">
          <div className="assembly-backup"><Photograph name="coatings" alt="Three steel layers represent the ticket, valve event and transfer record" /></div>
          {loadModel && <Suspense fallback={null}><Assembly ref={camera} start={still ? chapterStops[current] : position.current} still={still} /></Suspense>}
        </div>
        <div className="evidence-key">
          <span className="key-name">One changeover.<br/>Three records.</span>
          <div className="source-nav" role="group" aria-label="Select an evidence layer">
            {stages.map((s,i)=><button key={s.title} id={still && i>0 ? ["","valve-event","batch-transfer"][i] : undefined} onClick={()=>choose(i)} aria-pressed={current===i} aria-label={s.action}>
              <span className="mono">0{i+1}</span><span>{s.title}</span>
            </button>)}
          </div>
        </div>
        <div className="film-id mono">SC-02 &nbsp; / &nbsp; CC-154-027<br/>DEMO · SIMULATED DATA</div>
        <div className="evidence-detail" key={current} aria-live="polite">
          <span className="mono">{selected.short}</span>
          <h3>{selected.flag}</h3>
          <p>{selected.desc}</p>
          {current === 2 && <a className="text-link" href="/demo">Review the gap</a>}
        </div>
        <div className="film-word" aria-hidden="true"><span key={current}>{verbs[current]}</span></div>
        <div className="film-progress" aria-hidden="true"><i/></div>
      </section>
    </div>
  </div>;
}
