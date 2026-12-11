import React, { useEffect, useRef, useState } from "react";
import { products, stages } from "./data.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const railMedia = "(min-width: 1000px) and (min-height: 690px) and (prefers-reduced-motion: no-preference)";

export function useChapters() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set();
    document.querySelectorAll("main>section:not(.products)").forEach(el=>el.classList.add("page-shot"));
    let frame = 0;
    function update() {
      frame = 0;
      if (reduced.matches) return;
      const h = innerHeight;
      for (const el of visible) {
        const box = el.getBoundingClientRect();
        const pass = clamp((h - box.top) / (h + box.height), 0, 1);
        el.style.setProperty("--pass", pass.toFixed(3));
        el.style.setProperty("--depth", (pass - .5) * 54 + "px");
      }
    }
    function queue() {
      if (!frame && visible.size && !reduced.matches) frame = requestAnimationFrame(update);
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add("arrived");
          visible.add(target);
        } else visible.delete(target);
      }
      queue();
    }, { rootMargin: "45px 0px" });
    document.querySelectorAll("[data-reveal], [data-scene],main>section:not(.products),.inner-photo").forEach(el => observer.observe(el));
    addEventListener("scroll", queue, { passive:true });
    addEventListener("resize", queue);
    reduced.addEventListener("change", queue);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      reduced.removeEventListener("change", queue);
      cancelAnimationFrame(frame);
    };
  }, []);
}

export function RouteDiagram({ variant = "both" }) {
  return <svg className={"route-diagram route-" + variant} viewBox="0 0 600 235" role="img" aria-label="Production A still needs a record. The cited check belongs to Standby B.">
    <defs><pattern id={"grid-" + variant} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" strokeOpacity=".13" strokeWidth="1" /></pattern></defs>
    <rect width="600" height="235" fill={"url(#grid-" + variant + ")"} />
    <text x="28" y="112">Shared circuit</text>
    <path className="route-stem" d="M28 132H183" fill="none" />
    <path className="route-open" d="M183 132C239 132 226 66 280 66H568" fill="none" />
    <path className="route-cited" pathLength="1" d="M183 132C239 132 226 185 280 185H568" fill="none" />
    <circle cx="28" cy="132" r="5" className="route-node" /><circle cx="183" cy="132" r="5" className="route-node" />
    <text x="286" y="52">Production A</text><text x="286" y="172">Standby B</text>
    <rect x="559" y="57" width="18" height="18" rx="1" className="route-gap" />
    <circle cx="568" cy="185" r="9" className="route-confirmed" />
    <text x="555" y="92" textAnchor="end" className="route-meta">Record requested</text>
    <text x="555" y="211" textAnchor="end" className="route-meta">Check recorded</text>
  </svg>;
}

function ProductArt({ index }) {
  if (index === 0) return <RouteDiagram variant="product" />;
  if (index === 1) return <div className="product-rows" aria-label="Source timeline">
    {stages.map((s,i)=><div className={i===1?"is-cited":""} key={s.title}><span>{s.title}</span><span className="mono">{s.time}</span></div>)}
  </div>;
  if (index === 2) return <div className="product-exception"><span className="mono">EXCEPTION · CC-154-027</span><strong>Production A</strong><span className="open-state"><i /> Record requested</span><p>Assigned to the process reviewer</p></div>;
  return <div className="product-document"><span className="mono">CARRYOVER RECORD</span><strong>Reviewed finding</strong><div><span>Standby B</span><span>Check recorded</span></div><div><span>Production A</span><span>Request open</span></div></div>;
}

const productPhotos = ["control","coatings","check","entrance"];

