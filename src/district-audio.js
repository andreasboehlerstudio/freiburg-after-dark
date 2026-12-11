// The score always follows the same recording. The changing distance to the
// street, stage or club door only changes its acoustic treatment.
// Each row contains lowpass cutoffs for approach / mission / boss / surge,
// low-shelf weight in dB, ambience mix and the location's short motif.
const places = {
  kajo:        [[6800,14200,11200,18000], .7,.25,[950,1270]],
  stuehlinger: [[8200, 5100,13400,18600],1.1,.28,[294,440]],
  park:        [[5200,11400,13900,18400], .6,.24,[392,587]],
  haslach:     [[6900, 8600,12300,17000],1.4,.23,[660,495]],
  wiehre:      [[4200, 6300,10200,16800], .5,.26,[523,784]],
  bermuda:     [[2600, 5500, 1800,19200],2.4,.32,[196,294]],
};
const states={approach:0,mission:1,boss:2,surge:3,clear:4};
const index=phase=>Object.hasOwn(states,phase)?states[phase]:0;
const glide=(param,value,t,tau)=>{
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value,t,tau);
};

export function districtInsert(ctx,source,output,id){
  const [cutoffs,weight]=places[id];
  const bass=ctx.createBiquadFilter(),air=ctx.createBiquadFilter(),level=ctx.createGain();
  bass.type='lowshelf';bass.frequency.value=120;
  air.type='lowpass';air.Q.value=-2;
  air.frequency.value=Math.min(19500,ctx.sampleRate*.46);
  source.connect(bass);bass.connect(air);air.connect(level);level.connect(output);
  let previous;
  return {
    setPhase(phase){
      const i=index(phase);
      if(i===previous)return;
      previous=i;
      const now=ctx.currentTime, tau=i===3?.075:.19;
      glide(air.frequency,Math.min(cutoffs[i]??16500,ctx.sampleRate*.46),now,tau);
      glide(bass.gain,[0,.4,.7,1,0][i]*weight,now,tau);
      glide(level.gain,[.82,.94,.9,1,.84][i],now,tau);
    },
    disconnect(){bass.disconnect();air.disconnect();level.disconnect();}
  };
}

