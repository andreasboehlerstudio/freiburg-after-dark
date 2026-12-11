// Markers use the same 4600 × 720 world as the paintings. The six local
// challenges use movement alone, so touch, keyboard and pad work identically.
const routes={
  kajo:{areas:['BERTOLDSBRUNNEN','AUF DER KAJO','AM BÄCHLE','MARTINSTOR'],
    call:'TRITT AUF DREI MOSAIKE',win:'DREI MOSAIKE · FRISCH VERLOBT!',bonus:750,
    marks:[[650,476],[1970,618],[2980,478]]},
  stuehlinger:{areas:['HINTER DEN GLEISEN','BLAUE BRÜCKE','ÜBER DEN GLEISEN','RADSTATION'],
    call:'HOL DEN KURIER VOR DEM BRÜCKENENDE EIN',win:'SPUR GESICHERT · KIRCHPLATZ',bonus:1000,marks:[]},
  park:{areas:['AM PARKRAND','ZEUGENSUCHE','UNTER DEN BÄUMEN','HERZ-JESU-KIRCHE'],
    call:'FINDE DEN ROTEN SCHAL · GEH NAH HERAN',win:'DER KURIER · ER WILL ZUR DREISAM',bonus:800,
    marks:[[1365,466,'grill'],[2100,466,'runner'],[2920,466,'student']]},
  haslach:{areas:['GARTENSTADT','ERSTER HOF','ZWEITER HOF','BUGGINGER STRASSE 50'],
    call:'BLEIB AN BEIDEN KLINGELN STEHEN',win:'ER IST IN HAUS 50 · HOLT IHN RAUS',bonus:900,
    marks:[[1645,468],[2815,468]]},
  wiehre:{areas:['URACHSTRASSE','VOR DEM KINO','DIE ÜBERGABE','ALTER WIEHREBAHNHOF'],
    call:'STOPPE DIE ÜBERGABE · BLEIB IM LICHT',win:'DIE GÄSTELISTE · TREFFPUNKT BERMUDA',bonus:1200,
    marks:[[2495,524]]},
  bermuda:{areas:['DRIFTER’S CLUB','EXIT','AGAR','DIE LETZTE TÜR'],
    call:'HOL DIR ALLE DREI CLUBSTEMPEL',win:'DREI STEMPEL · VIP-LISTE KOMPLETT',bonus:1200,
    marks:[[304,468],[2038,468],[2465,468]]}
};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createDistrict(id,seed){
  const route=routes[id];if(!route)return null;
  const correct=((seed>>>0)%3);
  return {id,route,phase:'approach',progress:0,surge:false,surgeTime:0,clock:0,notice:0,
    done:false,expired:false,found:0,correct,runner:null,countdown:null,
    marks:route.marks.map(([x,y,type],i)=>{
      // Keep the same courier across scenes, even when his position changes.
      if(id==='park')type=i===correct?'runner':i===1?route.marks[correct][2]:type;
      return {x,y,type,i,hold:0,taken:false,wrong:false};
    })};
}
export function enterDistrict(g){
  const d=g.district,i=g.arena.index;
  d.phase=i===0?'approach':i===3?'boss':'mission';
  g.announcement=d.route.areas[i];g.announcementTime=1.8;
  if(i===1&&d.id==='stuehlinger'){
    d.runner={x:1510,y:474,walkDistance:0};d.countdown=12;
    g.announcement='BLAUE BRÜCKE · DEM KURIER NACH!';g.announcementTime=2.4;
  }
  if(i===3){d.runner=null;if(!d.done)d.expired=true;}
  else if(i>0&&!d.done&&!d.expired&&d.marks.some(m=>!m.taken&&m.x<g.arena.left&&(d.id!=='park'||m.i===d.correct))){
    fail(g,'BONUS VERPASST · WEITER →');
  }
}
function say(g,message,seconds=2){
  g.district.notice=seconds;g.announcement=message;g.announcementTime=seconds;
}
function won(g){
  const d=g.district;if(d.done||d.expired)return;
  d.done=true;g.score+=d.route.bonus;
  say(g,d.route.win+'  +'+d.route.bonus,2.6);
  g.emit('district-objective',{level:d.id,success:true});
}
function fail(g,message){
  const d=g.district;d.expired=true;say(g,message,2.5);
  g.emit('district-objective',{level:d.id,success:false});
}
function bridge(g,lead,dt){
  const d=g.district,e=d.runner;if(!e)return;
  const dx=dt*(d.done||d.expired?390:143);
  e.walkDistance+=dx;e.x+=dx;e.y=475+12*Math.sin(e.x/147);
  d.countdown=Math.max(0,(3160-e.x)/143);
  if(!d.done&&!d.expired){
    if(lead+78>=e.x&&e.x<3160)won(g);
    else if(e.x>=3160)fail(g,'KNAPP ENTWISCHT · WEITER ZUM KIRCHPLATZ');
  }
  if(e.x>4800)d.runner=null;
}
export function updateDistrict(g,dt){
  const d=g.district;d.clock+=dt;d.notice=Math.max(0,d.notice-dt);
  if(d.surge)d.surgeTime+=dt;
  if(d.phase==='boss'||d.phase==='surge'||d.phase==='clear')return;
  const humans=g.heroes.filter(h=>h.hp>0&&h.isHuman);if(!humans.length)return;
  const lead=Math.max(...humans.map(h=>h.x));d.progress=Math.max(lead,d.progress);
  if(d.id==='stuehlinger'){bridge(g,lead,dt);return;}
  if(d.done||d.expired)return;
  if(d.id==='wiehre'){
    if(lead<2160&&d.countdown===null)return;
    d.countdown=(d.countdown??16)-dt;
    if(d.countdown<=0){fail(g,'ÜBERGABE VERPASST · ZUM NACHTKASSIERER');return;}
  }
  for(const m of d.marks){
    if(m.taken)continue;
    const projector=d.id==='wiehre';
    const near=humans.some(h=>h.z<16&&h.hitstun<=0&&Math.hypot((h.x-m.x)/(projector?139:82),(h.y-m.y)/(projector?65:51))<=1);
    const seconds=projector?1.35:d.id==='haslach'?.63:d.id==='park'?.25:0;
    m.hold=near?(seconds?Math.min(1,m.hold+dt/seconds):1):Math.max(0,m.hold-dt*1.5);
    if(m.hold<1)continue;
    m.taken=true;
    if(d.id==='park'&&m.i!==d.correct){
      m.wrong=true;say(g,m.type==='grill'?'ICH BIN NUR ZUM GRILLEN HIER!':'ICH WAR DAS NICHT. FRAG MAL DRÜBEN!');continue;
    }
    d.found++;
    if(d.id==='park'||d.found===d.marks.length){won(g);break;}
    if(d.id==='haslach')say(g,'„VERSUCHT ES IM ANDEREN HOF!“');
    if(d.id==='kajo')say(g,d.found===1?'NASSER FUSS · WER HEIRATET JETZT?':'ZWEITES MOSAIK · EINS FEHLT');
    if(d.id==='bermuda')say(g,['DRIFTER’S','EXIT','AGAR'][m.i]+' · STEMPEL '+d.found+' / 3');
  }
}
export function districtCamera(g,dt){
  const p=g.player.hp>0?g.player:g.partner;
  const look=g.district.runner&&!g.district.done?405:482;
  const goal=clamp(p.x-look,0,g.level.width-1280);
  g.camera+=(goal-g.camera)*(1-Math.exp(-6.6*dt));
  g.camera=clamp(g.camera,Math.max(0,p.x-1170),Math.min(g.level.width-1280,Math.max(0,p.x-96)));
}
export function districtWaveGate(g){
  if(!g.district||g.arena.index===3||g.wave===1)return true;
  return g.district.progress>=g.arena.left+([590,520,540][g.arena.index]);
}

