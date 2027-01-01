import test from "node:test";
import assert from "node:assert/strict";
import {defaults,resetState,restore,KEY} from "../src/storage.js";
import {makeRound,activity,interact,advance} from "../src/engine.js";
import {voiceKey} from "../src/audio.js";

function fixture(){
  const data=defaults();
  data.settings={...data.settings,level:"growing",category:"letters",audio:false,rate:.83,pitch:1.15,voiceKey:voiceKey({name:"Test",voiceURI:"test",lang:"en-US"}),drag:false};
  let r=makeRound("match","growing","letters",20);
  const id=activity(r).pieces[0];
  r=interact(interact(r,"piece",id).round,"target",id).round;
  data.rounds={match:r,find:advance(interact(makeRound("find","growing","mixed",12),"choice",activity(makeRound("find","growing","mixed",12)).answer).round),count:makeRound("count","growing","mixed",30),pattern:makeRound("pattern","growing","mixed",40)};
  data.lastMode="match";
  data.history=[{mode:"match",level:"starter",seed:1,date:"2027-01-01"},{mode:"find",level:"starter",seed:2,date:"2027-01-01"}];
  return data;
}
test("reset state scopes: fresh round for any mode, all progress, and all defaults without mutation",()=>{
  const d=fixture(),before=structuredClone(d);
  for(const mode of Object.keys(d.rounds)){
    const source={...d,lastMode:mode},next=resetState(source,"round"),r=next.rounds[mode];
    assert.notEqual(r.seed,source.rounds[mode].seed);assert.deepEqual(r,makeRound(mode,d.settings.level,d.settings.category,r.seed));
    for(const other of Object.keys(d.rounds).filter(m=>m!==mode))assert.deepEqual(next.rounds[other],d.rounds[other]);
    assert.deepEqual(next.settings,d.settings);assert.deepEqual(next.history,d.history);assert.equal(next.lastMode,mode);
  }
  assert.deepEqual(resetState(d,"progress"),{...defaults(),settings:d.settings});
  assert.deepEqual(resetState(d,"defaults"),defaults());
  assert.equal(resetState(defaults(),"round"),null);assert.equal(resetState(d,"bad"),null);
  assert.deepEqual(d,before);
});
test("parent reset UI: confirmation, cancellation, failed persistence, isolation, restart and reload",async()=>{
  const initial=fixture(),map=new Map([[KEY,JSON.stringify(initial)],["other-app-progress","keep"]]),handlers={},confirmations=[];
  let accept=false,fail=false,cancels=0;
  const root={innerHTML:"",querySelector:()=>null,addEventListener:(k,v)=>handlers[k]=v};
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>{if(fail)throw new Error("Storage unavailable");assert.equal(k,KEY);map.set(k,v)}};
  globalThis.document={getElementById:()=>root};
  globalThis.window={isSecureContext:false,localStorage:storage};
  globalThis.confirm=message=>{confirmations.push(message);return accept;};
  globalThis.speechSynthesis={getVoices:()=>[],cancel(){cancels++}};
  const click=dataset=>handlers.click({detail:0,target:{closest:()=>({dataset,disabled:false})}}),action=action=>click({action}),state=()=>JSON.parse(map.get(KEY));
  try{
    await import("../src/app.js?reset-test");
    action("reset-defaults");assert.equal(confirmations.length,0);assert.deepEqual(state(),initial);
    action("settings");assert.match(root.innerHTML,/Reset progress/);
    for(const scope of ["round","progress","defaults"]){action("reset-"+scope);assert.deepEqual(state(),initial);}
    assert.equal(confirmations.length,3);
    accept=true;fail=true;action("reset-progress");assert.deepEqual(state(),initial);assert.match(root.innerHTML,/Reset could not be saved/);
    action("return");assert.match(root.innerHTML,/Find the matching outline/);assert.match(root.innerHTML,/1 \/ 5/);
    action("settings");fail=false;const oldCancels=cancels;action("reset-round");assert.ok(cancels>oldCancels);
    const restarted=state();assert.notEqual(restarted.rounds.match.seed,initial.rounds.match.seed);assert.equal(restarted.rounds.match.matched.length,0);
    assert.deepEqual(restarted.settings,initial.settings);assert.deepEqual(restarted.history,initial.history);assert.deepEqual(restarted.rounds.find,initial.rounds.find);
    assert.match(root.innerHTML,/ready for a fresh round/);assert.equal(map.get("other-app-progress"),"keep");
    action("return");assert.match(root.innerHTML,/1 \/ 5/);
    await import("../src/app.js?reset-test-reload");click({mode:"match"});assert.deepEqual(state(),restarted);
    action("settings");action("reset-progress");assert.deepEqual(state(),{...defaults(),settings:initial.settings});assert.deepEqual(restore(storage),state());
    assert.match(root.innerHTML,/Learning progress cleared/);assert.match(root.innerHTML,/data-action="reset-round" disabled/);
    action("return");assert.match(root.innerHTML,/Pick an adventure/);
    click({mode:"find"});action("settings");action("reset-defaults");
    assert.deepEqual(state(),defaults());assert.deepEqual(restore(storage),defaults());assert.match(root.innerHTML,/original defaults/);
    action("return");assert.match(root.innerHTML,/Pick an adventure/);
    assert.equal(map.get("other-app-progress"),"keep");
    await import("../src/app.js?reset-test-final");action("settings");assert.match(root.innerHTML,/data-action="reset-round" disabled/);
    assert.deepEqual(state(),defaults());
  }finally{delete globalThis.speechSynthesis;delete globalThis.confirm;delete globalThis.window;delete globalThis.document;}
});
