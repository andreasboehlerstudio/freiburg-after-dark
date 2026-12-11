// Keep one MP3 playhead through the whole pursuit. The insert is upstream
// of the normal crossfade, so it can never colour another district or menu.
const scenes = {
  //                  music   cutoff   low shelf dB   early reflection   water   spray cutoff
  approach:           [ .78,    5600,       -1,              0,          .100,      5100 ],
  chase:              [ .96,   16500,       .7,              0,          .070,      6500 ],
  underpass:          [ .81,    2200,      1.2,            .17,          .126,      1900 ],
  boss:               [ .94,   15500,       .5,              0,          .072,      5400 ],
  surge:              [1.00,   19000,      2.0,            .04,          .055,      6200 ],
  clear:              [ .82,   13000,        0,              0,             0,      5100 ],
};
const change=(param,value,now,tau)=>{
  param.cancelScheduledValues(now);
  param.setTargetAtTime(value,now,tau);
};

export function dreisamInsert(ctx,source,output){
  const bass=ctx.createBiquadFilter(), air=ctx.createBiquadFilter(), level=ctx.createGain();
  bass.type='lowshelf';bass.frequency.value=118;
  air.type='lowpass';air.frequency.value=Math.min(19000,ctx.sampleRate*.46);air.Q.value=-2;
  source.connect(bass);bass.connect(air);air.connect(level);level.connect(output);
  const nodes=[bass,air,level];
  let reflection;
  if(ctx.createDelay){
    // One short, dark return from the bridge wall. No feedback path.
    const delay=ctx.createDelay(.2),wall=ctx.createBiquadFilter();
    reflection=ctx.createGain();reflection.gain.value=0;
    wall.type='bandpass';wall.frequency.value=720;wall.Q.value=.55;
    delay.delayTime.value=.081;
    air.connect(wall);wall.connect(delay);delay.connect(reflection);reflection.connect(level);
    nodes.push(wall,delay,reflection);
  }
  let previous;
  return {
    setPhase(phase){
      if(previous===phase)return;
      previous=phase;
      const [mix,cutoff,boost,room]=scenes[phase],now=ctx.currentTime;
      const rise=(phase==='surge'||phase==='boss') ? .065 : .19;
      change(level.gain,mix,now,rise);
      change(air.frequency,Math.min(cutoff,ctx.sampleRate*.46),now,rise);
      change(bass.gain,boost,now,.17);
      if(reflection)change(reflection.gain,room,now,.10);
    },
    disconnect(){for(const node of nodes)node.disconnect();},
  };
}

// Original stereo texture. Generate once on arrival, independent of gameplay
// randomness. Low moving current, thin spray and short resonances over rocks.
export function riverBuffer(ctx){
  const rate=16000,frames=rate*8, overlap=rate/2;
  const buffer=ctx.createBuffer(2,frames,rate);
  let state=0x356a1b47;
  const noise=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2147483648-1;};
  for(let channel=0;channel<2;channel++){
    const dst=buffer.getChannelData(channel),tmp=new Float32Array(frames+overlap);
    let low=0,mid=0,air=0,e=0,goal=0;
    for(let i=0;i<tmp.length;i++){
      if(i%2700===0)goal=noise();
      e+=(goal-e)*.00065;
      const v=noise();mid+=.31*(v-mid);low+=.054*(mid-low);air+=.76*(v-air);
      tmp[i]=(mid-low)*(.78+.13*e)+(air-mid)*(.19+.075*e);
    }
    for(let i=0;i<94;i++){
      const start=Math.floor((noise()+1)*.5*(tmp.length-1300));
      const pitch=(860+noise()*480)*Math.PI*2/rate, strength=.05+noise()*.033;
      for(let k=0;k<1250;k++){
        const t=k/1250;
        tmp[start+k]+=Math.sin(pitch*k*(1+t*.17))*strength*Math.min(1,k/35)*(1-t)**4;
      }
    }
    dst.set(tmp.subarray(overlap));
    // Blend the head into the tail. The last sample then leads directly into
    // the first, with equal power across the otherwise uncorrelated sections.
    for(let j=0;j<overlap;j++){
      const t=j/(overlap-1)*Math.PI/2,i=frames-overlap+j;
      dst[i]=dst[i]*Math.cos(t)+tmp[j]*Math.sin(t);
    }
  }
  return buffer;
}

export function startRiver(ctx,buffer,bus,offset=0){
  const water=ctx.createBufferSource(),spray=ctx.createBiquadFilter(),level=ctx.createGain();
  water.buffer=buffer;water.loop=true;level.gain.value=0;
  spray.type='lowpass';spray.Q.value=-2;
  water.connect(spray);spray.connect(level);level.connect(bus);
  const start=ctx.currentTime;water.start(start,offset);
  let previous;
  return {
    setPhase(phase){
      if(previous===phase)return;
      previous=phase;
      const [, , , , volume, cutoff]=scenes[phase];
      change(level.gain,volume,ctx.currentTime,.19);
      change(spray.frequency,Math.min(cutoff,ctx.sampleRate*.46),ctx.currentTime,.22);
    },
    stop(){
      water.stop();water.disconnect();spray.disconnect();level.disconnect();
      return (offset+ctx.currentTime-start)%buffer.duration;
    }
  };
}

export function riverPhase(value){
  return Object.hasOwn(scenes,value)?value:'approach';
}
