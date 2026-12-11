// The three sections use the artwork's world coordinates. The bridge spans
// roughly 1700..2650, with its blue trusses centered at 2175.
const START=900, EXIT=3450, BRIDGE=1700, EAST=2650, DROP=3220;
const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
export const riverBounds=[0,START,EXIT,4600];
export const riverWaveStarts=[START,1610,2350];
export function createRiver(){
  return {phase:'approach',progress:0,elapsed:0,courier:null,outcome:null,notice:0};
}
function courier(){
  return {type:'runner',uid:'river-courier',x:1350,y:485,z:0,state:'idle',spriteHeight:188,
    speed:185,walkSpeed:0,walkDistance:0,walking:false,hp:1,facing:1};
}
export function enterRiverSection(g){
  const d=g.dreisam, i=g.arena.index;
  d.phase=['approach','chase','boss'][i]; d.courier=i===2?null:courier(); d.notice=0;
  if(i===1){
    d.progress=START;d.elapsed=0;d.outcome=null;d.missed=false;
    d.courier.state='walk';d.courier.walking=true;
    g.announcement='KURIER EINHOLEN  ·  VOR DER BRÜCKE +1.000';g.announcementTime=3.2;
    g.waveDelay=.25;
  }else if(i===2){g.announcement='DER AUSGANG IST BLOCKIERT';}
}
export function riverSprint(g,h){
  return g.dreisam && g.arena.index===1 && h.x<EXIT && h.x>=START && h.y>=578 ? 1.32 : 1;
}
function takeClue(g,early){
  const d=g.dreisam;
  d.outcome=early?'intercepted':'found';d.notice=2.35;
  if(early)g.score+=1000;
  g.announcement=early?'KURIER EINGEHOLT  ·  +1.000':'TASCHE GEFUNDEN  ·  SPUR NACH HASLACH';
  g.announcementTime=2.35;
  g.emit('river-clue',{early,seconds:d.elapsed});
}
export function updateRiver(g,dt){
  const d=g.dreisam;
  d.notice=Math.max(0,d.notice-dt);
  if(g.arena.index===2){
    const boss=g.enemies.find(e=>e.isBoss);
    if(boss && boss.hp<=boss.maxHp*.5)d.phase='surge';
    return;
  }
  if(g.arena.index!==1)return;
  const live=g.heroes.filter(h=>h.hp>0&&h.isHuman);
  if(!live.length)return;
  const lead=Math.max(...live.map(h=>h.x));
  d.progress=Math.max(d.progress,lead);
  d.phase=lead>=BRIDGE && lead<EAST?'underpass':'chase';
  d.elapsed+=dt;
  const e=d.courier;
  if(e){
    // A head start and a fair opportunity for the slowest hero in the lower
    // lane. Once passed, the courier continues off-screen without a despawn.
    const dx=dt*(d.outcome ? 370 : e.x<BRIDGE ? 112 : 192);
    e.x+=dx;e.walkDistance+=dx;e.walkSpeed=dx/Math.max(dt,.0001);
    e.y=480+Math.sin(e.x*.005)*13;
    if(!d.outcome && lead+75>=e.x && e.x<BRIDGE)takeClue(g,true);
    if(!d.outcome && e.x>=BRIDGE && !d.missed){
      d.missed=true;
      g.announcement='FOLGT IHM AM UFER';g.announcementTime=1.7;
    }
    if(e.x>g.level.width+130)d.courier=null;
  }
  if(!d.outcome && lead>=DROP-75)takeClue(g,false);
}
// Distance triggers replace the usual wait-for-clear gates in the pursuit.
// A full spawn queue still observes the normal team enemy cap and entry delay.
export function updateRiverPursuit(g,dt){
  const d=g.dreisam;
  if(!g.canAdvanceWave)return;
  if(g.waitingWave){
    g.waveDelay-=dt;
    if(g.waveDelay<=0)g.spawnWave();
  }else{
    g.updateSpawnQueue(dt);
    if(!g.spawnQueue.length && g.wave<riverWaveStarts.length && d.progress>=riverWaveStarts[g.wave]){
      g.wave++;g.spawnWave();
    }
  }
}
export function riverCamera(g,dt){
  const live=g.heroes.filter(h=>h.hp>0);
  const focus=g.player.hp>0?g.player:live[0];
  if(!focus)return;
  const aim=limit(focus.x-456,0,g.level.width-1280);
  g.camera+=(aim-g.camera)*(1-Math.exp(-6*dt));
  g.camera=limit(g.camera,Math.max(0,focus.x-1170),Math.min(g.level.width-1280,Math.max(0,focus.x-96)));
}