// Render a seeded stereo soundscape only on arrival. One looping Web Audio
// node then handles the entire ambience, independent of the game frame rate.
// Periodic sounds are added with wrapped tails, so their decays cross the seam.
export function* districtSamples(ctx,id){
  const rate=12000, seconds=12, n=rate*seconds;
  const buffer=ctx.createBuffer(2,n,rate);
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
  let seed=0xd1f7a+Object.keys(places).indexOf(id)*4099;
  function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;}
  function add(i,v,pan){
    if(i>=n)i-=n;
    left[i]+=v*(1-pan);right[i]+=v*(1+pan);
  }
  // Exponentially damped resonators. Nearby glass, the tram bell and distant
  // church bells have very different partials even at the same pitch.
  function* ring(start,freq,duration,strength,pan,partials){
    const from=Math.round(start*rate),len=Math.round(duration*rate);
    for(const [ratio,level,decay] of partials){
      const omega=2*Math.PI*freq*ratio/rate;
      const coef=2*Math.cos(omega),fall=Math.exp(-7/(len*decay));
      let s=0,prev=-Math.sin(omega),amp=level*strength;
      for(let j=0;j<len;j++){
        if(!(j&8191))yield;
        add(from+j,s*amp*Math.min(1,j/55),pan);
        const next=coef*s-prev;prev=s;s=next;amp*=fall;
      }
    }
  }
  const brass=[[1,1,1],[2.014,.39,.69],[2.66,.24,.45],[4.12,.07,.27]];
  const strings=[[1,1,1],[2,.5,.58],[3,.26,.34],[4,.11,.2]];
  // Low distant city air. The first 0.25 s and the tail use the same noise
  // history so neither channel steps abruptly at the repeat boundary.
  const rail=id==='kajo'||id==='stuehlinger',cinema=id==='wiehre',club=id==='bermuda';
  const overlap=rate/4;
  for(const channel of [left,right]){
    let low=0,mid=0,rumble=0,roar=0;
    for(let i=0;i<n+overlap;i++){
      if(!(i&4095))yield;
      const j=i%n, t=j/rate;
      const raw=noise();low+=(raw-low)*.045;mid+=(raw-mid)*.265;
      rumble+=(low-rumble)*.015;roar+=(mid-roar)*.103;
      let value=.22*(low-rumble)+.032*(mid-low);
      if(rail){
        // Left-to-right pass, with the wheel joints in pairs.
        const u=t-(id==='kajo'?4.4:5.6),near=Math.max(0,1-Math.abs(u)/4.3);
        const pan=1+(channel===left?-.13:.13)*u;
        const beat=(j%(id==='kajo'?5100:3800))/rate;
        const joint=Math.max(0,1-Math.min(beat,Math.abs(beat-.084))/.032);
        value+=pan*near*near*((low-rumble)*.8+(mid-low)*(.09+.57*joint));
      }else if(cinema){
        // A 24 fps film gate and the softer sprocket movement every fourth frame.
        const tick=(j+250)%500;
        value+=Math.max(0,1-tick/95)**2*(mid-low)*((j+250)%2000<500?.47:.27);
      }else if(club){
        const p=(j%18000)/18000;
        value+=(roar-low)*(.4+.24*Math.abs(p-.5)*2)+.06*(mid-low);
      }
      if(i<n)channel[i]=value;
      else channel[j]+= (value-channel[j])*(1-j/overlap);
    }
  }
  switch(id){
    case 'kajo':
      yield* ring(1.22,945,1.35,.16,-.42,brass);
      yield* ring(1.56,943,1.7,.15,-.32,brass);
      yield* ring(9.36,1320,.54,.08,.35,brass);
      break;
    case 'stuehlinger':
      // Distant two-note signal and a falling rail whine.
      yield* ring(.4,294,2.35,.075,-.31,strings);yield* ring(.85,440,1.8,.054,-.27,strings);
      for(let i=0;i<rate*5;i++){
        if(!(i&4095))yield;
        const u=i/(rate*5);
        add(3*rate+i,Math.sin(2*Math.PI*(695-45*u)*u*5)*u*(1-u)*.09,u-.5);
      }
      break;
    case 'park':
      yield* ring(9.8,196,4.8,.129,.24,brass);yield* ring(11.4,294,3.3,.084,.28,brass);
      for(const [i,note] of [196,293.66,392,493.88,440,293.66].entries())
        yield* ring(1.1+i*.39,note,1.15,.07,-.36,strings);
      break;
    case 'haslach':
      for(const t of [1.4,8.7]){
        yield* ring(t,660,.68,.091,.37,strings);yield* ring(t+.23,495,1.06,.11,.37,strings);
        // A short door release, using two slightly detuned harmonics.
        yield* ring(t+1.15,100,.7,.09,.34,[[1,1,1],[3.02,.7,1],[5,.28,1],[9,.14,.8]]);
      }
      break;
    case 'wiehre':
      for(const t of [.65,4.45,10.4]){
        yield* ring(t,1180,.32,.08,-.37,brass);yield* ring(t+.065,1560,.28,.045,-.35,brass);
      }
      break;
    case 'bermuda':
      // Diffuse wordless crowd swells behind the club door. No second
      // rhythmic loop competes with the recording or leaks through music mute.
      for(let j=0;j<18;j++){
        yield;
        const start=Math.floor((noise()+1)*n/2),p=noise()*.52,f=280+noise()*96;
        for(let i=0;i<rate*.9;i++){
          const u=i/(rate*.9);
          add(start+i,Math.sin(2*Math.PI*(f+26*u)*i/rate)*.1*u*(1-u),p);
        }
      }
      break;
  }
  return buffer;
}

// Offline captures can render the same samples synchronously.
export function districtBuffer(ctx,id){
  const samples=districtSamples(ctx,id);
  let chunk;
  do{chunk=samples.next();}while(!chunk.done);
  return chunk.value;
}

export function startDistrict(ctx,buffer,bus,id,offset=0,when=ctx.currentTime){
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.loop=true;source.buffer=buffer;gain.gain.value=0;
  source.connect(gain);gain.connect(bus);source.start(when,offset);
  let previous;
  return {
    setPhase(phase){
      const i=index(phase);
      if(i===previous)return;
      previous=i;
      const mix=id==='bermuda'?[.78,.98,.5,1.22,0]:[.88,1,.63,.43,0];
      glide(gain.gain,mix[i]*places[id][2],Math.max(when,ctx.currentTime),.14);
    },
    stopAt(t){source.stop(t);},
    stop(){
      source.stop();source.disconnect();gain.disconnect();
      return (offset+Math.max(0,ctx.currentTime-when))%buffer.duration;
    },
  };
}

export function districtCue(engine,event){
  const motif=places[event.level]?.[3];
  if(!motif||!engine.volume||!engine.mix.effects)return;
  const t=engine.ctx.currentTime;
  if(event.type==='district-objective'){
    if(!event.success)return;
    motif.forEach((hz,i)=>engine.tone(hz,t+i*.11,.38,.054,'triangle',engine.fxBus));
  }else{
    engine.hiss(t,.4,.13,event.level==='bermuda'?450:1400,engine.fxBus,{end:event.level==='bermuda'?5200:220});
    engine.tone(motif[0]/4,t,.54,.125,'sine',engine.fxBus,47);
  }
}
