// Original notes and synthesis. No recordings, samples, or third-party tracks.
import { mkdir,writeFile } from 'node:fs/promises';

const rate=22050, tau=Math.PI*2;
const compositions = {
  piano:{tempo:78, chords:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,69]], melody:[72,76,79,76,74,72,69,67], timbre:'keys'},
  acoustic:{tempo:86, chords:[[55,59,62,67],[52,55,59,64],[48,52,55,60],[50,54,57,62]], melody:[67,71,69,67,74,72,69,66], timbre:'pluck'},
  jazz:{tempo:94, chords:[[60,64,67,71],[57,60,64,67],[50,53,57,60],[55,59,62,65]], melody:[76,74,71,69,72,69,67,65], timbre:'jazz'},
  heritage:{tempo:76, chords:[[55,62,67,74],[57,64,69,76],[53,60,65,72],[55,60,62,67]], melody:[67,72,74,76,79,76,74,72], timbre:'silk'},
  cinematic:{tempo:72, chords:[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]], melody:[76,72,74,79,76,72,71,69], timbre:'pad'},
};
function wave(note,t,timbre){
  const f=440*2**((note-69)/12),a=tau*f*t;
  if(timbre==='pad')return .53*Math.sin(a)+.28*Math.sin(a*1.003)+.14*Math.sin(2*a)+.05*Math.sin(3*a);
  if(timbre==='silk')return .66*Math.sin(a+.22*Math.sin(tau*4.8*t))+.2*Math.sin(2*a)+.09*Math.sin(3*a)+.05*Math.sin(5*a);
  if(timbre==='pluck')return .65*Math.sin(a)+.2*Math.sin(2*a)*Math.exp(-2.8*t)+.11*Math.sin(3*a)*Math.exp(-7*t)+.04*Math.sin(4*a)*Math.exp(-11*t);
  return .74*Math.sin(a)+.18*Math.sin(2.002*a)*Math.exp(-2*t)+.06*Math.sin(3.006*a)*Math.exp(-5*t)+.02*Math.sin(4.014*a)*Math.exp(-9*t);
}
function render({tempo,chords,melody,timbre}){
  const beat=60/tempo,bars=6,total=beat*4*bars, mix=new Float32Array(Math.round(total*rate));
  function tone(note,beatStart,length,amp,color=timbre){
    const start=Math.floor(beatStart*beat*rate),duration=length*beat;
    const attack=color==='pad'?.18:color==='keys'?.017:.024;
    for(let i=0;i<Math.floor(duration*rate)&&i+start<mix.length;i++){
      const t=i/rate,decay=color==='pad'?Math.exp(-t*.34):Math.exp(-t*(color==='pluck'?2.5:1.6));
      const shape=Math.min(1,t/attack,Math.max(0,(duration-t)/.085))*decay;
      mix[start+i]+=amp*shape*wave(note,t,color);
    }
  }
  for(let bar=0;bar<bars;bar++){
    const chord=chords[bar%chords.length],beatStart=bar*4,step=timbre==='jazz'?.66:.5;
    tone(chord[0]-12,beatStart,timbre==='pad'?3.9:2.15,.17,timbre==='pad'?'pad':'keys');
    if(timbre==='pad'){
      for(let j=1;j<chord.length;j++)tone(chord[j],beatStart+.12*j,3.95-.1*j,.12,'pad');
      tone(melody[(bar*2)%8],beatStart+.55,2.35,.18,'keys');
      if(bar!==bars-1)tone(melody[(bar*2+1)%8],beatStart+2.9,1.05,.13,'keys');
    }else{
      const arpeggio=[0,1,2,3,2,1,3,2];
      for(let j=0;j<8;j++){
        const pos=Math.floor(j/2)+(j%2?step:0);
        tone(chord[arpeggio[j]],beatStart+pos,timbre==='silk'?.76:1.12,j%2?.082:.118);
      }
      tone(melody[(bar*2)%8],beatStart+step,1.26,.16);
      tone(melody[(bar*2+1)%8],beatStart+2+step,1.14,.125);
    }
  }
  const reverb=mix.slice(),a=Math.round(rate*.081),b=Math.round(rate*.138);
  let peak=.01;
  for(let i=0;i<mix.length;i++){
    const edge=Math.min(1,i/(rate*.10),(mix.length-1-i)/(rate*.26));
    mix[i]=(reverb[i]+(reverb[i-a]??0)*.105+(reverb[i-b]??0)*.055)*edge;
    peak=Math.max(peak,Math.abs(mix[i]));
  }
  const file=Buffer.alloc(44+2*mix.length);
  file.write('RIFF',0);file.writeUInt32LE(file.length-8,4);file.write('WAVEfmt ',8);
  file.writeUInt32LE(16,16);file.writeUInt16LE(1,20);file.writeUInt16LE(1,22);
  file.writeUInt32LE(rate,24);file.writeUInt32LE(rate*2,28);file.writeUInt16LE(2,32);file.writeUInt16LE(16,34);
  file.write('data',36);file.writeUInt32LE(mix.length*2,40);
  for(let i=0;i<mix.length;i++)file.writeInt16LE(Math.round(mix[i]/peak*18500),44+i*2);
  return file;
}
export async function prepareExperienceAudio(){
  await mkdir('public/audio/signature-v6',{recursive:true});
  await Promise.all(Object.entries(compositions).map(([id,score])=>writeFile('public/audio/signature-v6/'+id+'.wav',render(score))));
}
