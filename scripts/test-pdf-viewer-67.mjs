import {createServer} from "node:http";
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {spawn} from "node:child_process";
import {tmpdir} from "node:os";
import {join,resolve,sep,extname} from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
import assert from "node:assert/strict";
const live="connected/live",manifest=JSON.parse(readFileSync(live+"/release.json","utf8")),root=resolve(live,"releases",manifest.release);
const csp=readFileSync(live+"/index.html","utf8").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
const test=`import {mountInlinePdf} from "/app/inline-pdf.mjs";
import {pagesPdf} from "/app/document-scan.mjs";
const until=async f=>{for(let i=0;i<500;i++){if(f())return;await new Promise(r=>setTimeout(r,40))}throw Error("PDF condition timed out: "+document.querySelector(".nyanz-pdf-status")?.textContent)};
async function img(color){const c=document.createElement("canvas");c.width=200;c.height=300;const x=c.getContext("2d");x.fillStyle=color;x.fillRect(0,0,200,300);return {blob:await new Promise(r=>c.toBlob(r,"image/jpeg",.95)),width:200,height:300}}
try{
 const pdf=pagesPdf([await img("#f00000"),await img("#0000f0")]),url=URL.createObjectURL(pdf),target=document.getElementById("target"),native=document.createElement("a");native.href=url;native.textContent="native";
 let reads=0;const fetch0=window.fetch;window.fetch=(u,...a)=>{if(String(u)===url)reads++;return fetch0(u,...a)};
 const controller=mountInlinePdf(target,{src:url,size:pdf.size,nativeLink:native});
 const count=()=>target.querySelector(".nyanz-pdf-count")?.textContent,canvas=()=>target.querySelector("canvas"),pixel=()=>Array.from(canvas().getContext("2d").getImageData(40,40,1,1).data),next=()=>target.querySelector(".nyanz-pdf-controls button:last-child"),prev=()=>target.querySelector(".nyanz-pdf-controls button:first-child");
 await until(()=>count()==="1 / 2 ページ"&&canvas()&&!next().disabled);if(pixel()[0]<150||pixel()[2]>80)throw Error("first page not red");
 next().click();await until(()=>count()==="2 / 2 ページ"&&!prev().disabled);if(pixel()[2]<150||pixel()[0]>80)throw Error("second page not blue");
 prev().click();await until(()=>count()==="1 / 2 ページ"&&!next().disabled);if(pixel()[0]<150||reads!==1||!target.contains(native))throw Error("return, cache, or native link failed");
 controller.dispose();URL.revokeObjectURL(url);document.body.dataset.result="PASS";
}catch(e){document.body.dataset.result="FAIL";document.body.dataset.reason=String(e.message)}
`;
const server=createServer((req,res)=>{try{const p=new URL(req.url,"http://localhost").pathname;if(p==="/"){res.setHeader("Content-Type","text/html");res.setHeader("Content-Security-Policy",csp);res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/app/app.css"></head><body><div id="target"></div><script type="module" src="/test.mjs"></script></body></html>');return}if(p==="/test.mjs"){res.setHeader("Content-Type","text/javascript");res.end(test);return}const file=resolve(root,"."+p);if(!file.startsWith(root+sep))throw Error("path");res.setHeader("Content-Type",({".mjs":"text/javascript",".css":"text/css",".wasm":"application/wasm"})[extname(file)]||"application/octet-stream");res.end(readFileSync(file))}catch{res.statusCode=404;res.end("not found")}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const port=server.address().port,dir=mkdtempSync(join(tmpdir(),"pdf-chrome-"));
const proc=spawn(process.env.CHROME_BIN||"google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--remote-debugging-port=0","--remote-debugging-address=127.0.0.1","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});let ws;
try{
 let debug;for(let i=0;i<200;i++){try{debug=Number(readFileSync(join(dir,"DevToolsActivePort"),"utf8").split("\n")[0]);if(debug)break}catch{}await sleep(50)}assert.ok(debug,"Chrome startup");
 const pages=await (await fetch("http://127.0.0.1:"+debug+"/json/list")).json();ws=new WebSocket(pages[0].webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true})});let seq=0;const pending=new Map();ws.addEventListener("message",e=>{const j=JSON.parse(e.data);if(j.id&&pending.has(j.id)){const [r,b]=pending.get(j.id);pending.delete(j.id);j.error?b(Error(j.error.message)):r(j.result)}});const cmd=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);ws.send(JSON.stringify({id,method,params}))});
 await cmd("Page.enable");await cmd("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:2,mobile:true});await cmd("Page.navigate",{url:"http://127.0.0.1:"+port+"/"});let result;
 for(let i=0;i<500;i++){const z=await cmd("Runtime.evaluate",{expression:"JSON.stringify({result:document.body?.dataset.result,reason:document.body?.dataset.reason})",returnByValue:true});try{result=JSON.parse(z.result.value)}catch{}if(result?.result)break;await sleep(80)}
 assert.equal(result?.result,"PASS",JSON.stringify(result));console.log("PASS: actual two-page scanner-generated PDF, page changes, one fetch, original link, production CSP");
}finally{ws?.close();proc.kill();await sleep(500);rmSync(dir,{recursive:true,force:true});server.close()}
