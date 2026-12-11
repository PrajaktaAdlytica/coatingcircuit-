import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { phase } from "./Opening.jsx";

const tau = Math.PI * 2;
const boltCount = 10;
const boltCircle = .86;
const sourceCodes = ["CO-027", "VB-217", "TR-4027"];
const labels = ["CHANGEOVER TICKET", "VALVE EVENT", "BATCH TRANSFER"];
const colors = [0xe6d4b6, 0x536d84, 0x684434];

function grainTexture() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 154;
  for (let i = 0; i < pixels.length; i+=4) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    pixels[i] = pixels[i+1] = pixels[i+2] = 143 + (seed >>> 26);
    pixels[i+3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function marking(index) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 768;
  const ctx = canvas.getContext("2d");
  ctx.translate(384,384);
  ctx.strokeStyle = ctx.fillStyle = index === 0 ? "#443c34" : "#f6e8d2";
  ctx.lineWidth = 2;
  ctx.textAlign = "center";
  ctx.font = "500 31px monospace";
  ctx.fillText(labels[index],0,-90);
  ctx.font = "600 82px Arial";
  ctx.fillText(sourceCodes[index],0,4);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-184,111);
  ctx.lineTo(-80,111);
  ctx.bezierCurveTo(-24,111,-14,59,49,59);
  ctx.lineTo(182,59);
  ctx.moveTo(-80,111);
  ctx.bezierCurveTo(-24,111,-14,162,49,162);
  ctx.lineTo(182,162);
  ctx.stroke();
  for (const [i,y] of [59,162].entries()) {
    ctx.beginPath();
    ctx.arc(190,y,9,0,tau);
    if (i === 2 - index) ctx.fill();
    else ctx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    ctx.rotate(tau / 120);
    ctx.fillRect(-1,342,2,i % 10 ? 7 : 22);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function flangeShape(centerHole) {
  const shape = new THREE.Shape();
  shape.absarc(0,0,1,0,tau,false);
  function bore(x,y,radius) {
    const path = new THREE.Path();
    path.absarc(x,y,radius,0,tau,true);
    shape.holes.push(path);
  }
  if (centerHole) bore(0,0,.62);
  for (let i = 0; i < boltCount; i++) {
    const a = tau * i / boltCount;
    bore(boltCircle*Math.cos(a),boltCircle*Math.sin(a),.061);
  }
  return shape;
}

function createAssembly(scene) {
  const rig = new THREE.Group();
  scene.add(rig);
  const grain = grainTexture();
  const steel = new THREE.MeshStandardMaterial({color:0xc3bfb4,metalness:.96,roughness:.26});
  const satin = new THREE.MeshStandardMaterial({color:0x85827b,metalness:.88,roughness:.41});
  const seal = new THREE.MeshStandardMaterial({color:0x15191a,roughness:.78});
  const copper = new THREE.MeshStandardMaterial({color:0xb07c51,metalness:.78,roughness:.31});
  const ink = new THREE.LineBasicMaterial({color:0xf4e8d2,transparent:true,opacity:0,depthWrite:false});
  const guideInk = new THREE.LineDashedMaterial({color:0xe6c9a8,dashSize:.045,gapSize:.04,transparent:true,opacity:0,depthWrite:false});
  const materials = [];
  // Circle contours stay continuous around bevels that EdgesGeometry omits.
  const outlines = new THREE.LineBasicMaterial({color:0xf5ebdb,transparent:true,depthWrite:false});
  function contour(parent,x,y,z,radius) {
    const points = [];
    const segments = radius > .3 ? 128 : 24;
    for(let i=0;i<segments;i++) {
      const angle = tau*i/segments;
      points.push(new THREE.Vector3(radius*Math.cos(angle),radius*Math.sin(angle),0));
    }
    const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),outlines);
    edge.position.set(x,y,z);
    parent.add(edge);
  }
  function drawProfile(parent,z) {
    contour(parent,0,0,z,.998);
    contour(parent,0,0,z,.738);
    for(let i=0;i<boltCount;i++) {
      const a = tau*i/boltCount;
      contour(parent,boltCircle*Math.cos(a),boltCircle*Math.sin(a),z,.062);
    }
  }
  function coated(color) {
    const paint = new THREE.MeshStandardMaterial({color,metalness:.32,roughness:.49,bumpMap:grain,bumpScale:.018,map:grain});
    materials.push({paint,original:paint.color.clone()});
    return paint;
  }
  function mesh(parent,geometry,material,z=0,outline=false) {
    const part = new THREE.Mesh(geometry,material);
    part.position.z = z;
    parent.add(part);
    if (outline) part.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry,32),ink));
    return part;
  }
  function band(parent,radius,tube,z,material) {
    const geo = new THREE.TorusGeometry(radius,tube,8,112);
    return mesh(parent,geo,material,z);
  }
  function disc(parent,radius,depth,z,material,sides=112,outline=false) {
    const geo = new THREE.CylinderGeometry(radius,radius,depth,sides);
    geo.rotateX(Math.PI/2);
    return mesh(parent,geo,material,z,outline);
  }
  function group() {
    const item = new THREE.Group();
    rig.add(item);
    return item;
  }
  function extrusion(open,depth,bevel) {
    const geometry = new THREE.ExtrudeGeometry(flangeShape(open),{
      depth, steps:1, bevelThickness:bevel, bevelSize:bevel, bevelSegments:3,curveSegments:72
    });
    geometry.translate(0,0,-depth/2);
    return geometry;
  }
  const blue = coated(0x415462);
  const back = group();
  mesh(back,extrusion(true,.19,.014),[blue,steel],0,true);
  drawProfile(back,.112);
  band(back,.97,.021,.089,satin);
  band(back,.666,.025,.1,seal);
  const throat = new THREE.LatheGeometry([
    [.601,.08],[.60,-.54],[.618,-.59],[.69,-.59],[.704,-.57],[.704,-.24],[.738,-.14],[.8,-.09]
  ].map(([x,y])=>new THREE.Vector2(x,y)),112);
  throat.rotateX(Math.PI/2);
  mesh(back,throat,blue,0,true);
  band(back,.665,.038,-.568,steel);
  for (let i=0;i<boltCount;i++) {
    const angle = (i+.5)*tau/boltCount;
    const rib = mesh(back,new THREE.BoxGeometry(.22,.056,.29),blue,-.23,true);
    rib.position.set(.786*Math.cos(angle),.786*Math.sin(angle),-.23);
    rib.rotation.z = angle;
  }
  const layers = [];
  const prints = [];
  const profile = extrusion(false,.046,.006);
  const skin = extrusion(false,.009,.002);
  for (let i=0;i<3;i++) {
    const layer = group();
    mesh(layer,profile,steel,0,true);
    const finish = coated(colors[i]);
    mesh(layer,skin,finish,.03);
    drawProfile(layer,.038);
    contour(layer,0,0,-.03,1.002);
    if (i===2) mesh(layer,skin,finish,-.03);
    band(layer,.977,.006,.037,steel);
    band(layer,.712,.005,.037,satin);
    band(layer,.69,.003,.036,steel);
    const print = new THREE.MeshBasicMaterial({map:marking(i),transparent:true,depthWrite:false,toneMapped:false});
    mesh(layer,new THREE.PlaneGeometry(1.34,1.34),print,.039);
    if (i===2) {
      const reverse = mesh(layer,new THREE.PlaneGeometry(1.34,1.34),print,-.04);
      reverse.rotation.y=Math.PI;
    }
    prints.push(print);
    layers.push(layer);
  }
  const front = group();
  mesh(front,extrusion(true,.135,.014),[blue,steel],0,true);
  drawProfile(front,.085);
  contour(front,0,0,.1,.627);
  band(front,.993,.01,.066,steel);
  band(front,.646,.014,.078,copper);
  band(front,.618,.011,.062,steel);
  band(front,.715,.004,.075,satin);
  const fasteners = group();
  const washer = new THREE.CylinderGeometry(.093,.093,.019,48).rotateX(Math.PI/2);
  const hex = new THREE.CylinderGeometry(.081,.081,.072,6).rotateX(Math.PI/2);
  const shaft = new THREE.CylinderGeometry(.043,.043,.23,28).rotateX(Math.PI/2);
  const guides = [];
  for (let i=0;i<boltCount;i++) {
    const theta = tau*i/boltCount;
    const x = boltCircle*Math.cos(theta), y = boltCircle*Math.sin(theta);
    const bolt = new THREE.Group();
    bolt.position.set(x,y,0);
    bolt.rotation.z = theta;
    fasteners.add(bolt);
    mesh(bolt,shaft,satin,-.11);
    mesh(bolt,washer,satin,0,true);
    mesh(bolt,hex,steel,.046,true);
    disc(bolt,.064,.006,.084,satin,36);
    band(bolt,.055,.002,.087,steel);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x,y,-1.85),new THREE.Vector3(x,y,2.13)
    ]),guideInk);
    line.computeLineDistances();
    rig.add(line);
    guides.push(line);
  }
  const rings = [group(),group()];
  for (const ring of rings) {
    band(ring,.71,.024,0,seal);
    band(ring,.736,.006,0,copper);
  }
  const graphite = new THREE.Color(0x15191d);
  function pose(p,drag) {
    const split = phase(p,1.73,3.12);
    const settle = phase(p,3.45,4.48);
    const drafting = phase(p,2.25,2.92)*(1-phase(p,3.5,4.12));
    const spread = .08 + split * .57 - settle * .27;
    const fan = phase(p,3.55,4.06)*(1 - phase(p,4.08,4.53));
    rig.rotation.set(-.04 - .49*split + .66*settle, .99 - .33*phase(p,1.25,2.12) + .35*split + 1.82*settle + drag, -.13*split + .21*settle,"YXZ");
    back.position.z = -2*spread-.12;
    front.position.z = 2*spread+.082;
    fasteners.position.z = front.position.z+.098+.39*split-.2*settle;
    for (let i=0;i<3;i++) {
      layers[i].position.set((i-1)*fan*.52, (1-i)*fan*.21, (1-i)*spread);
      layers[i].rotation.y = (i-1)*fan*.24;
      prints[i].opacity = i===0 ? .95-.6*fan : .98;
    }
    rings[0].position.z = spread*.5;
    rings[1].position.z = -spread*.5;
    outlines.opacity = .94*drafting;
    ink.opacity = .025 + .91*drafting;
    guideInk.opacity = drafting*.5;
    for (const line of guides) line.visible = drafting > .005;
    for (const {paint,original} of materials) paint.color.copy(original).lerp(graphite,drafting);
    steel.color.set(0xc3bfb4).lerp(graphite,drafting*.99);
    satin.color.set(0x85827b).lerp(graphite,drafting*.94);
  }
  return {pose,grain};
}

