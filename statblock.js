"use strict";
const $=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const calculate=(f,l)=>{let n=(f.base??0)+(f.perLevel??0)*(l-(f.fromLevel??0));n/=f.divisor??1;return f.round==="floor"?Math.floor(n):n};
const formatFormula=(f,l)=>{const b=f.base??0,p=f.perLevel??0,s=f.fromLevel??0;return p===0?String(b):s===0&&p===1?b+" + "+l:b+" + "+p+" × ("+l+" − "+s+")"};
const sign=n=>n>=0?"+"+n:"−"+Math.abs(n);
function render(d){
 const main=document.getElementById("statblock");main.replaceChildren();document.title=d.name+" — ficha de criatura";
 const header=$("header");header.append($("h1",null,d.name),$("p","subtitle",d.subtitle));main.append(header);
 let level=null;
 if(!d.fixed){const wrap=$("div","selector");const label=$("label",null,"Nivel del espacio de conjuro");label.htmlFor="level";level=$("select");level.id="level";
 for(let n=d.minLevel;n<=d.maxLevel;n++){const o=$("option",null,"Nivel "+n);o.value=String(n);level.append(o)}
 wrap.append(label,level);main.append(wrap);}
 const metrics=$("div","metrics"),targets=[];
 for(const m of d.metrics){const card=$("div","metric"),value=$("strong"),formula=$("small");card.append($("span",null,m.label),value,formula);metrics.append(card);targets.push({m,value,formula})}
 main.append(metrics);
 const speed=$("p");speed.append($("b",null,"Velocidad: "),document.createTextNode(d.speed));main.append(speed);
 const table=$("table","stats"),thead=$("thead"),head=$("tr");for(const title of ["Característica","Valor","Mod.","Salv."]){const th=$("th",null,title);th.scope="col";head.append(th)}thead.append(head);table.append(thead);
 const body=$("tbody");for(const [name,score,mod,save] of d.abilities){const row=$("tr"),th=$("th",null,name);th.scope="row";row.append(th,$("td",null,score),$("td",null,sign(mod)),$("td",null,sign(save)));body.append(row)}table.append(body);main.append(table);
 const details=$("div","details");for(const [k,v] of d.details){const p=$("p");p.append($("b",null,k+": "),document.createTextNode(v));details.append(p)}main.append(details);
 const dynamic=[];for(const s of d.sections){const section=$("section");section.append($("h2",null,s.title));for(const item of s.items){const p=$("p","attack");p.append($("b",null,item.name+". "));for(const token of item.text.split(/(\{\{[a-zA-Z0-9_]+\}\})/g)){const match=token.match(/^\{\{([a-zA-Z0-9_]+)\}\}$/);if(match&&Object.hasOwn(d.variables,match[1])){const v=$("strong","formula");p.append(v);dynamic.push({element:v,key:match[1]})}else p.append(document.createTextNode(token))}section.append(p)}main.append(section)}
 const foot=$("p","foot");foot.append(document.createTextNode("Fuente: "+d.source+". "));const s=$("a",null,"Fuente");s.href=d.sourceUrl;s.target="_blank";s.rel="noopener";foot.append(s);if(d.source.includes("SRD"))foot.append(document.createElement("br"),document.createTextNode("Esta obra incluye material procedente del documento de referencia del sistema 5.2.1 (“SRD 5.2.1”) de Wizards of the Coast LLC, disponible en https://www.dndbeyond.com/srd. La licencia sobre el SRD 5.2.1 se concede de acuerdo con la licencia internacional de atribución/reconocimiento 4.0 de Creative Commons, disponible en https://creativecommons.org/licenses/by/4.0/legalcode. Material adaptado y traducido."));main.append(foot);
 function update(){const l=d.fixed?0:Number(level.value);if(!d.fixed&&(!Number.isInteger(l)||l<d.minLevel||l>d.maxLevel))return;for(const t of targets){const v=calculate(t.m.formula,l);t.value.textContent=t.m.signed?sign(v):v;t.formula.textContent=t.m.note??(d.fixed?"":formatFormula(t.m.formula,l));t.formula.hidden=!t.formula.textContent}for(const t of dynamic)t.element.textContent=calculate(d.variables[t.key],l)}
 if(level){level.addEventListener("change",update);level.addEventListener("input",update)}update();
}
(async()=>{try{if(location.hash.startsWith("#data=")){const encoded=location.hash.slice(6);if(encoded.length>10000||!/^[A-Za-z0-9_-]+$/.test(encoded))throw new Error("Datos inválidos");const raw=atob(encoded.replace(/-/g,"+").replace(/_/g,"/"));const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));const data=JSON.parse(await new Response(stream).text());render(data);return}const id=new URLSearchParams(location.search).get("creature")??"giant-insect";if(!/^[a-z0-9-]+$/.test(id))throw new Error("Identificador inválido");const res=await fetch("creatures/"+id+".json");if(!res.ok)throw new Error("Criatura no encontrada");const data=await res.json();render(data)}catch(e){const main=document.getElementById("statblock");main.replaceChildren($("h1",null,"Ficha no disponible"),$("p","error",e.message))}})();