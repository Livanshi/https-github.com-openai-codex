/* ClinicQueue: administrative queue rules, no patient data. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ClinicQueue=api;})(typeof globalThis==='object'?globalThis:this,function(){
"use strict";
const DEPARTMENTS=Object.freeze(["General Medicine","Dental","Physiotherapy","Eye Care","Other"]);
const STATES=Object.freeze(["booked","waiting","called","completed","cancelled"]);
const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
const validTime=t=>typeof t==="string"&&/^(?:[01]\d|2[0-3]):(?:00|15|30|45)$/.test(t);
const assert=(ok,msg)=>{if(!ok)throw new Error(msg);};
function empty(){return {version:1,records:[]};}
function validate(s){
 assert(s&&s.version===1&&Array.isArray(s.records),"Invalid data format");
 const ids=new Set(), tokens=new Set(), slots=new Set(), active=new Set();
 for(const r of s.records){
  assert(r&&typeof r.id==="string"&&validDate(r.date)&&DEPARTMENTS.includes(r.department)&&STATES.includes(r.status),"Invalid queue record");
  assert(Number.isInteger(r.token)&&r.token>0&&Number.isFinite(r.createdAt),"Invalid token or timestamp");
  assert(r.time===null||validTime(r.time),"Invalid appointment time");
  assert(r.status!=="booked"||r.time!==null,"Booked token requires an appointment");
  assert(r.arrivedAt===null||Number.isFinite(r.arrivedAt),"Invalid arrival timestamp");
  assert(!["waiting","called","completed"].includes(r.status)||r.arrivedAt!==null,"Missing arrival timestamp");
  assert(!ids.has(r.id)&&!tokens.has(r.date+"/"+r.token),"Duplicate token");ids.add(r.id);tokens.add(r.date+"/"+r.token);
  if(r.time&&r.status!=="cancelled"){const key=[r.date,r.department,r.time].join("/");assert(!slots.has(key),"Duplicate appointment slot");slots.add(key);}
  if(r.status==="called"){const key=r.date+"/"+r.department;assert(!active.has(key),"Duplicate active call");active.add(key);}
 }
 return s;
}
function issue(s,{date,department,time=null},now=Date.now()){
 validate(s);assert(validDate(date),"Choose a valid work date");assert(DEPARTMENTS.includes(department),"Select a valid service");
 assert(time===null||validTime(time),"Appointments use 15-minute slots");
 if(time)assert(!s.records.some(r=>r.date===date&&r.department===department&&r.time===time&&r.status!=="cancelled"),"This service already has an appointment in that time slot");
 const token=s.records.filter(r=>r.date===date).reduce((m,r)=>Math.max(m,r.token),0)+1;
 const record={id:date+"/"+token,date,department,token,time,status:time?"booked":"waiting",createdAt:now,arrivedAt:time?null:now};
 return {...s,records:[...s.records,record]};
}
function transition(s,id,status,now=Date.now()){
 validate(s);const r=s.records.find(x=>x.id===id);assert(r,"Token not found");
 const allowed={booked:["waiting","cancelled"],waiting:["called","cancelled"],called:["completed","cancelled"],completed:[],cancelled:[]};
 assert(allowed[r.status].includes(status),"This status change is not allowed");
 if(status==="called")assert(!s.records.some(x=>x.date===r.date&&x.department===r.department&&x.status==="called"),"Complete or cancel the current service token first");
 return {...s,records:s.records.map(x=>x.id===id?{...x,status,arrivedAt:status==="waiting"?now:x.arrivedAt}:x)};
}
function next(s,date,department,now=Date.now()){
 validate(s);const waiting=s.records.filter(r=>r.date===date&&r.department===department&&r.status==="waiting").sort((a,b)=>a.arrivedAt-b.arrivedAt||a.token-b.token);
 assert(waiting.length,"No waiting tokens for this service");return transition(s,waiting[0].id,"called",now);
}
function day(s,date){validate(s);return s.records.filter(r=>r.date===date).sort((a,b)=>a.token-b.token);}
function counts(s,date){const res={total:0,booked:0,waiting:0,called:0,completed:0,cancelled:0};for(const r of day(s,date)){res.total++;res[r.status]++;}return res;}
const quote=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
function csv(s,date){return [["Date","Token","Service","Appointment","Status"],...day(s,date).map(r=>[r.date,r.token,r.department,r.time??"",r.status])].map(row=>row.map(quote).join(",")).join("\r\n")+"\r\n";}
return {DEPARTMENTS,STATES,empty,validate,issue,transition,next,day,counts,csv,validDate,validTime};
});