export default function EvidenceModel({ref,start,still}) {
  const surface = useRef(null);
  const engine = useRef(null);
  const [ready,setReady] = useState(false);
  const initial = useRef(start);
  useImperativeHandle(ref,()=>({seek(p){initial.current=p;engine.current?.seek(p);}}),[]);
  useEffect(()=>{
    const el = surface.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"}); }
    catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .98;
    renderer.domElement.setAttribute("aria-hidden","true");
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const room = new RoomEnvironment();
    const envMaker = new THREE.PMREMGenerator(renderer);
    const environment = envMaker.fromScene(room,.03);
    scene.environment = environment.texture;
    scene.environmentIntensity = .51;
    const key = new THREE.DirectionalLight(0xffe2bf,2.4);
    key.position.set(3,5,2);
    const rim = new THREE.DirectionalLight(0xc1dbff,3.4);
    rim.position.set(-3,1,-2);
    const bounce = new THREE.DirectionalLight(0xe3c2a3,.68);
    bounce.position.set(-3,-4,2);
    scene.add(key,rim,bounce);
    const assembly = createAssembly(scene);
    const camera = new THREE.PerspectiveCamera(32,1,.1,40);
    let progress = initial.current;
    let drag = 0;
    let startDrag = null;
    let raf = 0;
    function draw() {
      raf=0;
      const p = progress;
      const exploded = phase(p,1.95,3.1);
      const finish = phase(p,3.84,4.96);
      const distance = 5.22 + 3.1*exploded - 2.33*finish;
      camera.position.set(0,.24*exploded*(1-finish),distance*Math.max(1,1.19/camera.aspect));
      scene.environmentIntensity = .51 - .29*exploded*(1-finish);
      key.position.x = 4.5 - 6.2 * phase(p,2.1,4.75);
      assembly.pose(p,drag);
      renderer.render(scene,camera);
    }
    function schedule() { if(!raf) raf=requestAnimationFrame(draw); }
    function size() {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect=el.clientWidth/el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth,el.clientHeight,false);
      schedule();
    }
    const resize = new ResizeObserver(size);
    resize.observe(el);
    size();
    const down = e => {
      startDrag = {x:e.clientX,theta:drag};
      el.setPointerCapture(e.pointerId);
    };
    const move = e => {
      if (!startDrag) return;
      drag = startDrag.theta + (e.clientX-startDrag.x)*.009;
      schedule();
    };
    const up = () => {startDrag=null;};
    const contextLost = () => setReady(false);
    renderer.domElement.addEventListener("webglcontextlost",contextLost);
    el.addEventListener("pointerdown",down);
    el.addEventListener("pointermove",move);
    el.addEventListener("pointerup",up);
    el.addEventListener("pointercancel",up);
    engine.current = {
      seek(p) {
        if (progress===p) return;
        progress=p;
        if (p>1.05) schedule();
      },
      rotate(delta) {drag+=delta;schedule();}
    };
    draw();
    setReady(true);
    return ()=>{
      engine.current=null;
      resize.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown",down);
      el.removeEventListener("pointermove",move);
      el.removeEventListener("pointerup",up);
      el.removeEventListener("pointercancel",up);
      renderer.domElement.removeEventListener("webglcontextlost",contextLost);
      const used = new Set();
      scene.traverse(node=>{
        if (node.geometry) used.add(node.geometry);
        for (const material of [node.material].flat()) {
          if (!material) continue;
          used.add(material);
          if (material.map) used.add(material.map);
        }
      });
      used.forEach(resource=>resource.dispose());
      assembly.grain.dispose();
      environment.dispose();
      envMaker.dispose();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  },[]);
  useEffect(()=>{if(still) engine.current?.seek(start);},[start,still]);
  return <>
    <div ref={surface} className={"assembly-canvas"+(ready?" ready":"")} role="img" aria-label="Three coated evidence layers inside an exploded vessel flange" />
    {ready && <div className="assembly-orbit" role="group" aria-label="Rotate the 3D view">
      <button type="button" aria-label="Rotate left" onClick={()=>engine.current.rotate(-.3)}>↶</button>
      <button type="button" aria-label="Rotate right" onClick={()=>engine.current.rotate(.3)}>↷</button>
    </div>}
  </>;
}
