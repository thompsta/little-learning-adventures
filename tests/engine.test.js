import test from "node:test";
import assert from "node:assert/strict";
import {MODES,LEVELS,CATEGORIES,ITEMS,pool,makeRound,getActivities,activity,validRound,interact,advance,prompt} from "../src/engine.js";
const unique=a=>new Set(a).size===a.length;
test("seeded activities are deterministic, bounded, unambiguous, and fit all three levels",()=>{
  for(const level of LEVELS)for(const {id:mode} of MODES)for(const cat of mode==="match"?CATEGORIES:["mixed"])for(let seed=0;seed<120;seed++){
    const r=makeRound(mode,level.id,cat,seed),qs=getActivities(r);
    assert.deepEqual(qs,getActivities(r));assert.equal(qs.length,level.rounds);assert.ok(validRound(r,mode,level.id,cat));
    for(const q of qs){
      if(q.mode==="match"){
        assert.equal(q.pieces.length,level.size);assert.ok(unique(q.pieces));assert.deepEqual([...q.targets].sort(),[...q.pieces].sort());
        assert.notDeepEqual(q.targets,q.pieces);
        assert.ok(q.pieces.every(id=>pool(q.category,level.id).includes(id)));
        if(cat!=="mixed")assert.equal(q.category,cat);
      }else if(q.mode==="find"||q.mode==="pattern"){
        assert.equal(q.options.length,level.size);assert.ok(unique(q.options));assert.equal(q.options.filter(x=>x===q.answer).length,1);
        assert.ok(q.options.every(x=>ITEMS[x]));assert.ok(q.options.every(id=>pool(q.category,level.id).includes(id)));
        if(q.mode==="pattern"){
          assert.ok(q.sequence.every(x=>ITEMS[x]));assert.ok(q.sequence.length===3||q.sequence.length===5);
          const period=(q.sequence.length+1)/2;
          for(let i=period;i<q.sequence.length;i++)assert.equal(q.sequence[i],q.sequence[i-period]);
          assert.equal(q.answer,q.sequence[period-1]);
        }
      }else{
        assert.ok(q.quantity>=1&&q.quantity<=level.max);assert.ok(unique(q.options));
        if(level.id==="starter")assert.equal(q.options.length,0);
        else{assert.equal(q.options.length,level.size);assert.equal(q.options.filter(x=>x===q.quantity).length,1);assert.ok(q.options.every(x=>x>=1&&x<=level.max));}
      }
    }
  }
});
test("all four games can complete every level; wrong/repeated inputs never advance or count twice",()=>{
  for(const level of LEVELS)for(const {id:mode} of MODES)for(let seed=0;seed<12;seed++){
    let r=makeRound(mode,level.id,"mixed",seed);
    for(let i=0;i<level.rounds;i++){
      let q=activity(r);assert.equal(r.index,i);assert.equal(advance(r),r);
      if(mode==="match"){
        assert.equal(interact(r,"target",q.targets[0]).kind,"hint");
        const first=q.pieces[0],wrong=q.pieces[1];
        r=interact(r,"piece",first).round;assert.match(prompt(q,r),new RegExp(ITEMS[first].label,"i"));
        assert.equal(interact(r,"target",wrong).round,r);
        for(const id of q.pieces){
          r=interact(r,"piece",id).round;r=interact(r,"target",id).round;
          assert.equal(interact(r,"target",id).round,r);
        }
      }else if(mode==="count"){
        assert.equal(interact(r,"choice",q.quantity).round,r);
        for(let j=q.quantity-1;j>=0;j--){
          r=interact(r,"object",j).round;
          assert.equal(interact(r,"object",j).round,r);
        }
        assert.equal(r.counted.length,q.quantity);
        if(q.options.length){assert.equal(interact(r,"choice",q.options.find(x=>x!==q.quantity)).round,r);r=interact(r,"choice",q.quantity).round;}
      }else{
        assert.equal(interact(r,"choice",q.options.find(x=>x!==q.answer)).round,r);
        r=interact(r,"choice",q.answer).round;
      }
      assert.ok(r.solved);assert.ok(validRound(r,mode,level.id,"mixed"));r=advance(r);
      assert.equal(r.complete,i===level.rounds-1);
      assert.ok(validRound(r,mode,level.id,"mixed"));
    }
    assert.equal(advance(r),r);
  }
});
test("invalid piece IDs, number indices and malformed progress fail safely",()=>{
  let r=makeRound("match","starter","shapes",42);assert.equal(interact(r,"piece","<script>").round,r);
  assert.equal(validRound({...r,matched:["s:forged"]},"match","starter","shapes"),false);
  assert.equal(validRound({...r,seed:-1},"match","starter","shapes"),false);
  assert.equal(validRound({...r,complete:true},"match","starter","shapes"),false);
  r=makeRound("count","starter","mixed",2);
  assert.equal(interact(r,"object",-1).round,r);
  assert.equal(interact(r,"object",activity(r).quantity).round,r);
  assert.equal(validRound({...r,counted:[0,0]},"count","starter","mixed"),false);
});
