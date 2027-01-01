import test from "node:test";
import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";
import vm from "node:vm";
import {RELEASE} from "../src/release.js";
test("version matches release and complete app shell is cached with fresh requests; scope and offline work",async()=>{
  const handlers={},items=new Map(),removed=[],scope="https://example.test/little-learning-adventures/";let activated=0;
  const cache={addAll:async reqs=>{for(const req of reqs){assert.equal(req.cache,"reload");const path=req.url.slice(scope.length);await access(new URL("../"+(path||"index.html"),import.meta.url));items.set("./"+path,"cached:"+path)}},match:async req=>items.get(typeof req==="string"?req:"./"+req.url.slice(scope.length))};
  const src=await readFile(new URL("../sw.js",import.meta.url),"utf8"),pkg=JSON.parse(await readFile(new URL("../package.json",import.meta.url),"utf8"));
  assert.equal(pkg.version,RELEASE.version);assert.ok(src.includes("v"+RELEASE.version+'"'));
  vm.runInNewContext(src,{URL,Promise,Request:class{constructor(url,opts){this.url=String(url);this.cache=opts.cache}},self:{registration:{scope},location:{origin:"https://example.test"},clients:{claim:async()=>{}},skipWaiting:async()=>{activated++},addEventListener:(k,v)=>handlers[k]=v},
    caches:{open:async()=>cache,keys:async()=>["little-learning-adventures-old","little-spelling-adventures-v1"],delete:async k=>removed.push(k)},fetch:async()=>{throw Error("offline")}});
  let result;handlers.install({waitUntil:p=>result=p});await result;
  for(const path of ["index.html","src/app.js","src/engine.js","src/storage.js","src/audio.js","src/visuals.js","src/drag.js","src/updates.js","src/release.js","src/styles.css","manifest.webmanifest","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png"])assert.ok(items.has("./"+path),path);
  assert.equal(activated,0);handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/another-app/"},waitUntil:p=>result=p});assert.equal(activated,0);
  handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:scope},waitUntil:p=>result=p});await result;assert.equal(activated,1);
  handlers.activate({waitUntil:p=>result=p});await result;assert.deepEqual(removed,["little-learning-adventures-old"]);
  handlers.fetch({request:{method:"GET",url:scope,mode:"navigate"},respondWith:p=>result=p});assert.equal(await result,"cached:index.html");
  handlers.fetch({request:{method:"GET",url:scope+"src/engine.js",mode:"cors"},respondWith:p=>result=p});assert.equal(await result,"cached:src/engine.js");
});
