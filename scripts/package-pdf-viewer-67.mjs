import {readFileSync,writeFileSync,mkdirSync,readdirSync,cpSync,existsSync,statSync,mkdtempSync,rmSync,copyFileSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const version="6.5.438",root="connected/live",manifestPath=root+"/release.json",manifest=JSON.parse(readFileSync(manifestPath,"utf8"));
assert.equal(manifest.release,"gcs-live-bfe60e9987-67");assert.equal(manifest.uiVersion,"ver.67");
const app=root+"/releases/"+manifest.release+"/app",out=app+"/pdfjs",tmp=mkdtempSync(join(tmpdir(),"nyanz-pdfjs-"));
try{
 assert.ok(!existsSync(out),"vendor already exists");
 const pkg=execFileSync("npm",["pack","--ignore-scripts","--silent","pdfjs-dist@"+version],{cwd:tmp,encoding:"utf8"}).trim();
 assert.equal(pkg,"pdfjs-dist-"+version+".tgz");
 execFileSync("tar",["-xzf",pkg],{cwd:tmp});
 const packageDir=join(tmp,"package"),meta=JSON.parse(readFileSync(join(packageDir,"package.json"),"utf8"));
 assert.equal(meta.name,"pdfjs-dist");assert.equal(meta.version,version);
 mkdirSync(out,{recursive:true});
 for(const name of ["pdf","pdf.worker"])copyFileSync(join(packageDir,"legacy/build",name+".min.mjs"),join(out,name+".mjs"));
 for(const dir of ["cmaps","standard_fonts","wasm","iccs","image_decoders"])if(existsSync(join(packageDir,dir)))cpSync(join(packageDir,dir),join(out,dir),{recursive:true});
 copyFileSync(join(packageDir,"LICENSE"),join(out,"LICENSE"));
 writeFileSync(app+"/pdf-engine.mjs",`// Official pdfjs-dist ${version}, Apache-2.0; same-origin assets only.
export async function loadPdfEngine(){
 const engine=await import("./pdfjs/pdf.mjs");
 engine.GlobalWorkerOptions.workerSrc=new URL("./pdfjs/pdf.worker.mjs",import.meta.url).href;
 const asset=p=>new URL("./pdfjs/"+p,import.meta.url).href;
 return {getDocument:engine.getDocument,options:{cMapUrl:asset("cmaps/"),cMapPacked:true,standardFontDataUrl:asset("standard_fonts/"),wasmUrl:asset("wasm/"),iccUrl:asset("iccs/"),useWasm:true,useWorkerFetch:true,disableFontFace:true,enableXfa:false}};
}
`);
 const entries=new Map(manifest.files.map(f=>[f.path,f]));
 function record(path){const b=readFileSync(path),gitBlob=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");entries.set(path,{path,gitBlob,bytes:b.length})}
 function walk(dir){for(const name of readdirSync(dir)){const p=dir+"/"+name;if(statSync(p).isDirectory())walk(p);else record(p)}}
 record(app+"/pdf-engine.mjs");walk(out);manifest.files=[...entries.values()].sort((a,b)=>a.path.localeCompare(b.path));manifest.pdfEngine={name:"pdfjs-dist",version,license:"Apache-2.0"};writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+"\n");
 console.log("Vendored official PDF.js "+version+", "+manifest.files.length+" release files");
}finally{rmSync(tmp,{recursive:true,force:true})}
