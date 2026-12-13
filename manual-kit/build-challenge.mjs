import {readFile,writeFile,mkdir} from "node:fs/promises";
import {dirname,resolve} from "node:path";
const [, , input, output]=process.argv;
if(!input||!output){console.error("Usage: node manual-kit/build-challenge.mjs config.json destination/screen-challenge.html");process.exit(2);}
const d=JSON.parse(await readFile(input,"utf8"));
const check=(ok,label)=>{if(!ok)throw new Error(label);};
const plain=x=>typeof x==="string"&&x.trim().length>0&&!/[<>]/.test(x);
const pair=x=>plain(x)&&x.split("|").length===2&&x.split("|").every(plain);
const list=(x,n)=>Array.isArray(x)&&x.length===n;
for(const k of ["name","pageTitle"])check(plain(d[k]),k);
for(const k of ["manual","sketchLabel"])check(pair(d[k]),k);
for(const k of ["titles","how"])check(list(d[k],4)&&d[k].every(pair),k);
check(list(d.q,4),"Include four quiz rounds");
for(const [r,round] of d.q.entries()){
 check(list(round,3)&&new Set(round.map(q=>q[0])).size===3,"Distinct questions for all three players in round "+(r+1));
 for(const [p,opts,key] of round)check(pair(p)&&Array.isArray(opts)&&opts.length>=2&&opts.length<=4&&opts.every(pair)&&new Set(opts).size===opts.length&&Number.isInteger(key)&&key>=0&&key<opts.length,"Invalid question, options, or key");
 check(new Set(round.map(q=>q[1].length)).size===1,"Equal option counts across players");
}
check(list(d.frames,3)&&list(d.turnPoint,3),"Three story variants and keys");
d.frames.forEach((f,i)=>check(list(f,5)&&f.every(x=>list(x,2)&&plain(x[0])&&pair(x[1]))&&Number.isInteger(d.turnPoint[i])&&d.turnPoint[i]>=0&&d.turnPoint[i]<5,"Invalid story frame/key"));
check(list(d.cupStory,3)&&d.cupStory.every(row=>list(row,2)&&row.every(pair)),"Each player has a silent reveal scenario");
check(list(d.settings,3),"Three control boards required");
d.settings.forEach(({intro,icons,labels,goals})=>{
 check(pair(intro)&&list(icons,2)&&icons.every(plain)&&list(labels,4)&&labels.every(pair)&&list(goals,2),"Invalid board text or controls");
 const rules=goals.map(([pattern,label])=>{check(pair(label)&&list(pattern,4)&&pattern.every(v=>v===0||v===1||v===null)&&pattern.includes(1),"Invalid board goal");return pattern;});
 check(rules[0].every((v,i)=>v===null||rules[1][i]===null||v===rules[1][i]),"Board goals cannot contradict");
});
check(list(d.sketch,3)&&plain(d.sketch[0])&&d.sketch.slice(1).every(pair),"Add a common drawing prompt");
const template=await readFile(new URL("./screen-challenge.html.in",import.meta.url),"utf8");
const safe=JSON.stringify(d).replace(/[<\u2028\u2029]/g,c=>({"<":"\\u003c","\u2028":"\\u2028","\u2029":"\\u2029"})[c]);
const out=resolve(output);await mkdir(dirname(out),{recursive:true});
await writeFile(out,template.replace("/* SCREEN_CHALLENGE_DATA */null",()=>safe),{flag:"wx"});
console.log(out);
