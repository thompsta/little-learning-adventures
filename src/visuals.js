import {ITEMS} from "./engine.js";
const shapes={
  circle:'<circle cx="50" cy="50" r="37"/>',
  square:'<rect x="15" y="15" width="70" height="70" rx="3"/>',
  triangle:'<path d="M50 10 L92 85 H8 Z"/>',
  star:'<path d="M50 7 L62 34 L93 38 L70 59 L76 89 L50 74 L24 89 L30 59 L7 38 L38 34 Z"/>',
  heart:'<path d="M50 86 C14 65 3 42 17 24 Q32 7 50 28 Q68 7 83 24 C97 42 86 65 50 86 Z"/>',
  diamond:'<path d="M50 7 L91 50 L50 93 L9 50 Z"/>',
  rectangle:'<rect x="8" y="24" width="84" height="52" rx="3"/>',
  oval:'<ellipse cx="50" cy="50" rx="43" ry="30"/>'
};
export function visual(id,outline=false){
  const item=ITEMS[id];if(!item)return "";
  if(item.kind==="picture")return `<span class="picture" aria-hidden="true">${item.value}</span>`;
  if(item.kind==="color")return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="12" width="76" height="76" rx="23" fill="${outline?"#fff":item.color}" stroke="${item.color}" stroke-width="${outline?9:2}"${outline?' stroke-dasharray="8 5"':""}/></svg>`;
  const inner=item.kind==="shape"?shapes[item.value]:`<text x="50" y="54" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" font-weight="800" font-size="${item.value.length>1?63:81}">${item.value}</text>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${outline?"#8d819c":item.color}" stroke-linejoin="round" stroke-width="${outline?2.5:1}" ${outline?'stroke-dasharray="5 4"':""} fill="${outline?"none":item.color}">${inner}</g></svg>`;
}
