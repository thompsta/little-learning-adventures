import {MODES,LEVELS,CATEGORIES,validRound} from "./engine.js";
import {DEFAULT_AUDIO_RATE,DEFAULT_PITCH,validAudioRate,validPitch,validVoiceKey} from "./audio.js";
export const KEY="little-learning-adventures:v1";
export function defaults(){
  return {settings:{level:"starter",category:"mixed",audio:true,rate:DEFAULT_AUDIO_RATE,pitch:DEFAULT_PITCH,voiceKey:null,drag:true},lastMode:null,rounds:{},history:[]};
}
export function restore(storage){
  const d=defaults();
  try{
    const r=JSON.parse(storage.getItem(KEY));if(!r||typeof r!=="object")return d;
    const s=r.settings;
    if(LEVELS.some(l=>l.id===s?.level))d.settings.level=s.level;
    if(CATEGORIES.includes(s?.category))d.settings.category=s.category;
    for(const key of ["audio","drag"])if(typeof s?.[key]==="boolean")d.settings[key]=s[key];
    if(validAudioRate(s?.rate))d.settings.rate=s.rate;
    if(validPitch(s?.pitch))d.settings.pitch=s.pitch;
    if(validVoiceKey(s?.voiceKey))d.settings.voiceKey=s.voiceKey;
    for(const {id} of MODES)if(validRound(r.rounds?.[id],id,d.settings.level,d.settings.category))d.rounds[id]=r.rounds[id];
    if(MODES.some(m=>m.id===r.lastMode)&&d.rounds[r.lastMode])d.lastMode=r.lastMode;
    if(Array.isArray(r.history)){
      const seen=new Set();
      d.history=r.history.filter(h=>h&&MODES.some(m=>m.id===h.mode)&&LEVELS.some(l=>l.id===h.level)&&Number.isInteger(h.seed)&&h.seed>=0&&h.seed<=4294967295&&typeof h.date==="string"&&!seen.has(h.mode+":"+h.seed)&&seen.add(h.mode+":"+h.seed)).slice(-100);
    }
  }catch{}
  return d;
}
export function persist(storage,data){try{storage.setItem(KEY,JSON.stringify(data));return true;}catch{return false;}}
export function record(history,r,date=new Date().toISOString()){
  if(!r.complete||history.some(h=>h.mode===r.mode&&h.seed===r.seed))return history;
  return [...history,{mode:r.mode,level:r.level,seed:r.seed,date}].slice(-100);
}
