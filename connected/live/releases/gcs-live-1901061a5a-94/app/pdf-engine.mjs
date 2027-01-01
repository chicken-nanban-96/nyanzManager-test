// Official pdfjs-dist 6.5.438, Apache-2.0; same-origin assets only.
export async function loadPdfEngine(){
 const engine=await import("./pdfjs/pdf.mjs");
 engine.GlobalWorkerOptions.workerSrc=new URL("./pdfjs/pdf.worker.mjs",import.meta.url).href;
 const asset=p=>new URL("./pdfjs/"+p,import.meta.url).href;
 return {getDocument:engine.getDocument,options:{cMapUrl:asset("cmaps/"),cMapPacked:true,standardFontDataUrl:asset("standard_fonts/"),wasmUrl:asset("wasm/"),iccUrl:asset("iccs/"),useWasm:true,useWorkerFetch:true,disableFontFace:true,enableXfa:false}};
}
