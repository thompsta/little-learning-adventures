import {MODES,LEVELS,CATEGORIES,ITEMS,levelInfo,makeRound,activity,prompt,interact,advance} from "./engine.js";
import {restore,persist,record,resetState} from "./storage.js";
import {AUDIO_SPEEDS,validAudioRate,validPitch,PITCH_MIN,PITCH_MAX,PITCH_STEP,voiceKey,localVoices,chooseLocalVoice,speakLocal,stopAudio} from "./audio.js";
import {visual} from "./visuals.js";
import {initDrag} from "./drag.js";
import {createUpdates,updatePanel} from "./updates.js";
import {RELEASE} from "./release.js";

const root=document.getElementById("app");
let storage;try{storage=window.localStorage}catch{storage=null}
const data=restore(storage);
let screen="home",mode=data.lastMode,feedback="",audioStatus="",storageOK=true,drag=null,renderedVoiceOptions="",resetStatus="";
const current=()=>data.rounds[mode];
const save=()=>{storageOK=persist(storage,data);return storageOK};
const escape=v=>String(v).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const modeInfo=id=>MODES.find(m=>m.id===id);
let sw;try{sw=window.isSecureContext?globalThis.navigator?.serviceWorker:null;}catch{}
const updates=createUpdates({
  serviceWorker:sw,canReload:()=>screen==="settings"||current()?.complete||screen==="home",
  beforeApply:()=>{stopAudio();return save()?"":"Progress could not be saved. Try again before updating.";},
  reload:()=>window.location.reload(),
  onChange:state=>{const panel=root.querySelector("[data-app-updates]");if(panel)panel.innerHTML=updatePanel(state,RELEASE,panel.dataset.appUpdates==="notice");}
});
function appUpdates(notice=false){return `<div class="app-updates" data-app-updates="${notice?"notice":"settings"}">${updatePanel(updates.state(),RELEASE,notice)}</div>`;}
function speak(text){
  if(!data.settings.audio)audioStatus="Audio is off. A grown-up can read the words aloud.";
  else audioStatus=speakLocal(text,data.settings)?"":"No local English voice is available yet. A grown-up can read the words aloud.";
  const msg=root.querySelector(".audio-status");if(msg)msg.textContent=audioStatus;
}
function header(){
  return `<header class="topbar"><button class="icon-button home-icon" data-action="home" aria-label="Home">⌂</button><div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><span>Little Learning<small>Adventures</small></span></div><button class="icon-button" data-action="settings" aria-label="Parent settings">⚙</button></header>`;
}
function home(){
  return `<section class="home-hero"><span class="hero-art" aria-hidden="true">☀️</span><h1>Let's play!</h1><p>Pick an adventure.</p></section>
  <div class="mode-grid">${MODES.map((m,i)=>`<button class="mode-card mode-${i}" data-mode="${m.id}"><span class="mode-art" aria-hidden="true">${m.icon}</span><strong>${m.name}</strong><small>${data.rounds[m.id]&&!data.rounds[m.id].complete?"Continue playing":m.description}</small></button>`).join("")}</div>
  ${appUpdates(true)}<p class="foot-note">Go at your own pace. A grown-up can play along.</p>`;
}
function playMode(id,force=false){
  if(!modeInfo(id))return;
  stopAudio();mode=id;data.lastMode=id;screen="game";feedback="";audioStatus="";
  if(force||!current()||current().complete)data.rounds[id]=makeRound(id,data.settings.level,data.settings.category);
  save();render();if(!current().solved)speak(prompt(activity(current()),current()));
}
function progress(r){
  const n=levelInfo(r.level).rounds,done=r.index+Number(r.solved);
  return `<div class="progress-row"><span>${modeInfo(r.mode).icon} ${modeInfo(r.mode).name}</span><span aria-label="Activity ${r.index+1} of ${n}">${r.index+1} / ${n}</span></div><div class="stars" role="progressbar" aria-label="Activities completed" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${done}">${Array.from({length:n},(_,i)=>`<span class="${i<done?"earned":i===r.index?"current":""}">${i<done?"★":"☆"}</span>`).join("")}</div>`;
}
function tile(id,attr,style="",disabled=false,outline=false){
  const item=ITEMS[id];
  return `<button class="tile ${style}" ${attr} aria-label="${escape(item.label)}${outline?" outline":""}"${style.includes("selected")?' aria-pressed="true"':attr.startsWith("data-piece")?' aria-pressed="false"':""} ${disabled?"disabled":""}>${visual(id,outline)}</button>`;
}
function matchBoard(q,r){
  const grid=count=>`style="--columns:${count}"`;
  return `<div class="board-label"><span aria-hidden="true">🧩</span> Find the matching outline</div>
  <div class="tile-grid target-grid" ${grid(q.targets.length)}>${q.targets.map(id=>tile(id,`data-target="${id}"`,"target "+(r.matched.includes(id)?"placed":""),r.matched.includes(id)||r.solved,!r.matched.includes(id))).join("")}</div>
  <div class="board-divider" aria-hidden="true">↑</div><div class="board-label">Pick a piece</div>
  <div class="tile-grid pieces-grid ${data.settings.drag?"drag-enabled":""}" ${grid(q.pieces.length)}>${q.pieces.map(id=>r.matched.includes(id)?'<div class="piece-empty" aria-hidden="true">✓</div>':tile(id,`data-piece="${id}"`,"piece "+(r.selected===id?"selected":""),r.solved)).join("")}</div>
  <p class="foot-note">${data.settings.drag?"Tap a piece and its match, or drag it.":"Tap a piece, then tap its match."}</p>`;
}
function findBoard(q,r){
  return `<div class="tile-grid choices" style="--columns:${Math.min(q.options.length,2)}">${q.options.map(id=>tile(id,`data-choice="${id}"`,"choice "+(r.solved&&id===q.answer?"placed":""),r.solved)).join("")}</div>`;
}
function countBoard(q,r){
  const all=r.counted.length===q.quantity;
  return `<div class="count-total" aria-label="${r.counted.length} counted" aria-live="polite">${r.counted.length}</div>
  <div class="object-grid" style="--columns:${Math.min(q.quantity,q.quantity<=5?3:5)}">${Array.from({length:q.quantity},(_,i)=>`<button class="object-tile ${r.counted.includes(i)?"counted":""}" data-object="${i}" aria-label="${q.singular} ${i+1}${r.counted.includes(i)?", counted":""}" ${r.counted.includes(i)||r.solved?"disabled":""}><span aria-hidden="true">${q.picture}</span><b>${r.counted.includes(i)?r.counted.indexOf(i)+1:""}</b></button>`).join("")}</div>
  ${all&&q.options.length?`<div class="board-label">How many?</div><div class="tile-grid numbers" style="--columns:${q.options.length}">${q.options.map(n=>tile("n:"+n,`data-choice="${n}"`,"choice "+(r.solved&&n===q.quantity?"placed":""),r.solved)).join("")}</div>`:""}`;
}
function patternBoard(q,r){
  return `<div class="pattern-row" aria-label="Pattern: ${q.sequence.map(id=>ITEMS[id].label).join(", ")}, what comes next?">${q.sequence.map(id=>`<div class="pattern-token">${visual(id)}</div>`).join("")}<div class="pattern-token gap-token">${r.solved?visual(q.answer):"?"}</div></div>
    ${findBoard(q,r)}`;
}
function game(r){
  if(r.complete)return completion(r);
  const q=activity(r),board=q.mode==="match"?matchBoard(q,r):q.mode==="find"?findBoard(q,r):q.mode==="count"?countBoard(q,r):patternBoard(q,r);
  return `<section class="game-card">${progress(r)}
    <div class="prompt"><h1>${escape(q.mode==="pattern"?"What comes next?":prompt(q,r))}</h1><button class="listen" data-action="hear" aria-label="Hear the instructions" ${data.settings.audio?"":"disabled"}>🔊 Hear again</button><p class="audio-status" role="status">${escape(audioStatus)}</p></div>
    ${board}
    <p class="feedback ${r.solved?"success":""}" role="status">${escape(feedback|| (r.solved?"⭐ Amazing work!":""))}</p>
    ${r.solved?`<button class="primary" data-action="next">${r.index===levelInfo(r.level).rounds-1?"Celebrate!":"Next adventure"} →</button>`:""}
  </section>`;
}
function completion(r){
  const count=levelInfo(r.level).rounds;
  return `<section class="game-card celebration"><span class="celebrate-art" aria-hidden="true">🎉</span><h1>Amazing, explorer!</h1><p>Look at all your stars!</p><div class="celebrate-stars" aria-label="${count} stars">${"★ ".repeat(count)}</div><p>You finished ${count} little adventures!</p>
  <button class="primary" data-action="again">Play again</button><button class="secondary" data-action="home">Pick another game</button>${appUpdates(true)}</section>`;
}
function voiceOptions(){
  const voices=localVoices(),preferred=data.settings.voiceKey,active=chooseLocalVoice(voices,preferred);
  const missing=preferred&&!voices.some(v=>voiceKey(v)===preferred);
  return `<label class="setting-row voice-row" for="voice"><span><strong>Voice</strong><small>Choose from local English voices on this device.</small></span>
    <select id="voice"><option value="" ${preferred===null?"selected":""}>Automatic (local English)</option>
    ${missing?`<option value="${escape(preferred)}" selected>Saved voice (not available)</option>`:""}
    ${voices.map(v=>`<option value="${escape(voiceKey(v))}" ${preferred===voiceKey(v)?"selected":""}>${escape(v.name||"English voice")} — ${escape(v.lang)}</option>`).join("")}</select></label>
    <p class="voice-status" role="status">${active?`${voices.length} local English voice${voices.length===1?"":"s"} available. Using ${escape(active.name||"English voice")} (${escape(active.lang)}).${missing?" Your saved voice is unavailable; using a local fallback.":""}`:"No local English voices are currently available. Read prompts aloud or try refreshing the list."}</p>`;
}
function refreshVoicePicker(){
  if(screen!=="settings")return;
  const panel=root.querySelector("[data-voice-picker]");
  // Avoid disrupting an open native picker when the browser reports the same list.
  if(panel){const next=voiceOptions();if(renderedVoiceOptions!==next){
    const focused=document.activeElement?.id==="voice";
    panel.innerHTML=next;renderedVoiceOptions=next;
    if(focused)root.querySelector("#voice")?.focus();
  }}
}
function resetPanel(){
  const name=current()?modeInfo(mode)?.name:null;
  return `<section class="reset-panel" aria-labelledby="reset-heading"><h2 id="reset-heading">Reset progress</h2>
    <p>Reset only this app on this device. No browser history or other apps are affected.</p>
    <button class="secondary" data-action="reset-round" ${name?"":"disabled"}>Restart current game</button>
    <p class="reset-note">${name?escape(name)+" starts a fresh round; other rounds, history and preferences stay saved.":"Play a game first to restart its round."}</p>
    <button class="secondary reset-destructive" data-action="reset-progress">Reset learning progress</button>
    <p class="reset-note">Clear every saved round and completion history. Keep your current preferences.</p>
    <button class="secondary reset-destructive" data-action="reset-defaults">Reset to defaults</button>
    <p class="reset-note">Clear all progress and restore original learning, touch and audio settings.</p>
    <p id="reset-status" class="reset-status" role="status" aria-live="polite">${escape(resetStatus)}</p></section>`;
}
function performReset(kind){
  if(screen!=="settings")return;
  const name=current()?modeInfo(mode)?.name:null;
  if(kind==="round"&&!name)return;
  const promptText=kind==="round"?`Restart ${name} with a fresh round? Your other games, completion history and settings will stay saved.`:
    kind==="progress"?"Clear ALL saved rounds and completed-round history on this device? Your settings will stay saved. This cannot be undone.":
    "Clear ALL learning progress and restore the original settings on this device? This cannot be undone.";
  if(!confirm(promptText))return;
  const next=resetState(data,kind);if(!next)return;
  // Persist exactly one app-specific record. Failure must not pretend to erase progress.
  if(!persist(storage,next)){
    storageOK=false;resetStatus="Reset could not be saved. Your current progress and settings have not been changed. Try again.";render();return;
  }
  stopAudio();Object.assign(data,next);storageOK=true;mode=data.lastMode;feedback="";audioStatus="";
  resetStatus=kind==="round"?`${name} is ready for a fresh round. Tap Back to play.`:
    kind==="progress"?"Learning progress cleared. Your preferences are unchanged.":"Progress and preferences reset to their original defaults.";
  render();
}
function settings(){
  renderedVoiceOptions=voiceOptions();
  return `<section class="game-card settings"><h1>Parent settings</h1><p>Choose a comfortable level and play together.</p><h2>Learning level</h2>
    <div class="level-list">${LEVELS.map((l,i)=>`<button class="level-option ${data.settings.level===l.id?"chosen":""}" data-level="${l.id}" aria-pressed="${data.settings.level===l.id}"><span class="level-icon">${["🌱","🌿","🌳"][i]}</span><span><strong>${l.name}</strong><small>${l.description} · ${l.rounds} activities</small></span></button>`).join("")}</div>
    <h2>Match It puzzles</h2><label class="setting-row" for="category"><span><strong>Practice category</strong><small>Choose a type of puzzle or mix them.</small></span><select id="category">${CATEGORIES.map(c=>`<option value="${c}" ${data.settings.category===c?"selected":""}>${c[0].toUpperCase()+c.slice(1)}</option>`).join("")}</select></label>
    <h2>Touch and listening</h2><label class="setting-row"><span><strong>Allow dragging pieces</strong><small>Tap-to-match always works.</small></span><input id="drag" type="checkbox" ${data.settings.drag?"checked":""}></label>
    <label class="setting-row"><span><strong>Spoken instructions</strong><small>Uses an available local English voice only.</small></span><input id="audio" type="checkbox" ${data.settings.audio?"checked":""}></label>
    <div data-voice-picker>${renderedVoiceOptions}</div>
    <button class="secondary voice-refresh" data-action="refresh-voices">Refresh voice list</button>
    <p class="voice-help">On iPhone, download another English voice in Settings → Accessibility → Read &amp; Speak (or Spoken Content) → Voices. Reopen this app and refresh the list. Siri or downloaded voices may not be exposed to web apps.</p>
    <label class="setting-row" for="rate"><span><strong>Audio speed</strong><small>Words, directions and counting.</small></span><select id="rate">${AUDIO_SPEEDS.map(s=>`<option value="${s.rate}" ${data.settings.rate===s.rate?"selected":""}>${s.label} — ${s.rate.toFixed(2)}×</option>`).join("")}</select></label>
    <label class="setting-row pitch-row" for="pitch"><span><strong>Voice pitch</strong><small>Lower or higher tone (1.00× is original).</small></span><output id="pitch-value" for="pitch">${data.settings.pitch.toFixed(2)}×</output><input id="pitch" type="range" min="${PITCH_MIN}" max="${PITCH_MAX}" step="${PITCH_STEP}" value="${data.settings.pitch}"></label>
    <button class="secondary" data-action="preview-audio" ${data.settings.audio?"":"disabled"}>🔊 Try audio</button><p class="audio-status" role="status">${escape(audioStatus)}</p>
    <h2>Progress on this device</h2><div class="history">${MODES.map(m=>`<div><strong>${data.history.filter(h=>h.mode===m.id).length}</strong><small>${m.name} rounds</small></div>`).join("")}</div>
    ${resetPanel()}${appUpdates()}<details><summary>Install on iPhone</summary><p>Open in Safari, tap Share, choose Add to Home Screen, and open the icon once while online. The app can then work offline. Local voice availability varies.</p></details>
    <button class="primary" data-action="return">Back to play</button></section>`;
}
function render(){
  // Preserve keyboard focus across a redraw when the corresponding control remains.
  const active=document.activeElement,wasFocused=active&&root.contains?.(active);
  let selector="";
  if(wasFocused){
    if(active.id)selector="#"+active.id;
    else for(const attr of ["action","mode","level","piece","target","object","choice"]){
      if(active.dataset?.[attr]!==undefined){selector=`[data-${attr}="${active.dataset[attr]}"]`;break;}
    }
  }
  drag?.cancel();
  root.innerHTML=header()+(screen==="settings"?settings():screen==="game"&&current()?game(current()):home())+(!storageOK?'<p class="foot-note" role="status">Progress cannot be saved on this device right now.</p>':"");
  if(wasFocused){
    const next=selector?root.querySelector(selector):null;
    if(next&&!next.disabled)next.focus();
    else root.querySelector('[data-action="next"], [data-action="again"], [data-piece]:not(:disabled), [data-target]:not(:disabled), [data-object]:not(:disabled), [data-choice]:not(:disabled), [data-mode], [data-action="return"]')?.focus();
  }
}
function applyInteraction(action,value,renderNow=true){
  if(screen!=="game"||!current())return false;
  const r=current(),q=activity(r),result=interact(r,action,value);
  if(result.kind==="ignored")return false;
  data.rounds[mode]=result.round;
  const n=result.round;
  let say="";
  if(result.kind==="retry"){feedback="Good try! Try another one.";say="Good try. Try another one.";}
  if(result.kind==="hint"){feedback="Pick a piece first!";say="Pick a piece first.";}
  if(result.kind==="selected"){feedback="";say=prompt(q,n);}
  if(result.kind==="matched"){feedback="⭐ That's a match!";say=result.word+"! Great matching!";}
  if(result.kind==="counted"){feedback="";say=result.word+(n.counted.length===q.quantity&&q.options.length?"! "+prompt(q,n):"");}
  if(result.kind==="solved"){feedback="⭐ Wonderful work!";say=result.word?result.word+"! Wonderful work!":"Wonderful work!";}
  save();
  if(renderNow){render();if(say)speak(say);}
  return true;
}
drag=initDrag(root,{enabled:()=>data.settings.drag&&screen==="game"&&mode==="match"&&!current()?.solved,
  onDrop:(piece,target)=>{if(applyInteraction("piece",piece,false))applyInteraction("target",target);},
  onMiss:piece=>{if(applyInteraction("piece",piece,false)){feedback="Try putting it in a matching outline.";render();speak("Try the matching outline.");}}
});
root.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||b.disabled||drag.ignoreClick(e))return;
  const d=b.dataset;
  if(d.mode){playMode(d.mode);return;}
  if(d.level&&LEVELS.some(l=>l.id===d.level)&&d.level!==data.settings.level){
    if(Object.values(data.rounds).some(r=>!r.complete)&&!confirm("Change level and start fresh rounds? Your completed rounds stay saved."))return;
    data.settings.level=d.level;data.rounds={};data.lastMode=null;mode=null;save();render();return;
  }
  if(d.piece){applyInteraction("piece",d.piece);return;}
  if(d.target){applyInteraction("target",d.target);return;}
  if(d.object!==undefined){applyInteraction("object",Number(d.object));return;}
  if(d.choice){applyInteraction("choice",mode==="count"?Number(d.choice):d.choice);return;}
  switch(d.action){
    case "home":stopAudio();screen="home";feedback="";audioStatus="";render();break;
    case "settings":stopAudio();screen="settings";audioStatus="";resetStatus="";render();break;
    case "return":stopAudio();screen=current()?"game":"home";audioStatus="";render();break;
    case "again":playMode(mode,true);break;
    case "hear":if(current()&&!current().complete)speak(prompt(activity(current()),current()));break;
    case "reset-round":performReset("round");break;
    case "reset-progress":performReset("progress");break;
    case "reset-defaults":performReset("defaults");break;
    case "refresh-voices":refreshVoicePicker();break;
    case "preview-audio":speak("Hi, little explorer! Can you find the blue circle? Wonderful work! One, two, three.");break;
    case "next":if(current()?.solved&&!current().complete){stopAudio();data.rounds[mode]=advance(current());feedback="";audioStatus="";data.history=record(data.history,current());save();render();speak(current().complete?"Amazing! You earned all your stars!":prompt(activity(current()),current()));}break;
    case "update-check":if(screen==="settings")void updates.check();break;
    case "update-apply":updates.apply();break;
  }
});
root.addEventListener("change",e=>{
  const {id,value,checked}=e.target;
  if(screen!=="settings")return;
  if(id==="audio"||id==="drag"){data.settings[id]=Boolean(checked);if(id==="audio"&&!checked)stopAudio();audioStatus="";}
  else if(id==="rate"&&validAudioRate(Number(value))){data.settings.rate=Number(value);stopAudio();audioStatus="";}
  else if(id==="voice"&&(value===""||localVoices().some(v=>voiceKey(v)===value))){data.settings.voiceKey=value||null;stopAudio();audioStatus="";}
  else if(id==="pitch"&&validPitch(Number(value))){data.settings.pitch=Number(value);stopAudio();audioStatus="";}
  else if(id==="category"&&CATEGORIES.includes(value)&&value!==data.settings.category){
    if(data.rounds.match&&!data.rounds.match.complete&&!confirm("Start a fresh matching round with this puzzle category?")){render();return;}
    data.settings.category=value;delete data.rounds.match;if(data.lastMode==="match")data.lastMode=null;if(mode==="match")mode=null;
  }else return;
  save();render();root.querySelector("#"+id)?.focus();
});
root.addEventListener("input",e=>{
  if(screen==="settings"&&e.target.id==="pitch"&&validPitch(Number(e.target.value))){
    const output=root.querySelector("#pitch-value");if(output)output.textContent=Number(e.target.value).toFixed(2)+"×";
  }
});
globalThis.speechSynthesis?.addEventListener?.("voiceschanged",refreshVoicePicker);
document.addEventListener?.("visibilitychange",()=>{if(document.visibilityState==="visible")refreshVoicePicker();});
render();
if(sw){void updates.check({automatic:true});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void updates.check({automatic:true});});}
