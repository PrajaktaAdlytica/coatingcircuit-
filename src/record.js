// One-page vector export with standard PDF fonts. All content comes from the fictional fixtures.
export function makePDF(lines) {
 const safe=s=>String(s).replaceAll("→","->").replaceAll("—","-").replace(/·/g,"|").replace(/[^ -~]/g," ").replace(/[()\\]/g,c=>"\\"+c);
 let stream="0.96 0.93 0.87 rg 0 0 595 842 re f\n0.14 0.18 0.21 rg 0 745 595 97 re f\n";
 function text(x,y,size,s,color="0.16 0.18 0.2",font="F1"){
   stream+=`${color} rg BT /${font} ${size} Tf ${x} ${y} Td (${safe(s)}) Tj ET\n`;
 }
 // Draw the two concentric arcs and terminal in the PDF's native vector space.
 stream+="q 0.85 0 0 -0.85 38 818 cm 1 0.94 0.82 RG 1 0.94 0.82 rg 3.4 w\n";
 stream+="30 9 m 26.13 3.85 19.41 1.74 13.26 3.77 c 7.11 5.81 3 11.53 3 18 c 3 24.47 7.11 30.19 13.26 32.23 c 19.41 34.26 26.13 32.15 30 27 c S\n";
 stream+="26 13 m 23.77 9.4 19.42 7.69 15.32 8.86 c 11.23 10.03 8.42 13.76 8.42 18 c 8.42 22.24 11.23 25.97 15.32 27.14 c 19.42 28.31 23.77 26.6 26 23 c S\n";
 stream+="17 18 m 31 18 l S 34.7 18 m 34.7 13.07 27.3 13.07 27.3 18 c 27.3 22.93 34.7 22.93 34.7 18 c f Q\n";
 text(76,794,24,"CoatingCircuit   /   Carryover Record","1 0.94 0.82","F2");
 text(39,768,11,"DEMO \\267 SIMULATED DATA","1 0.94 0.82");
 let y=714;
 for(const row of lines){
   let rest=row;
   if(!row){y-=10;continue}
   do{
     let end=rest.length>94?rest.lastIndexOf(" ",94):rest.length;
     if(end<=0)end=94;
     text(38,y,10,rest.slice(0,end));rest=rest.slice(end).trim();y-=15;
   }while(rest);
 }
 text(38,42,10,"Batch disposition remains with authorized QA.","0.27 0.22 0.2","F2");
 text(400,42,9,"DEMO \\267 SIMULATED DATA");
 stream=stream.replaceAll("\\\\267","\\267");
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Count 1 /Kids [3 0 R] >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream"];
 let pdf="%PDF-1.4\n",xref="xref\n0 7\n0000000000 65535 f \n";
 objs.forEach((body,i)=>{xref+=String(pdf.length).padStart(10,"0")+" 00000 n \n";pdf+=(i+1)+" 0 obj\n"+body+"\nendobj\n"});
 return new Blob([pdf+xref+"trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n"+pdf.length+"\n%%EOF"],{type:"application/pdf"});
}
export function download(blob,filename){
 const url=URL.createObjectURL(blob);
 const link=document.createElement("a");link.href=url;link.download=filename;
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
export function countEvent(key){
 if(!["demo_open","case_select","source_inspect","request","review","unresolved","export","pilot_preview","feedback_preview","guided_preview","contact_preview"].includes(key))return;
 try{const k="cc.count."+key;sessionStorage.setItem(k,String(1+Number(sessionStorage.getItem(k)||0)))}catch{}
}
