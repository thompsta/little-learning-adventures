import test from "node:test";
import assert from "node:assert/strict";
import {defaults,restore,persist,record,KEY} from "../src/storage.js";
import {makeRound,activity,interact,advance} from "../src/engine.js";
import {AUDIO_SPEEDS,speakLocal,DEFAULT_AUDIO_RATE} from "../src/audio.js";
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
test("independent round progress, category and settings are saved and restored",()=>{
  const d=defaults(),s=memory();
  d.settings={level:"growing",category:"letters",audio:false,rate:.50,drag:false};
  let r=makeRound("match","growing","letters",3);const id=activity(r).pieces[0];
  r=interact(interact(r,"piece",id).round,"target",id).round;
  d.rounds.match=r;d.rounds.count=interact(makeRound("count","growing","mixed",5),"object",0).round;d.lastMode="match";
  assert.equal(persist(s,d),true);assert.deepEqual(restore(s),d);
  s.setItem(KEY,JSON.stringify({...d,settings:{...d.settings,rate:99},rounds:{match:{...r,matched:["bad"]}}}));
  const v=restore(s);assert.equal(v.settings.rate,DEFAULT_AUDIO_RATE);assert.deepEqual(v.rounds,{});assert.equal(v.lastMode,null);
  s.setItem(KEY,"invalid");assert.deepEqual(restore(s),defaults());assert.equal(persist(null,d),false);
});
test("history records a completed round once, never a partially completed round",()=>{
  let r=makeRound("find","starter","mixed",17),history=[];
  assert.deepEqual(record(history,r),history);
  for(let i=0;i<4;i++){r=advance(interact(r,"choice",activity(r).answer).round);}
  history=record(history,r,"2027-01-01");assert.equal(history.length,1);assert.equal(record(history,r).length,1);
  const s=memory(),d=defaults();d.history=history;persist(s,d);assert.deepEqual(restore(s).history,history);
});
test("local English voices only, all four rates, no remote fallback",()=>{
  const speech=[],U=class{constructor(text){this.text=text}};
  const remote={lang:"en-US",localService:false},foreign={lang:"fr-FR",localService:true},local={lang:"en-GB",localService:true};
  const api={getVoices:()=>[remote,foreign],cancel(){},speak:u=>speech.push(u)};
  assert.equal(speakLocal("one",.65,api,U),false);assert.equal(speech.length,0);
  api.getVoices=()=>[remote,local,foreign];
  for(const {rate} of AUDIO_SPEEDS){assert.ok(speakLocal("one",rate,api,U));assert.equal(speech.at(-1).rate,rate);assert.equal(speech.at(-1).voice,local);}
});
