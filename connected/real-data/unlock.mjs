const status=document.getElementById('status'),form=document.getElementById('unlock'),input=document.getElementById('key'),button=document.getElementById('open');let busy=false;
function keyBytes(s){if(!/^[A-Za-z0-9_-]{43}$/.test(s))throw Error('KEY');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0))}

function readOriginalKey(s){if(/^[A-Za-z0-9_-]{43}$/.test(s))return s;const u=new URL(s);if(u.origin!==location.origin||u.pathname.replace(/index\.html$/,'')!==location.pathname.replace(/index\.html$/,''))throw Error('KEY');return new URLSearchParams(u.hash.slice(1)).get('k')||''}
const overlayKey=new URLSearchParams(location.hash.slice(1)).get('m');
async function withMasterOverlay(h){
 if(!overlayKey)return h;
 const k=await crypto.subtle.importKey('raw',keyBytes(overlayKey),{name:'AES-GCM'},false,['decrypt']);
 const r=await fetch('./hospital-overlay-v1.txt',{cache:'no-store',credentials:'omit',redirect:'error'});
 if(!r.ok)throw Error('OVERLAY_FETCH');
 const b=(await r.text()).trim();if(b.length>20000||!/^[A-Za-z0-9+/]+={0,2}$/.test(b))throw Error('OVERLAY_FORMAT');
 const v=Uint8Array.from(atob(b),c=>c.charCodeAt(0));
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.subarray(0,12),additionalData:new TextEncoder().encode('nyanz-hospital-preview-v1')},k,v.subarray(12));
 const p=JSON.parse(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
 if(p.schema!=='nyanz-hospital-preview-v1'||!Array.isArray(p.hospitals)||p.hospitals.length<1||p.hospitals.length>30)throw Error('OVERLAY_SCHEMA');
 const payload=JSON.stringify(p.hospitals).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const marker=/<script type="module">import ["']nyanz\/app\/app\.mjs["'];?<\/script>/;
 if(!marker.test(h))throw Error('OVERLAY_ENTRY');
 const code='import {createP03} from "nyanz/p03/domain-v012.mjs"; const hospitals='+payload+'; try{const initialState=globalThis.__nyanzPreview.snapshot.domain;if(initialState.shards.hospital.some(x=>!x.deletedAt))throw Error("EXISTING_HOSPITALS"); const d=createP03({initialState});for(let i=0;i<hospitals.length;i++){const z=d.save({operationId:"hospital-preview-v1-"+i,type:"hospital",id:null,revision:0,payload:hospitals[i]});if(!z.ok)throw Error(z.code);}globalThis.__nyanzPreview.snapshot.domain=d.snapshot();}catch(e){const n=document.querySelector(".environment");if(n)n.textContent+="／病院マスタの反映に失敗しました（既存データは変更していません）";}await import("nyanz/app/app.mjs");';
 return h.replace(marker,()=>'<script type="module">'+code+'</script>');
}

async function open(s){if(busy)return;busy=true;button.disabled=true;status.textContent='実データを復号しています…';try{const k=await crypto.subtle.importKey('raw',keyBytes(readOriginalKey(s)),{name:'AES-GCM'},false,['decrypt']);const r=await fetch('./payload.bin',{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error('FETCH');const v=new Uint8Array(await r.arrayBuffer());if(v.length!==622648)throw Error('LENGTH');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',v)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!=='ef139ef43d6fbfb2578b30b72e719e51b976de6098d3e69088f1538809cecab4')throw Error('INTEGRITY');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.subarray(0,12),additionalData:new TextEncoder().encode('nyanz-preview-v2')},k,v.subarray(12));let h=await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();if(!h.startsWith('<!doctype html>'))throw Error('CONTENT');h=await withMasterOverlay(h);input.value='';document.open();document.write(h);document.close()}catch{status.textContent='実データを開けませんでした。閲覧リンクまたはキーを確認してください。';form.hidden=false;busy=false;button.disabled=false}}
const key=new URLSearchParams(location.hash.slice(1)).get('k');button.addEventListener('click',()=>open(input.value.trim()));if(key)open(key);else{status.textContent='この試作データは暗号化されています。以前の専用閲覧リンク（URL全体）または閲覧キーを入力してください。';form.hidden=false}
