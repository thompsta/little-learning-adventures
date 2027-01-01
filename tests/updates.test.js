import test from "node:test";
import assert from "node:assert/strict";
import {createUpdates,updatePanel} from "../src/updates.js";
import {RELEASE} from "../src/release.js";
function target(obj={}){const listeners={};return Object.assign(obj,{addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)},emit:name=>{for(const fn of listeners[name]||[])fn()}})}
function fixture({controlled=true,waiting=false}={}){
  let reloads=0,saves=0,checks=0,block="",safe=true,offline=false,timer=null,posts=[];
  const worker=target({state:"installed",postMessage:m=>posts.push(m)}),reg=target({waiting:waiting?worker:null,installing:null,update:async()=>{checks++;if(offline)throw Error("offline")}});
  const sw=target({controller:controlled?{}:null,register:async()=>reg});
  const u=createUpdates({serviceWorker:sw,beforeApply:()=>{saves++;return block},canReload:()=>safe,reload:()=>reloads++,schedule:fn=>{timer=fn;return 1},cancel:()=>timer=null});
  return {u,sw,reg,worker,posts,get reloads(){return reloads},get saves(){return saves},get checks(){return checks},setBlock:b=>block=b,setSafe:s=>safe=s,setOffline:o=>offline=o,activate(){reg.waiting=null;worker.state="activated";sw.controller={};sw.emit("controllerchange")},expire(){const fn=timer;timer=null;fn()}};
}
test("waiting update requires explicit action and saved progress; never interrupts a round",async()=>{
  const f=fixture({waiting:true});await f.u.check();assert.equal(f.u.state().phase,"waiting");assert.equal(f.posts.length,0);
  assert.match(updatePanel(f.u.state(),RELEASE,true),/Update now/);
  f.setSafe(false);assert.equal(f.u.apply(),false);f.setSafe(true);f.setBlock("Cannot save");assert.equal(f.u.apply(),false);
  f.setBlock("");assert.equal(f.u.apply(),true);assert.deepEqual(f.posts,[{type:"ACTIVATE_UPDATE"}]);assert.equal(f.reloads,0);
  f.setSafe(false);f.activate();assert.equal(f.reloads,0);assert.equal(f.u.state().phase,"reload-ready");
  f.setSafe(true);f.u.apply();assert.equal(f.reloads,1);
});
test("first control and external activation never auto-reload; offline checks recover",async()=>{
  const f=fixture({controlled:false});await f.u.check();f.activate();assert.equal(f.reloads,0);assert.notEqual(f.u.state().phase,"reload-ready");
  f.setOffline(true);await f.u.check();assert.equal(f.u.state().phase,"error");
  f.setOffline(false);await f.u.check();assert.equal(f.u.state().phase,"current");f.activate();
  assert.equal(f.u.state().phase,"reload-ready");assert.equal(f.reloads,0);
});
test("timeout offers retry and late activation requires explicit reload",async()=>{
  const f=fixture({waiting:true});await f.u.check();f.u.apply();f.expire();assert.equal(f.u.state().phase,"waiting");
  f.activate();assert.equal(f.reloads,0);assert.equal(f.u.state().phase,"reload-ready");
});
