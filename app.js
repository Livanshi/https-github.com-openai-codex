"use strict";
const Q=ClinicQueue,$=id=>document.getElementById(id),KEY="clinicqueue.v1";
let state=Q.empty(),storageOk=true;
function today(){const d=new Date(),pad=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function showStorageError(){storageOk=false;$("storage-error").hidden=false;$("storage-error").textContent="Local storage unavailable or invalid. No changes will be saved. Review this browser's storage settings or use a fresh browser profile. Existing data has not been overwritten.";}
try{const raw=localStorage.getItem(KEY);if(raw)state=Q.validate(JSON.parse(raw));}catch(e){showStorageError();}
function opt(el,value,label=value){const o=document.createElement("option");o.value=value;o.textContent=label;el.append(o);}
for(const d of Q.DEPARTMENTS){opt($("service"),d);opt($("callservice"),d);}
opt($("filter-service"),"","All services");for(const d of Q.DEPARTMENTS)opt($("filter-service"),d);
for(const s of Q.STATES)opt($("filter-status"),s,s[0].toUpperCase()+s.slice(1));
for(let i=0;i<96;i++){const h=String(Math.floor(i/4)).padStart(2,"0"),m=String((i%4)*15).padStart(2,"0");opt($("slot"),h+":"+m);}
$("slot").value="09:00";$("workday").value=today();
const date=()=>$("workday").value;
function msg(text,error=false){$("message").textContent=text;$("message").className=error?"feedback error":"feedback";}
function change(fn){if(!storageOk){msg("Data storage is unavailable.",true);return;}try{const next=fn();Q.validate(next);localStorage.setItem(KEY,JSON.stringify(next));state=next;msg("Queue updated.");render();}catch(e){msg(e.message,true);}}
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function render(){
 const d=date();if(!Q.validDate(d))return;const c=Q.counts(state,d);$("stats").replaceChildren();
 for(const [k,v] of [["Total tokens",c.total],["Booked",c.booked],["Waiting",c.waiting],["In service",c.called],["Completed",c.completed]]){const box=el("div","","stat");box.append(el("span",k),el("strong",String(v)));$("stats").append(box);}
 $("rows").replaceChildren();const f=$("filter-service").value,z=$("filter-status").value;
 const rows=Q.day(state,d).filter(r=>(!f||r.department===f)&&(!z||r.status===z));
 for(const r of rows){const row=el("tr");row.append(el("td","T"+String(r.token).padStart(3,"0")),el("td",r.department),el("td",r.time??"Walk-in"));const st=el("td");st.append(el("span",r.status,"pill "+r.status));row.append(st);const actions=el("td");
 const add=(label,target)=>{const b=el("button",label,"action"+(target==="cancelled"?" cancel":""));b.type="button";b.disabled=!storageOk;b.onclick=()=>change(()=>Q.transition(state,r.id,target));actions.append(b);};
 if(r.status==="booked")add("Check in","waiting");if(r.status==="called")add("Complete","completed");if(["booked","waiting","called"].includes(r.status))add("Cancel","cancelled");if(!actions.children.length)actions.textContent="—";row.append(actions);$("rows").append(row);}
 if(!rows.length){const tr=el("tr"),td=el("td","No tokens for this selection.");td.colSpan=5;tr.append(td);$("rows").append(tr);}
 const current=Q.day(state,d).find(r=>r.department===$("callservice").value&&r.status==="called");$("current").replaceChildren();if(current)$("current").append(el("strong","Now serving T"+String(current.token).padStart(3,"0")),el("div",current.department));else $("current").append(el("strong","No active token"),el("div","Call a waiting visitor when ready."));
 $("call").disabled=!storageOk||!!current||!Q.day(state,d).some(r=>r.status==="waiting"&&r.department===$("callservice").value);
 $("issue").querySelector("button").disabled=!storageOk;
}
$("issue").addEventListener("change",()=>{$("slot-box").hidden=$("issue").elements.kind.value!=="appointment";});
$("issue").addEventListener("submit",e=>{e.preventDefault();change(()=>Q.issue(state,{date:date(),department:$("service").value,time:$("issue").elements.kind.value==="appointment"?$("slot").value:null}));});
$("call").onclick=()=>change(()=>Q.next(state,date(),$("callservice").value));
for(const x of ["workday","callservice","filter-service","filter-status"])$(x).addEventListener("change",render);
$("export").onclick=()=>{try{const b=new Blob([Q.csv(state,date())],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="clinicqueue-"+date()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);msg("CSV exported.");}catch(e){msg(e.message,true);}};
window.addEventListener("storage",e=>{if(e.key===KEY){try{state=Q.validate(JSON.parse(e.newValue));render();msg("Queue changed in another tab. Use one tab for reliable editing.");}catch(e){showStorageError();render();}}});
render();
