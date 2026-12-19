import {NoteDetector} from '../site/js/core/pitch-detect.js';
import {NAMES12} from '../site/js/core/note.js';
const sr=48000;
const tone=(f,t)=>[1,.5,.3,.2].reduce((v,a,k)=>v+a*Math.sin(2*Math.PI*f*(k+1)*t),0)/2;
function render(events,dur){ // events: [start,end,freq,{trem,decay}]
  const N=Math.round(dur*sr), out=new Float32Array(N);
  for(const [s,e,f,o={}] of events){
    for(let i=Math.round(s*sr);i<Math.min(N,Math.round((e+0.04)*sr));i++){
      const t=i/sr, lt=t-s;
      let env=Math.min(1,lt/0.008)*Math.exp(-(o.decay??1.0)*lt);
      if(t>e) env*=Math.max(0,1-(t-e)/0.04); // release
      if(o.trem) env*=1+o.trem*Math.sin(2*Math.PI*6*t);
      out[i]+=0.25*env*tone(f,t);
    }
  }
  for(let i=0;i<N;i++) out[i]+=0.002*(Math.random()-.5);
  return out;
}
function run(name,events,dur,expect){
  const sig=render(events,dur), d=new NoteDetector(); d.threshold=0.01;
  const got=[];
  for(let t=0.05;t<dur;t+=0.02){ const end=Math.round(t*sr); if(end<2048) continue;
    const r=d.push(sig.subarray(end-2048,end),sr,t*1000); if(r!==null) got.push(NAMES12[r%12]+(Math.floor(r/12)-1)+'@'+t.toFixed(2)); }
  const ok=got.length===expect; console.log(ok?'OK  ':'FOUT',name,'→',got.join(' '));
  return ok;
}
const C=261.63,D=293.66,E=329.63,G2=98;
let all=true;
all&=run('lang C met tremolo',[[0.1,1.6,C,{trem:.25}]],2,1);
all&=run('lang C, langzaam wegsterven',[[0.1,3,C,{decay:1.5}]],3.2,1);
all&=run('C C met loslaten',[[0.1,0.6,C],[0.68,1.3,C]],1.6,2);
all&=run('C C snel (kleine dip)',[[0.1,0.5,C],[0.56,1.0,C]],1.3,2);
all&=run('C dan D legato',[[0.1,0.6,C],[0.6,1.2,D]],1.5,2);
all&=run('E E E kwartnoten',[[0.1,0.45,E],[0.55,0.9,E],[1.0,1.35,E]],1.6,3);
all&=run('lage G2 lang',[[0.1,1.5,G2,{trem:.2}]],1.8,1);
all&=run('stilte',[],1,0);
const sq=(f,t)=>Math.sign(Math.sin(2*Math.PI*f*t))*0.6;
function runSq(name,evs,dur,expect){ const N=Math.round(dur*sr),o=new Float32Array(N);
 for(const [s0,e0,f] of evs) for(let i=Math.round(s0*sr);i<Math.min(N,Math.round((e0+0.03)*sr));i++){const t=i/sr,lt=t-s0;let env=Math.min(1,lt/0.005)*(1+0.3*Math.sin(2*Math.PI*5.5*t));if(t>e0)env*=Math.max(0,1-(t-e0)/0.03);o[i]+=0.2*env*sq(f,t);}
 for(let i=0;i<N;i++)o[i]+=0.002*(Math.random()-.5);
 const d=new NoteDetector();d.threshold=0.01;const got=[];
 for(let t=0.05;t<dur;t+=0.02){const end=Math.round(t*sr);if(end<2048)continue;const r=d.push(o.subarray(end-2048,end),sr,t*1000);if(r!==null)got.push(NAMES12[r%12]+(Math.floor(r/12)-1)+'@'+t.toFixed(2));}
 const ok=got.length===expect;console.log(ok?'OK  ':'FOUT',name,'→',got.join(' '));return ok;}
all&=runSq('speelgoed-blokgolf lang G4',[[0.1,2,392]],2.3,1);
all&=runSq('speelgoed-blokgolf G G',[[0.1,0.5,392],[0.6,1.0,392]],1.3,2);
all&=runSq('speelgoed-blokgolf C D E',[[0.1,0.45,C],[0.55,0.9,D],[1.0,1.35,E]],1.6,3);
console.log(all?'ALLES GOED':'ER ZIJN FOUTEN');
