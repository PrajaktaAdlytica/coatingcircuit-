import React,{useLayoutEffect,useRef} from "react";

const cues={
  records:[".specimen-1 .engineering","01","V-BX17","The approved map places this valve on Standby B.","#products","Valve alias"],
  platform:[".plot-area","02","06:18:42","The valve check came 83 seconds before ticket approval.","#workbench","Equipment event"],
  case:[".circuit-stage svg","03","Standby B","The check belongs to B. The batch ran through A.","#use-cases","Branch attribution"],
  scorecard:[".dial","04","35 cases","Compare both reviews on the same two circuits.","#comparison","Pilot scope"]
};
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

export function Camera({name,children}){
  const track=useRef(null);
  const [selector,,headline,copy,next,tag]=cues[name];
  useLayoutEffect(()=>{
    const root=track.current,plane=root.querySelector(".camera-plane"),pin=root.querySelector(".camera-pin"),focus=plane.querySelector(selector);
    const mq=matchMedia("(prefers-reduced-motion: reduce), (max-height: 485px)");
    if(!focus)return;
    let data,frame=0,lastProgress;
    function measure(){
      root.classList.toggle("quiet",mq.matches||document.documentElement.classList.contains("motion-off"));
      if(root.classList.contains("quiet")){plane.style.transform="";root.style.setProperty("--zoom","0");root.style.setProperty("--caption","0");root.classList.remove("in-shot");return}
      // Measure in the neutral pose. All the graphics remain live, including the time cursor.
      lastProgress=undefined;
      plane.style.transform="none";
      const b=plane.getBoundingClientRect(),f=focus.getBoundingClientRect();
      if (!f.width || !f.height) return;
      const h=innerHeight,w=b.width,header=document.querySelector(".site-header").offsetHeight;
      const top=Math.min(header,h-b.height), span=Math.round(h*(w<760?.63:.93));
      const scale=name==="platform"?Math.min(w<750?1.62:2.14,1.16*w/f.width):
        name==="scorecard"?Math.min(4.5,Math.min(h*.99,w*1.25)/f.width):
        name==="case"?Math.min(2.7,Math.min((w<750?1.52:1.07)*w/f.width,h*1.12/f.height)):
        Math.min(5,Math.min(h*1.1/f.height,w*1.38/f.width));
      const cx=f.left-b.left+f.width*(name==="platform"?.4:.5),cy=f.top-b.top+f.height*(name==="case"?.46:.5);
      data={top,span,scale:Math.max(1.12,scale),cx,cy,x:w*(name==="scorecard"&&w>770?.65:.5),y:header+(h-header)*(w<740?.42:.45)-top};
      root.style.setProperty("--hold",span+"px");pin.style.top=top+"px";
      draw();
    }
    function draw(){
      frame=0;
      if(!data||root.classList.contains("quiet"))return;
      const {top,span,scale,cx,cy,x,y}=data;
      const raw=(top-root.getBoundingClientRect().top)/span;
      const progress=smooth((raw-.045)/.88);
      if(progress===lastProgress && (progress===0 || progress===1))return;
      lastProgress=progress;
      const z=1+(scale-1)*progress;
      const tx=(x-cx)*progress-cx*(z-1),ty=(y-cy)*progress-cy*(z-1);
      plane.style.transform=progress?`translate3d(${tx}px,${ty}px,0) scale(${z})`:"none";
      root.style.setProperty("--zoom",progress.toFixed(4));
      root.style.setProperty("--caption",smooth((raw-.42)/.43).toFixed(4));
      root.classList.toggle("in-shot",raw>.3);
    }
    function queue(){if(!frame)frame=requestAnimationFrame(draw)}
    const resize=new ResizeObserver(measure);resize.observe(plane);resize.observe(focus);

    const onFocus=()=>{if(root.classList.contains("in-shot"))root.scrollIntoView({behavior:"instant"})};
    plane.addEventListener("focusin",onFocus);
    addEventListener("scroll",queue,{passive:true});addEventListener("resize",measure);addEventListener("motion-settings",measure);mq.addEventListener("change",measure);
    measure();
    return ()=>{cancelAnimationFrame(frame);resize.disconnect();plane.removeEventListener("focusin",onFocus);removeEventListener("scroll",queue);removeEventListener("resize",measure);removeEventListener("motion-settings",measure);mq.removeEventListener("change",measure)};
  },[name,selector]);
  return <div className={"camera-track track-"+name} ref={track} id={name}>
    <a className="bypass" href={next}>Skip camera move</a>
    <div className="camera-pin">
      <div className="camera-plane">{children}</div>
      <div className="camera-matte" aria-hidden="true"/>
      <div className="camera-type" aria-hidden="true">
        <div><span className="mono">{tag.toUpperCase()}</span><p>{copy}</p></div>
        <strong>{headline}</strong>
      </div>

    </div>
  </div>
}
