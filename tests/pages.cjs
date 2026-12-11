const {buildSync}=require("esbuild"),fs=require("node:fs"),React=require("react"),{renderToStaticMarkup}=require("react-dom/server"),assert=require("node:assert/strict");
const {text}=buildSync({stdin:{contents:"export {App} from './src/Site.jsx';export {makePDF} from './src/record.js';export {recordLines,fixtures} from './src/Review.jsx';",resolveDir:process.cwd()},format:"cjs",bundle:true,write:false,platform:"node",external:["react","react-dom"]}).outputFiles[0];
const compile=new Function("require","module","exports",text);
global.matchMedia=()=>({matches:false});
const pages=new Map(), urls=new Set(["/"]), references=[],broken=[];
function component(p){
 global.location=new URL(p,"http://localhost:4173");
 const m={exports:{}};compile(require,m,m.exports);return m.exports;
}
function render(p){return renderToStaticMarkup(React.createElement(component(p).App))}
for(const p of urls){
 const dom=render(p);
 const ids=[...dom.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);pages.set(p,ids);
 if(!dom.includes("<h1")||dom.includes("404 / PAGE NOT FOUND")||new Set(ids).size!==ids.length)broken.push([p,"heading or duplicate id",ids.filter((x,i)=>ids.indexOf(x)!==i)]);
 for(const [,link] of dom.matchAll(/ (?:href|src|srcSet)="([^"]+)"/g)){
  const u=new URL(link,location);
  if(u.origin!==location.origin)continue;
  if(u.pathname.startsWith("/media/")){if(!fs.existsSync("public"+u.pathname))broken.push([p,link]);continue}
  urls.add(u.pathname);references.push([p,u.pathname,u.hash]);
 }
}
for(const [p,target,h] of references)if(h&&!pages.get(target).includes(h.slice(1)))broken.push([p,target,h]);
console.log("Rendered",pages.size,"pages with",references.length,"links.",[...pages.keys()].join(" "));
console.log("Issues",JSON.stringify(broken));assert.equal(pages.size,26);assert.deepEqual(broken,[]);
assert.match(render("/demo?case=031"),/The recorded check cannot be assigned/);
assert.doesNotMatch(render("/demo?case=031"),/Mark finding reviewed/);
assert.match(render("/demo?source=map"),/Row 17 · V-BX17/);
assert.match(render("/bad-path"),/404 \/ PAGE NOT FOUND/);
global.matchMedia=()=>({matches:true});assert.match(render("/"),/id="valve-event"/);
const {fixtures,recordLines,makePDF}=component("/demo");
const sample=recordLines(fixtures[0],[{time:"2026-12-11 09:00:00 UTC",note:"Mara Sen requested QA-A-027 from Dev Rao.",kind:"request"},{time:"2026-12-11 09:01:00 UTC",note:"Mara Sen reviewed the standby branch finding.",kind:"review"}]);
makePDF(sample).text().then(pdf=>{
 assert.match(pdf,/DEMO \\267 SIMULATED DATA/);assert.match(pdf,/VB-217/);assert.match(pdf,/QA-A-027/);
 const off=+pdf.match(/startxref\n(\d+)/)[1];assert.equal(pdf.slice(off,off+4),"xref");
 const ys=[...pdf.matchAll(/38 (\d+) Td/g)].map(m=>Number(m[1])).filter(n=>n>42);
 assert.ok(Math.min(...ys)>60);console.log("Sample routes, reduced layout, fallback and simulated PDF passed.");
 if(process.env.OUTPUT_PDF)fs.writeFileSync(process.env.OUTPUT_PDF,pdf);
});