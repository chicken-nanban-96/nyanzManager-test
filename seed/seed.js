"use strict";
const value=document.getElementById("value"),status=document.getElementById("status"),copy=document.getElementById("copy");
function clear(){value.value="";copy.disabled=true;status.textContent="表示を消しました";}
document.getElementById("generate").addEventListener("click",()=>{
 try{if(!isSecureContext||!globalThis.crypto?.getRandomValues)throw Error();const b=crypto.getRandomValues(new Uint8Array(32));const s=btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");b.fill(0);if(!/^[A-Za-z0-9_-]{43}$/.test(s))throw Error();value.value=s;copy.disabled=false;status.textContent="43文字・生成完了";}catch{clear();status.textContent="安全な乱数を生成できません。このページでは続けないでください。";}
});
copy.addEventListener("click",async()=>{if(!value.value)return;try{await navigator.clipboard.writeText(value.value);status.textContent="コピーしました。Apps Scriptへ貼り付けてください。";}catch{value.focus();value.select();value.setSelectionRange(0,value.value.length);status.textContent="選択しました。端末のメニューでコピーしてください。";}});
document.getElementById("clear").addEventListener("click",clear);
window.addEventListener("pagehide",clear);
