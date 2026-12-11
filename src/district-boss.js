// Every second phase announces the exact playfield geometry it will sample.
// The boss remains vulnerable, even during the transition into the club.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const patterns={
  kajo:       ['PREISBLASE','RAUS AUS DEN KREISEN',1.34,1],
  stuehlinger:['GLEISWECHSEL','AUF DIE FREIE SPUR',1.26,2],
  park:       ['GLOCKENSCHLAG','IN DIE MITTE ODER NACH AUSSEN',1.40,1],
  haslach:    ['TORSCHLUSS','DURCH DIE LÜCKE',1.58,1],
  wiehre:     ['LETZTE VORSTELLUNG','RAUS AUS DEM LICHT',1.45,1],
  bermuda:    ['BASSDROP','AUF DIE DUNKLEN FELDER',1.43,2]
};
export function startDistrictSurge(g,b){
  const d=g.district;
  if(!d||d.surge||!b.isBoss||b.hp<=0||b.hp>b.maxHp*.5)return;
  d.surge=true;d.phase='surge';d.surgeTime=0;
  // The limousine belongs to the exterior, never to the dance floor.
  if(g.level.id==='bermuda'){
    g.obstacles=[];g.props=g.props.filter(p=>p.state==='held'||p.state==='thrown');
    g.cameos=[];g.announcement='DIE MÄHNE  ·  VIP-FLOOR';g.announcementTime=1.15;
  }
  b.hitstun=0;b.vx=0;b.vy=0;b.districtPending=true;
  g.emit('district-surge',{level:g.level.id,uid:b.uid});
}
export function makeZones(id,left,right,b,target,step){
  const x=clamp(target.x,left+40,right-40),y=clamp(target.y,440,650);
  const rect=(x,y,w,h)=>({x,y,w,h});
  const oval=(x,y,w,h,hole=0)=>({x,y,w,h,hole,oval:true});
  if(id==='kajo'){
    const offset=x<(left+right)/2?305:-305;
    return [oval(x,y,134,66),oval(x+offset,clamp(1090-y,474,612),92,46)];
  }
  if(id==='stuehlinger'){
    const lane=step? (y<545?1:0):(y>=545?1:0);
    return [rect(left,440+lane*105,right-left,105)];
  }
  if(id==='park')return [oval(b.x,b.y,257,119,.44)];
  if(id==='haslach'){
    const gap=clamp(x+(x<(left+right)/2?110:-110),left+132,right-132);
    return [rect(left,440,gap-left-121,210),rect(gap+121,440,right-gap-121,210)];
  }
  if(id==='wiehre')return [oval(x,y,159,74)];
  const zones=[];
  for(let col=0;col<5;col++){
    const w=(right-left)/5;
    zones.push(rect(left+col*w,440+((col+step)%2)*105,w,105));
  }
  return zones;
}
export function insideZone(z,h){
  if(!z.oval)return h.x>=z.x&&h.x<z.x+z.w&&h.y>=z.y&&h.y<=z.y+z.h;
  const q=((h.x-z.x)/z.w)**2+((h.y-z.y)/z.h)**2;
  return q<=1&&q>=z.hole*z.hole;
}
function warn(g,b,step=0){
  const alive=g.heroes.filter(h=>h.hp>0);
  if(!alive.length)return false;
  const id=g.level.id,[title,hint,seconds,count]=patterns[id];
  const target=alive.reduce((best,h)=>Math.abs(h.x-b.x)<Math.abs(best.x-b.x)?h:best);
  const zones=makeZones(id,g.arena.left,g.arena.right,b,target,step);
  b.districtMove={title,hint,zones,step,count};
  b.attackDuration=b.attackTime=step?1.06:seconds;
  b.facing=Math.sign(target.x-b.x)||b.facing;b.attackKind='slam';b.state='telegraph';
  b.attackTargetUid=target.uid;b.attackTarget={x:target.x,y:target.y};b.didStrike=false;
  g.emit('telegraph',{boss:true,kind:'slam',x:b.x,y:b.y,district:id});
  return true;
}
export function districtBossTick(g,b){
  if(!g.district?.surge||b.entering||b.hp<=0)return false;
  if(b.districtPending){
    if(!warn(g,b))return false;
    b.districtPending=false;return true;
  }
  const move=b.districtMove;
  if(!move){
    if(b.hitstun>0 || b.cooldown>0 || b.state==='telegraph'||b.state==='attack'||b.attackCount<(b.districtNext??Infinity))return false;
    return warn(g,b);
  }
  if(b.state==='telegraph'){
    if(b.attackTime<=0){
      b.attackDuration=b.attackTime=.38;b.state='attack';b.attackHits=new Set();
      g.emit('enemy-swing',{boss:true,kind:'slam'});
    }
    return true;
  }
  if(b.state!=='attack'){delete b.districtMove;return false;}
  if(!b.didStrike&&b.attackTime<=.30){
    b.didStrike=true;
    for(const h of g.heroes){
      if(h.hp<=0||h.z>35||!move.zones.some(z=>insideZone(z,h)))continue;
      if(g.hurt(h,Math.round(b.power*(move.count===2?.55:.76)),b,135))b.attackHits.add(h.uid);
    }
    g.shake=Math.max(.10,g.shake||0);
  }
  if(b.attackTime<=0){
    if(move.step+1<move.count&&warn(g,b,move.step+1))return true;
    delete b.districtMove;b.districtNext=b.attackCount+2;b.cooldown=1.32;b.state='idle';
  }
  return true;
}
export function drawDistrictBoss(r){
  const b=r.game.enemies?.find(e=>e.isBoss&&e.hp>0&&e.districtMove);
  if(!b)return;
  const c=r.c,m=b.districtMove,warning=b.state==='telegraph';
  const p=clamp(1-b.attackTime/b.attackDuration,0,1),hit=warning?0:Math.sin(p*Math.PI);
  const quiet=r.motionReduced(),id=r.game.level.id;
  c.save();c.translate(-r.camera,0);
  for(const z of m.zones){
    c.save();c.beginPath();
    if(z.oval){
      c.ellipse(z.x,z.y,z.w,z.h,0,0,Math.PI*2);
      if(z.hole){c.moveTo(z.x+z.w*z.hole,z.y);c.ellipse(z.x,z.y,z.w*z.hole,z.h*z.hole,0,0,Math.PI*2,true);}
    }else c.rect(z.x,z.y,z.w,z.h);
    c.fillStyle=warning?'rgba(234,29,47,'+(.21+.18*p)+')':'rgba(255,168,80,'+(.19+.35*hit)+')';
    c.strokeStyle=warning?'#ff7764':'#ffedaa';c.lineWidth=2;c.fill('evenodd');c.stroke();c.clip('evenodd');
    const x=z.oval?z.x-z.w:z.x,y=z.oval?z.y-z.h:z.y,w=z.w*(z.oval?2:1),h=z.h*(z.oval?2:1);
    c.fillStyle='#ffb39142';
    for(let i=x-h;i<x+w;i+=28){
      c.beginPath();c.moveTo(i,y+h);c.lineTo(i+h,y);c.lineTo(i+h+3,y);c.lineTo(i+3,y+h);c.fill();
    }
    c.fillStyle='#fff2bc';c.fillRect(x,y+h-4,w*(warning?p:1),3);c.restore();
    if(id==='wiehre'){
      c.beginPath();c.moveTo(4130,195);c.lineTo(z.x-z.w,z.y);c.lineTo(z.x+z.w,z.y);c.closePath();
      c.fillStyle='#ffeac02b';c.fill();
    }
    if(!quiet&&hit>0){
      c.fillStyle='#ffe0a6';c.globalAlpha=hit*.84;
      for(let j=0;j<13;j++)c.fillRect(x+w*((j*.618)%1),y+h*.55-hit*(25+j%4*13),2,4+j%6);
      c.globalAlpha=1;
    }
  }
  c.restore();
  if(!warning)return;
  c.save();c.translate(640,r.game.cooperative?189:158);
  c.fillStyle='#090c15ed';c.fillRect(-140,-26,280,57);c.fillStyle='#ec3440';c.fillRect(-140,28,280*p,3);
  r.label(m.title+(m.count>1?'   '+(m.step+1)+' / '+m.count:''),0,-10,18,'#fff3dd');
  r.label(m.hint,0,13,13,'#ffab99');c.restore();
}