function witness(r,x,y,type,scarf,travel=0){
  const c=r.c;c.save();c.translate(x,y);
  r.ellipse(0,0,39,6,'#080b14a8');
  const e={x:x+r.camera,y,z:0,type,spriteHeight:177,facing:1,hp:1,
    state:travel?'walk':'idle',walking:!!travel,walkDistance:travel,walkSpeed:180};
  if(travel)c.transform(1,0,-.07,1,0,0);
  r.drawEnemySprite(e);
  if(scarf){
    c.translate(3,travel?Math.sin(travel*.053)*2:0);
    r.path([[-16,-146],[9,-140],[20,-147],[17,-134],[-7,-132],[-32,-113],[-37,-121],[-15,-136]],'#f42938','#4a0d23',1.4);
    r.line([[-12,-142],[4,-138],[16,-141]],'#ff9379',2);
  }
  c.restore();
}
function badge(r,x,y,label,progress=0){
  const c=r.c;c.save();c.translate(x,y);
  const w=Math.max(64,label.length*8.4+20);
  c.fillStyle='#090d17e8';c.fillRect(-w/2,-13,w,26);
  r.label(label,0,-1,13,'#fff3e4');c.fillStyle='#ee3846';
  if(progress)c.fillRect(-w/2,10,w*progress,3);
  r.path([[-6,13],[6,13],[0,21]],'#ef3c44',null);c.restore();
}
function mosaic(r,x,y,index){
  const c=r.c;c.save();c.translate(x,y);c.scale(1,.42);
  r.ellipse(0,0,45,45,'#232229','#efc48d',3);
  for(let i=0;i<24;i++){
    c.rotate(Math.PI/12);c.fillStyle=i%3?'#ddd6ba':'#8c6150';c.fillRect(-3,-39,6,7);
  }
  c.fillStyle='#e3d7ad';c.beginPath();c.arc(0,0,27,0,Math.PI*2);c.fill();
  c.fillStyle='#b12e39';c.fillRect(-5,-26,10,52);c.fillRect(-26,-5,52,10);
  c.restore();
}
export function drawDistrictMission(r){
  const d=r.game.district,c=r.c;
  if(d?.id==='haslach'&&d.phase==='surge'&&d.surgeTime<3.8){
    const travel=d.surgeTime*205,x=3930+travel-r.camera;
    witness(r,x,458,'shift',false,travel);
    badge(r,x,248,'BEFREIT!');
  }
  if(!d||d.phase==='boss'||d.phase==='surge'||d.phase==='clear')return;
  if(d.runner){
    const e=d.runner,x=e.x-r.camera;
    if(x>-140&&x<1420){
      witness(r,x,e.y,'runner',true,e.walkDistance||.1);
      if(!d.done&&!d.expired)badge(r,x,e.y-212,'KURIER');
    }
  }
  for(const m of d.marks){
    const x=m.x-r.camera,y=m.y;
    if(x<-160||x>1440)continue;
    if(d.id==='park'){
      witness(r,x,y,m.type,m.i===d.correct);
      if(!d.done&&!d.expired&&!m.taken)badge(r,x,y-215,'?',m.hold);
    }
    if(d.id==='kajo')mosaic(r,x,y,m.i);
    if(m.taken||d.done||d.expired)continue;
    c.save();c.translate(x,y);
    const wide=d.id==='wiehre',rx=wide?139:78,ry=wide?65:29;
    if(wide){
      const beam=c.createLinearGradient(0,-290,0,0);
      beam.addColorStop(0,'#fff4ae04');beam.addColorStop(1,'#ffdda654');
      c.fillStyle=beam;c.beginPath();c.moveTo(-148,-275);c.lineTo(-rx,0);c.lineTo(rx,0);c.closePath();c.fill();
    }
    const a=r.motionReduced()?1:.76+Math.sin(d.clock*4+m.i)*.20;
    c.globalAlpha=a;
    r.ellipse(0,0,rx,ry,'#fff4ce1a','#ffda93',2);
    c.globalAlpha=1;
    if(m.hold>0){c.beginPath();c.ellipse(0,0,rx,ry,0,-Math.PI/2,m.hold*Math.PI*2-Math.PI/2);c.strokeStyle='#f63944';c.lineWidth=5;c.stroke();}
    if(d.id==='haslach')badge(r,0,-78,'KLINGELN',m.hold);
    if(d.id==='bermuda')badge(r,0,-62,'STEMPEL');
    if(wide)badge(r,0,-84,'ÜBERGABE',m.hold);
    c.restore();
  }
}
export function drawDistrictHud(r){
  const d=r.game.district;if(!d||d.phase==='boss'||d.phase==='surge'||d.phase==='clear')return;
  if(r.game.waitingWave&&!districtWaveGate(r.game)&&r.game.announcementTime<=0){
    badge(r,1145,353,'WEITER →');
  }
  if(d.id==='stuehlinger'&&!d.runner)return;
  if(d.done||d.expired)return;
  const seconds=d.countdown===null?'':'   ·   '+Math.ceil(d.countdown)+' S';
  const tally=d.marks.length>1&&d.id!=='park'?'   '+d.found+' / '+d.marks.length:'';
  const c=r.c;c.save();c.shadowBlur=5;c.shadowColor='#000';
  r.label(d.route.call+tally+seconds,640,661,15,'#fff3db');c.restore();
}
