import {execFileSync} from "node:child_process";
import {mkdir,mkdtemp,readFile,writeFile,rename,rm,rmdir} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const [,, manual, challenge, destination]=process.argv;
if(!manual||!challenge||!destination){console.error("Usage: node manual-kit/build-course.mjs manual.json challenge.json new-course-directory");process.exit(2);}
const out=resolve(destination), parent=dirname(out);
await mkdir(parent,{recursive:true});
const stage=await mkdtemp(join(parent,".manual-stage-"));
const inputs=await mkdtemp(join(tmpdir(),"dad-manual-"));
try {
 const data=JSON.parse(await readFile(manual,"utf8"));
 data.meta.screenChallenge="screen-challenge.html";
 const input=join(inputs,"course.json");
 await writeFile(input,JSON.stringify(data));
 const run=(file,args)=>execFileSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url)),...args],{stdio:"inherit"});
 run("./build.mjs",[input,join(stage,"index.html")]);
 run("./build-challenge.mjs",[challenge,join(stage,"screen-challenge.html")]);
 // Reserve the destination. Never overwrite an existing course.
 await mkdir(out);
 try{await rename(stage,out);}
 catch(error){await rmdir(out).catch(()=>{});throw error;}
 console.log(out);
}finally{
 await rm(inputs,{recursive:true,force:true});
 await rm(stage,{recursive:true,force:true});
}