function satchel(c){
  c.save(); c.rotate(-.09);
  c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#0b1122';
  const leather=c.createLinearGradient(0,-16,0,20);
  leather.addColorStop(0,'#394452');leather.addColorStop(.55,'#202334');leather.addColorStop(1,'#101524');
  c.fillStyle=leather;c.beginPath();c.roundRect(-27,-15,54,33,6);c.fill();c.stroke();
  c.strokeStyle='#7e5547';c.lineWidth=1;c.strokeRect(-22,2,44,12);
  c.fillStyle='#932632';c.beginPath();c.moveTo(-27,-14);c.lineTo(24,-15);c.lineTo(22,-3);
  c.lineTo(4,3);c.lineTo(-23,1);c.closePath();c.fill();c.strokeStyle='#240e1b';c.lineWidth=2;c.stroke();
  c.fillStyle='#f39b72';c.fillRect(-21,-13,35,1);c.fillStyle='#ffddac';c.fillRect(-3,-2,6,6);
  c.fillStyle='#262533';c.fillRect(-2,3,4,7);
  c.restore();
}
function marker(r,x,y,label){
  const c=r.c;c.save();c.translate(x,y);
  c.fillStyle='#0b101aea';c.fillRect(-42,-15,84,25);
  r.label(label,0,-2,14,'#fff6ec','center');
  r.path([[-9,10],[9,10],[0,19]],'#ff4545',null);c.restore();
}
export function drawRiverPath(r){
  const g=r.game,d=g.dreisam,c=r.c;
  if(!d||g.arena.index!==1)return;
  c.save();c.translate(-r.camera,0);
  // Painted perspective markings keep the fast lane readable without adding a button.
  for(let x=1010;x<3350;x+=405){
    if(x<r.camera-85||x>r.camera+1290)continue;
    c.save();c.translate(x,614);
    c.globalAlpha=.7;
    for(let i=0;i<3;i++){
      c.fillStyle=i===2?'#fcf4ce':'#77cedb';
      c.beginPath();c.moveTo(0,-11);c.lineTo(12,-11);c.lineTo(31,0);c.lineTo(12,11);c.lineTo(0,11);c.lineTo(18,0);c.fill();c.translate(20,0);
    }
    c.restore();
  }
  if(!d.outcome && (!d.courier || d.courier.x>=DROP)){
    c.save();c.translate(DROP,520);satchel(c);c.restore();marker(r,DROP,463,'TASCHE');
  }
  c.restore();
}
export function drawRiverCourier(r){
  const d=r.game.dreisam,e=d?.courier;
  if(!e || e.x<r.camera-130 || e.x>r.camera+1410)return;
  const x=e.x-r.camera,c=r.c;
  c.save();c.translate(x,e.y);
  r.ellipse(0,0,51,9,'#05070a8c');
  c.save();c.transform(1,0,-.09,1,0,0);r.drawEnemySprite(e);c.restore();
  if(!d.outcome && e.x<DROP){
    const bob=r.motionReduced()?0:Math.sin(e.walkDistance*.055)*3;
    c.translate(-20,-76+bob);
    c.strokeStyle='#111823';c.lineWidth=6;c.beginPath();c.moveTo(-8,-2);c.lineTo(41,-72);c.stroke();
    satchel(c);
    marker(r,28,-141,'KURIER');
  }
  c.restore();
}
export function drawRiverHud(r){
  const g=r.game,d=g.dreisam,c=r.c;
  if(!d||g.arena.index!==1||g.arena.cleared)return;
  const pursuit=!d.outcome && !d.missed;
  const caption=d.notice>0?'SPUR NACH HASLACH':d.outcome?(d.progress<2350?'WEITER ZUR BRÜCKE  →':'WEG FREIKÄMPFEN'):pursuit?'UNTEN SCHNELLER  ››  KURIER EINHOLEN':'TASCHE AM UFER SICHERN  →';
  c.save();c.translate(640,659);c.shadowColor='#000';c.shadowBlur=5;
  r.label(caption,0,-1,16,'#fff5e9','center');c.shadowBlur=0;
  const fraction=x=>limit((x-START)/(EXIT-START),0,1);
  c.fillStyle='#ffffff50';c.fillRect(-148,14,296,2);
  c.fillStyle='#f24046';c.fillRect(-148,13,296*fraction(d.progress),4);
  const target=pursuit?d.courier.x:d.outcome?EXIT:DROP;
  c.fillStyle='#fff0cd';c.fillRect(-150+296*fraction(target),10,4,10);
  c.restore();
}
