import test from "node:test";
import assert from "node:assert/strict";
import {voiceKey} from "../src/audio.js";
import {KEY} from "../src/storage.js";
import {activity,levelInfo} from "../src/engine.js";
test("real application handlers: home, all four rounds, settings, local audio and resumable state",async()=>{
  const map=new Map(),handlers={},speech=[];
  const panel={innerHTML:"",dataset:{}};
  const root={innerHTML:"",querySelector:selector=>selector==="[data-voice-picker]"&&root.innerHTML.includes("data-voice-picker")?panel:null,addEventListener:(k,v)=>handlers[k]=v};
  globalThis.document={getElementById:id=>id==="app"?root:null};
  globalThis.window={isSecureContext:false,localStorage:{setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)}};
  globalThis.confirm=()=>true;
  const standard={name:"Samantha",voiceURI:"standard",lang:"en-US",localService:true};
  const friendly={name:"Daniel <Enhanced>",voiceURI:'daniel"&',lang:"en-GB",localService:true};
  const remote={...friendly,name:"Remote only",localService:false};
  let voices=[standard,remote],voiceEvent;
  globalThis.speechSynthesis={getVoices:()=>voices,cancel(){},speak:u=>speech.push(u),addEventListener:(k,v)=>{if(k==="voiceschanged")voiceEvent=v;}};
  globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  try{
    await import("../src/app.js");
    const click=dataset=>handlers.click({detail:0,target:{closest:()=>({dataset,disabled:false})}});
    const action=action=>click({action}),state=()=>JSON.parse(map.get(KEY)),current=()=>state().rounds[state().lastMode];
    assert.match(root.innerHTML,/Match It/);assert.match(root.innerHTML,/Little Patterns/);
    click({mode:"match"});let r=current(),q=activity(r);assert.match(root.innerHTML,/outline/);
    click({piece:q.pieces[0]});click({target:q.pieces[1]});assert.match(root.innerHTML,/Good try/);
    click({target:q.pieces[0]});assert.equal(current().matched.length,1);action("home");
    click({mode:"find"});let find=current();action("home");click({mode:"match"});assert.equal(current().matched.length,1);
    for(const m of ["match","find","count","pattern"]){
      action("home");click({mode:m});
      for(let i=0;i<4;i++){
        r=current();q=activity(r);
        if(m==="match"){for(const id of q.pieces.filter(id=>!r.matched.includes(id))){click({piece:id});click({target:id});}}
        if(m==="count"){for(let n=0;n<q.quantity;n++)click({object:String(n)});}
        if(m==="find"||m==="pattern")click({choice:q.answer});
        assert.ok(current().solved);action("next");
      }
      assert.match(root.innerHTML,/Amazing, explorer/);assert.ok(current().complete);
    }
    assert.equal(state().history.length,4);assert.ok(speech.length>10);assert.equal(speech.at(-1).rate,.65);
    action("settings");assert.match(root.innerHTML,/App information/);assert.match(root.innerHTML,/Version 0.1.1/);
    assert.match(root.innerHTML,/Automatic \(local English\)/);assert.doesNotMatch(root.innerHTML,/Remote only/);
    voices.push(friendly);voiceEvent();assert.match(panel.innerHTML,/Daniel &lt;Enhanced&gt;/);
    assert.doesNotMatch(panel.innerHTML,/Remote only/);
    handlers.change({target:{id:"voice",value:voiceKey(friendly)}});
    handlers.change({target:{id:"pitch",value:"1.15"}});
    handlers.change({target:{id:"rate",value:"0.83"}});
    action("preview-audio");assert.equal(speech.at(-1).voice,friendly);
    assert.equal(speech.at(-1).pitch,1.15);assert.equal(speech.at(-1).rate,.83);
    voices=[standard,remote];action("refresh-voices");
    assert.match(panel.innerHTML,/Saved voice \(not available\)/);assert.equal(state().settings.voiceKey,voiceKey(friendly));
    action("preview-audio");assert.equal(speech.at(-1).voice,standard);
    voices.push(friendly);voiceEvent();
    assert.doesNotMatch(panel.innerHTML,/Saved voice \(not available\)/);
    click({level:"ready"});handlers.change({target:{id:"category",value:"letters"}});
    handlers.change({target:{id:"rate",value:"0.5"}});handlers.change({target:{id:"drag",checked:false}});
    action("return");click({mode:"match"});assert.equal(levelInfo(current().level).rounds,6);
    assert.equal(activity(current()).category,"letters");assert.equal(speech.at(-1).rate,.5);assert.equal(speech.at(-1).voice,friendly);assert.equal(speech.at(-1).pitch,1.15);assert.doesNotMatch(root.innerHTML,/pieces-grid drag-enabled/);
    let id=activity(current()).pieces[0];click({piece:id});click({target:id});const before=state();
    await import("../src/app.js?reload");click({mode:"match"});assert.deepEqual(state(),before);
    action("settings");handlers.change({target:{id:"audio",checked:false}});action("return");
    const length=speech.length;action("hear");assert.equal(speech.length,length);
  }finally{delete globalThis.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;}
});
