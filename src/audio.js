// Explicit opt-in assistance; only a device-reported local English voice.
// Do not fall back to a remote voice or capture/record speech.
export const AUDIO_SPEEDS=[
  {rate:.50,label:"Extra slow"},
  {rate:.65,label:"Slow"},
  {rate:.83,label:"Gentle"},
  {rate:1,label:"Normal"}
];
export const DEFAULT_AUDIO_RATE=.65;
export const validAudioRate=rate=>AUDIO_SPEEDS.some(speed=>speed.rate===rate);

export function speakLocal(text,rate=DEFAULT_AUDIO_RATE,api=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance){
  try{
    if(!api||!Utterance)return false;
    const voices=api.getVoices().filter(v=>v.localService&&/^en(?:-|_|$)/i.test(v.lang));
    const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices[0];
    if(!voice)return false;
    const utterance=new Utterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=validAudioRate(rate)?rate:DEFAULT_AUDIO_RATE;
    api.cancel();api.speak(utterance);return true;
  }catch{return false;}
}
export function stopAudio(){try{globalThis.speechSynthesis?.cancel();}catch{}}
