// Only device-reported local English voices. Never use remote speech or recording.
export const AUDIO_SPEEDS=[
  {rate:.50,label:"Extra slow"},
  {rate:.65,label:"Slow"},
  {rate:.83,label:"Gentle"},
  {rate:1,label:"Normal"}
];
export const DEFAULT_AUDIO_RATE=.65;
export const DEFAULT_PITCH=1;
export const PITCH_MIN=.8,PITCH_MAX=1.3,PITCH_STEP=.05;
export const validAudioRate=rate=>AUDIO_SPEEDS.some(speed=>speed.rate===rate);
export const validPitch=p=>typeof p==="number"&&Number.isFinite(p)&&p>=PITCH_MIN&&p<=PITCH_MAX&&Math.abs(p*20-Math.round(p*20))<1e-8;
const english=lang=>typeof lang==="string"&&/^en(?:-|_|$)/i.test(lang);
export const voiceKey=v=>JSON.stringify([v.voiceURI||"",v.name||"",v.lang]);
export function validVoiceKey(key){
  if(key===null)return true;
  if(typeof key!=="string"||key.length>1024)return false;
  try{const parts=JSON.parse(key);return Array.isArray(parts)&&parts.length===3&&parts.every(p=>typeof p==="string")&&english(parts[2])&&JSON.stringify(parts)===key;}catch{return false;}
}
export function localVoices(api=globalThis.speechSynthesis){
  try{
    const seen=new Set();
    return Array.from(api?.getVoices()||[]).filter(v=>{
      if(v?.localService!==true||!english(v.lang))return false;
      const key=voiceKey(v);
      if(!validVoiceKey(key)||seen.has(key))return false;
      seen.add(key);return true;
    });
  }catch{return [];}
}
export function chooseLocalVoice(voices,preferred=null){
  const found=preferred&&voices.find(v=>voiceKey(v)===preferred);
  if(found)return found;
  const us=v=>/^en[-_]US$/i.test(v.lang);
  const enhanced=v=>/\b(premium|enhanced)\b/i.test(v.name||"");
  return voices.find(v=>us(v)&&enhanced(v))||voices.find(enhanced)||voices.find(us)||voices[0]||null;
}
export function speakLocal(text,{rate=DEFAULT_AUDIO_RATE,pitch=DEFAULT_PITCH,voiceKey:preferred=null}={},api=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance){
  try{
    if(!api||!Utterance)return false;
    const voice=chooseLocalVoice(localVoices(api),preferred);
    if(!voice)return false;
    const utterance=new Utterance(text);utterance.voice=voice;utterance.lang=voice.lang;
    utterance.rate=validAudioRate(rate)?rate:DEFAULT_AUDIO_RATE;
    utterance.pitch=validPitch(pitch)?pitch:DEFAULT_PITCH;
    api.cancel();api.speak(utterance);return true;
  }catch{return false;}
}
export function stopAudio(){try{globalThis.speechSynthesis?.cancel();}catch{}}
