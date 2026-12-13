import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error("Usage: node manual-kit/build.mjs content.json destination/index.html");
  process.exit(2);
}
const data = JSON.parse(await readFile(input, "utf8"));
const check = (condition, label) => { if (!condition) throw new Error(label); };
const pair = value => value && ["ar","en"].every(key => typeof value[key] === "string" && value[key].trim().length > 0 && !/[<>]/.test(value[key]));
const translations = (value, where) => check(pair(value), "Missing or invalid Arabic/English text: "+where);
const arr = (value,min,max) => Array.isArray(value) && value.length>=min && value.length<=max;
const question = (q,n,where) => {
  translations(q.prompt,where+" prompt");
  check(arr(q.options,n,n)&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<n,"Invalid choices/key: "+where);
  q.options.forEach(x=>translations(x,where+" option"));
};
check(data.meta&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.meta.slug),"Set a unique lowercase hyphenated meta.slug");
check(data.meta.legacy===undefined||/^[a-z0-9-]+\.html$/.test(data.meta.legacy),"Legacy case link must be a local HTML filename");
check(data.meta.screenChallenge===undefined||/^[a-z0-9-]+\.html$/.test(data.meta.screenChallenge),"Screen challenge link must be a local HTML filename");
translations(data.meta.title,"course title");
translations(data.meta.diagnosticHeading,"diagnostic result heading");
check(typeof data.meta.browserTitle==="string" && data.meta.browserTitle.trim(),"Set the browser title");
check(arr(data.units,1,10),"Include 1–10 units");
for (const [i,u] of data.units.entries()) {
  for (const key of ["title","summary","commitment","drawing","debrief"]) translations(u[key],"unit "+(i+1)+" "+key);
  check(arr(u.lessons,1,15),"Unit requires at least one lesson");
  for (const l of u.lessons) {
    translations(l.title,"lesson title"); question(l.poll,2,"lesson poll");
    if(l.body)translations(l.body,"lesson body");
    if(l.example)translations(l.example,"lesson example");
    check(l.body||l.visual,"Add a lesson explanation or visual");
    if(l.visual?.kind==="flow") {
      check(arr(l.visual.steps,2,10),"Flow requires 2–10 steps");l.visual.steps.forEach(x=>translations(x,"flow step"));
      if(l.visual.note)translations(l.visual.note,"flow note");
    } else if(l.visual?.kind==="cards") {
      check(arr(l.visual.cards,1,12),"Include 1–12 reveal cards");
      if(l.visual.hint)translations(l.visual.hint,"card hint");
      for(const c of l.visual.cards){
        for(const key of ["title","body","example"])translations(c[key],"card "+key);
        check(!c.icon||["people","burst","path","stack","tag","rules"].includes(c.icon),"Unknown icon name");
      }
    } else check(!l.visual,"Visual type must be flow or cards");
  }
  check(arr(u.review,1,12),"Unit requires review questions");
  for(const r of u.review){question(r,3,"unit review");translations(r.feedback,"review feedback");}
  check(arr(u.practice?.cases,1,5)&&u.practice.examples?.length===u.practice.cases.length,"Add a worked example for each case");
  translations(u.practice.idea,"reflection starter");u.practice.examples.forEach(x=>translations(x,"case example"));
  u.practice.cases.forEach(c=>["title","story","prompt"].forEach(k=>translations(c[k],"case "+k)));
  check(arr(u.games,4,4),"Include four scored games, followed by the built-in creative round");
  for(const stage of u.games){
    check(arr(stage,2,2),"Each game must have two versions: right, then left");
    for(const b of stage){
      check(["sequence","match","sort","map","circles"].includes(b.kind),"Unknown game mode");
      translations(b.name,"game name");translations(b.story,"game instructions");
      check(arr(b.items,2,5)&&arr(b.slots,2,6)&&Array.isArray(b.key)&&b.key.length===b.items.length,"Invalid items, slots or key length");
      [...b.items,...b.slots].forEach(x=>translations(x,"game tile or target"));
      check(b.key.every(k=>Number.isInteger(k)&&k>=0&&k<b.slots.length),"Invalid game target index");
      if(["sequence","match"].includes(b.kind))check(new Set(b.key).size===b.items.length,"A sequence or connection needs distinct targets");
    }
    check(stage[0].kind===stage[1].kind&&stage[0].items.length===stage[1].items.length&&stage[0].slots.length===stage[1].slots.length,"Both teams need equivalent mechanics and workload");
  }
}
check(arr(data.focusLessons,1,60)&&arr(data.diagnostic,1,30),"Include a pre-assessment and lesson focus areas");
data.focusLessons.forEach(row=>{check(arr(row,2,2),"Focus rows require a label and action");row.forEach(x=>translations(x,"focus label/action"));});
for(const row of data.diagnostic){
 check(arr(row,4,4)&&Number.isInteger(row[0])&&data.focusLessons[row[0]],"Invalid diagnostic lesson ID");
 const asPair=x=>({ar:x?.[0],en:x?.[1]});
 question({prompt:asPair(row[2]),options:row[3].map(asPair),correct:row[1]},3,"diagnostic");
}
const template=await readFile(new URL("./manual.html.in",import.meta.url),"utf8");
const title=data.meta.browserTitle.replace(/[&<>]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[x]);
const json=JSON.stringify(data).replace(/[<\u2028\u2029]/g,c=>({"<":"\\u003c","\u2028":"\\u2028","\u2029":"\\u2029"})[c]);
const page=template.replace("COURSE_BROWSER_TITLE",()=>title).replace("/* COURSE_CONTENT_JSON */null",()=>json);
const out=resolve(output);await mkdir(dirname(out),{recursive:true});await writeFile(out,page,{flag:"wx"});
console.log(out);