export function Products() {
  const [active,setActive] = useState(0);
  const section = useRef(null);
  const frame = useRef(null);
  const track = useRef(null);
  const state = useRef({travel:0, pinTop:0, offsets:[]});
  useEffect(() => {
    const el=section.current, viewport=frame.current, list=track.current;
    const mq=matchMedia(railMedia);
    let raf=0;
    function render() {
      raf=0;
      if (!mq.matches || document.documentElement.classList.contains("motion-off")) return;
      const s=state.current;
      const y=s.pinTop-el.getBoundingClientRect().top;
      const x=clamp(y,0,s.travel);
      if (y < -innerHeight || y > s.travel + innerHeight) return;
      el.style.setProperty("--rail-shift",-x + "px");
      el.style.setProperty("--rail-progress",s.travel ? (x/s.travel).toFixed(3) : "0");
      let nearest=0;
      for (let i=1;i<s.offsets.length;i++) if (Math.abs(s.offsets[i]-x)<Math.abs(s.offsets[nearest]-x)) nearest=i;
      setActive(previous=>previous===nearest?previous:nearest);
    }
    function queue() { if (!raf) raf=requestAnimationFrame(render); }
    function measure() {
      if (!mq.matches || document.documentElement.classList.contains("motion-off")) {
        el.style.removeProperty("--rail-distance");
        el.style.removeProperty("--rail-shift");
        return;
      }
      const travel=Math.max(0,list.scrollWidth-viewport.clientWidth);
      const pinTop=parseFloat(getComputedStyle(el.querySelector(".product-pin")).top)||72;
      state.current={travel,pinTop,offsets:Array.from(list.children,c=>Math.min(travel,c.offsetLeft-list.firstElementChild.offsetLeft))};
      el.style.setProperty("--rail-distance",travel+"px");
      queue();
    }
    const observer=new ResizeObserver(measure);
    observer.observe(viewport);
    addEventListener("motion-settings",measure);
    mq.addEventListener("change",measure);
    addEventListener("scroll",queue,{passive:true});
    measure();
    return ()=>{removeEventListener("motion-settings",measure);observer.disconnect();mq.removeEventListener("change",measure);removeEventListener("scroll",queue);cancelAnimationFrame(raf);};
  },[]);
  function show(i, behavior) {
    if(!matchMedia(railMedia).matches) return;
    const {pinTop,offsets}=state.current;
    if(offsets[i]==null) return;
    const area=section.current.getBoundingClientRect();
    window.scrollTo({top:scrollY+area.top-pinTop+offsets[i],behavior});
  }
  function keepFocus(e,i) {
    const bounds=e.target.getBoundingClientRect(), visible=frame.current.getBoundingClientRect();
    if(bounds.left<visible.left || bounds.right>visible.right) show(i,"instant");
  }
  return <section id="products" className="products cinematic-products cream" ref={section}>
    <div className="product-pin">
      <header className="wrap product-heading">
        <div><span className="eyebrow">PRODUCTS</span><h2>Four products for the changeover record.</h2></div>
        <div className="rail-controls" role="group" aria-label="Choose a product to bring into view">
          {products.map((p,i)=><button type="button" key={p.title} aria-label={p.title} aria-pressed={active===i} onClick={()=>show(i,"smooth")}><img src={`/media/${productPhotos[i]}-mobile.webp`} alt="" loading="lazy" /><span>{p.title}</span></button>)}
        </div>
      </header>
      <div ref={frame} className="product-window">
        <div ref={track} className="product-rail">
          {products.map((p,i)=><article key={p.title} onFocusCapture={e=>keepFocus(e,i)} className={"chapter-product " + p.className + (active===i?" in-view":"")}>
            <picture className="chapter-background">
              <source media="(max-width: 660px)" srcSet={`/media/${productPhotos[i]}-mobile.webp`} />
              <img src={`/media/${productPhotos[i]}.webp`} alt="" loading="lazy" />
            </picture>
            <div className="chapter-product-copy"><span className="eyebrow">{p.tag}</span><h3>{p.title}</h3><p>{p.body}</p>
              <a className="text-link" href={"/products/"+p.title.toLowerCase().replaceAll(" ","-")}>Explore {p.title} ↗</a>
            </div>
            <div className="chapter-product-art"><ProductArt index={i} /></div>
          </article>)}
        </div>
      </div>
      <div className="rail-status wrap" aria-hidden="true"><span className="mono">0{active+1} / 04</span><span className="rail-meter"><i /></span></div>
    </div>
  </section>;
}
