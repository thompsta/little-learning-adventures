// Deterministic, original preschool activities. A seed is saved rather than duplicated puzzles.
// Level selection is parent-controlled; finishing a round does not imply mastery.
export const MODES=[
  {id:"match",name:"Match It",icon:"🧩",description:"Find where each piece belongs"},
  {id:"find",name:"Listen & Find",icon:"🔊",description:"Hear a word and find its picture"},
  {id:"count",name:"Count with Me",icon:"🍎",description:"Touch each object to count"},
  {id:"pattern",name:"Little Patterns",icon:"🌈",description:"Find what comes next"}
];
export const LEVELS=[
  {id:"starter",name:"Little Explorer",description:"Two choices, numbers 1–3, simple A–B patterns",size:2,rounds:4,max:3,letters:6},
  {id:"growing",name:"Growing Explorer",description:"Three choices, numbers 1–5, simple patterns",size:3,rounds:5,max:5,letters:13},
  {id:"ready",name:"Big Explorer",description:"Four choices, numbers 1–10, more patterns",size:4,rounds:6,max:10,letters:26}
];
export const CATEGORIES=["mixed","shapes","numbers","letters","colors"];
const shapes=[["circle","Circle","#4a9ee0"],["square","Square","#39b99a"],["triangle","Triangle","#f39a55"],["star","Star","#f4b947"],["heart","Heart","#e96a85"],["diamond","Diamond","#259fb1"],["rectangle","Rectangle","#9675da"],["oval","Oval","#6eafed"]];
const colors=[["blue","Blue","#4a9ee0"],["green","Green","#39b99a"],["orange","Orange","#f39a55"],["yellow","Yellow","#f4c34d"],["red","Red","#e96a85"],["purple","Purple","#9675da"],["pink","Pink","#ef80ba"],["teal","Teal","#259fb1"]];
const animals=[["dog","🐶"],["cat","🐱"],["rabbit","🐰"],["duck","🦆"],["fish","🐟"],["frog","🐸"],["bear","🐻"],["bird","🐦"],["turtle","🐢"],["elephant","🐘"],["lion","🦁"],["monkey","🐵"]];
const objects=[["apple","🍎"],["ball","⚽"],["car","🚗"],["flower","🌼"],["banana","🍌"],["book","📕"],["balloon","🎈"],["cup","☕"],["bus","🚌"],["shoe","👟"],["star","⭐"],["teddy bear","🧸"]];
const countables=[["apple","apples","🍎"],["fish","fish","🐟"],["balloon","balloons","🎈"],["star","stars","⭐"],["flower","flowers","🌼"],["bear","bears","🐻"]];
const names=["zero","one","two","three","four","five","six","seven","eight","nine","ten"];
const textColors=["#4a9ee0","#39b99a","#f39a55","#259fb1","#9675da","#e96a85"];
export const ITEMS=Object.fromEntries([
  ...shapes.map(([id,label,color])=>({id:"s:"+id,kind:"shape",label,color,value:id})),
  ...colors.map(([id,label,color])=>({id:"c:"+id,kind:"color",label,color,value:id})),
  ...Array.from({length:10},(_,i)=>({id:"n:"+(i+1),kind:"number",label:names[i+1],value:String(i+1),color:textColors[i%textColors.length]})),
  ...Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",(v,i)=>({id:"l:"+v,kind:"letter",label:v,value:v,color:textColors[i%textColors.length]})),
  ...animals.map(([label,value])=>({id:"a:"+label,kind:"picture",label,value})),
  ...objects.map(([label,value])=>({id:"o:"+label,kind:"picture",label,value})),
].map(item=>[item.id,item]));
export const levelInfo=id=>LEVELS.find(l=>l.id===id)||LEVELS[0];
export function pool(category,level){
  const l=levelInfo(level),prefix={shapes:"s:",numbers:"n:",letters:"l:",colors:"c:",animals:"a:",objects:"o:"}[category];
  const max={shapes:l.id==="starter"?4:l.id==="growing"?6:8,numbers:l.max,letters:l.letters,colors:l.id==="starter"?4:l.id==="growing"?6:8,animals:12,objects:12}[category];
  return Object.keys(ITEMS).filter(id=>id.startsWith(prefix)).slice(0,max);
}
export function seeded(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
export function shuffle(values,random){
  const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
const sample=(values,n,random)=>shuffle(values,random).slice(0,n);
const choose=(values,random)=>values[Math.floor(random()*values.length)];
function distinctOrder(a,random){
  const b=shuffle(a,random);
  if(b.length>1&&b.every((x,i)=>x===a[i]))b.push(b.shift());
  return b;
}
function questions(mode,level,category,seed){
  const l=levelInfo(level),random=seeded(seed),out=[],used=new Set();
  const cats=mode==="match"?(category==="mixed"?CATEGORIES.slice(1):[category]):["animals","objects","shapes","colors","numbers","letters"];
  const order=shuffle(cats,random);
  for(let i=0;i<l.rounds;i++){
    let q;
    if(mode==="match"){
      const cat=order[i%order.length],bank=pool(cat,level),pieces=sample(bank,Math.min(l.size,bank.length),random);
      q={mode,category:cat,pieces,targets:distinctOrder(pieces,random)};
    }else if(mode==="find"){
      const cat=order[i%order.length],bank=pool(cat,level),fresh=bank.filter(id=>!used.has(id)),answer=choose(fresh.length?fresh:bank,random);
      used.add(answer);q={mode,category:cat,answer,options:shuffle([answer,...sample(bank.filter(id=>id!==answer),Math.min(l.size,bank.length)-1,random)],random)};
    }else if(mode==="count"){
      const possible=Array.from({length:l.max},(_,j)=>j+1),fresh=possible.filter(n=>!used.has(n)),quantity=choose(fresh.length?fresh:possible,random);
      used.add(quantity);const [singular,plural,picture]=countables[i%countables.length];
      const options=l.id==="starter"?[]:shuffle([quantity,...sample(possible.filter(n=>n!==quantity),l.size-1,random)],random);
      q={mode,quantity,singular,plural,picture,options};
    }else{
      const cat=i%2===0?"colors":"shapes",bank=pool(cat,level);
      const structures=l.id==="starter"?[[0,1]]:l.id==="growing"?[[0,1],[0,0,1]]:[[0,1],[0,0,1],[0,1,1],[0,1,2]];
      const structure=structures[i%structures.length],tokens=sample(bank,Math.max(...structure)+1,random);
      const length=structure.length*2-1;
      const sequence=Array.from({length},(_,j)=>tokens[structure[j%structure.length]]);
      const answer=tokens[structure[length%structure.length]];
      q={mode,category:cat,sequence,answer,options:shuffle([answer,...sample(bank.filter(id=>id!==answer),l.size-1,random)],random)};
    }
    out.push(q);
  }
  if(mode==="count")out.sort((a,b)=>a.quantity-b.quantity);
  return out;
}
export function makeRound(mode,level,category="mixed",seed=Math.floor(Math.random()*4294967296)){
  return {mode,level,category:mode==="match"?category:"mixed",seed:seed>>>0,index:0,matched:[],counted:[],selected:null,solved:false,complete:false};
}
export const getActivities=round=>questions(round.mode,round.level,round.category,round.seed);
export const activity=round=>getActivities(round)[round.index];
export function validRound(r,mode,level,category){
  if(!r||r.mode!==mode||r.level!==level||r.category!==(mode==="match"?category:"mixed")||!Number.isInteger(r.seed)||r.seed<0||r.seed>4294967295||
     !Number.isInteger(r.index)||r.index<0||r.index>=levelInfo(level).rounds||typeof r.solved!=="boolean"||typeof r.complete!=="boolean"||
     !Array.isArray(r.matched)||!Array.isArray(r.counted))return false;
  const q=activity(r);
  if(!q||r.complete&&(!r.solved||r.index!==levelInfo(level).rounds-1))return false;
  if(new Set(r.matched).size!==r.matched.length||new Set(r.counted).size!==r.counted.length)return false;
  if(q.mode==="match"){
    if(r.counted.length||!r.matched.every(id=>q.pieces.includes(id))||r.solved!==(r.matched.length===q.pieces.length))return false;
    if(r.selected!==null&&(!q.pieces.includes(r.selected)||r.matched.includes(r.selected)||r.solved))return false;
  }else if(q.mode==="count"){
    if(r.selected!==null||r.matched.length||!r.counted.every(i=>Number.isInteger(i)&&i>=0&&i<q.quantity))return false;
    if(r.solved&&r.counted.length!==q.quantity||!q.options.length&&r.solved!==(r.counted.length===q.quantity))return false;
  }else if(r.matched.length||r.counted.length||r.selected!==null)return false;
  return true;
}
export function prompt(q,round){
  if(q.mode==="match")return round.selected?"Where does the "+ITEMS[round.selected].label+" go?":"Pick a piece, then find where it belongs.";
  if(q.mode==="find")return "Can you find "+(q.category==="letters"?"the letter ":q.category==="numbers"?"the number ":q.category==="colors"?"":"the ")+ITEMS[q.answer].label+"?";
  if(q.mode==="count")return round.counted.length===q.quantity&&q.options.length?"How many "+q.plural+"? Find the number.":"Touch each "+q.singular+" to count.";
  return q.sequence.map(id=>ITEMS[id].label).join(", ")+". What comes next?";
}
// Every result describes one valid transition. Wrong choices never penalize or advance.
export function interact(r,action,value){
  if(r.complete||r.solved)return {round:r,kind:"ignored"};
  const q=activity(r),result=(round,kind,word)=>({round,kind,word});
  if(q.mode==="match"){
    if(action==="piece"&&q.pieces.includes(value)&&!r.matched.includes(value))return result({...r,selected:value},"selected",ITEMS[value].label);
    if(action==="target"&&q.targets.includes(value)&&!r.matched.includes(value)){
      if(!r.selected)return result(r,"hint");
      if(r.selected!==value)return result(r,"retry");
      const matched=[...r.matched,value],solved=matched.length===q.pieces.length;
      return result({...r,matched,selected:null,solved},solved?"solved":"matched",ITEMS[value].label);
    }
  }
  if(q.mode==="count"){
    if(action==="object"&&Number.isInteger(value)&&value>=0&&value<q.quantity&&!r.counted.includes(value)){
      const counted=[...r.counted,value],solved=counted.length===q.quantity&&!q.options.length;
      return result({...r,counted,solved},solved?"solved":"counted",names[counted.length]);
    }
    if(action==="choice"&&r.counted.length===q.quantity&&q.options.includes(value)){
      return value===q.quantity?result({...r,solved:true},"solved",names[q.quantity]):result(r,"retry");
    }
  }
  if((q.mode==="find"||q.mode==="pattern")&&action==="choice"&&q.options.includes(value)){
    return value===q.answer?result({...r,solved:true},"solved",ITEMS[value].label):result(r,"retry");
  }
  return result(r,"ignored");
}
export function advance(r){
  if(!r.solved||r.complete)return r;
  if(r.index===levelInfo(r.level).rounds-1)return {...r,complete:true};
  return {...r,index:r.index+1,matched:[],counted:[],selected:null,solved:false};
}
