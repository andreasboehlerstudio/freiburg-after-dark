// The Brückenwächter keeps the regular close-range AI. Between those attacks
// he cuts off one strip of the promenade. The water line is locked as soon as
// the warning begins, so stepping out, jumping and dodging all remain valid.
const CONTACT = .08;
const clamp = (n,lo,hi) => Math.min(hi, Math.max(lo,n));

function warn(game,boss,second,opening=false) {
  const alive=game.heroes.filter(h=>h.hp>0);
  if(!alive.length)return false;
  // In co-op the return wave gives a second player a turn in the spotlight.
  const previous=boss.riverMove?.target;
  const candidates=second && alive.length>1 ? alive.filter(h=>h.uid!==previous) : alive;
  const target=candidates.sort((a,b)=>Math.abs(a.x-boss.x)-Math.abs(b.x-boss.x))[0];
  const duration=opening ? 1.32 : second ? .87 : 1.09;
  const y=clamp(target.y,440,650);
  boss.riverMove={y,depth:second ? 33 : 38,target:target.uid,second,opening,
    left:game.arena.left,right:game.arena.right,fromRight:second ? boss.facing>0 : target.x<boss.x};
  boss.state='telegraph';
  boss.facing=Math.sign(target.x-boss.x)||boss.facing;
  boss.attackTargetUid=target.uid;
  boss.attackTarget={x:target.x,y};
  boss.attackTime=boss.attackDuration=duration;
  boss.attackKind='kick';
  boss.didStrike=false;
  game.emit('telegraph',{boss:true,kind:'kick',x:boss.x,y:boss.y,river:true});
  return true;
}

export function updateDreisamBoss(game,boss,dt) {
  if(game.level?.id!=='dreisam'||!boss.isBoss||boss.entering||boss.hp<=0)return false;
  const move=boss.riverMove;
  if(!boss.riverSurge && boss.hp<=boss.maxHp*.5 && game.heroes.some(h=>h.hp>0)){
    // Break the previous pattern once. No free hit, no health reset or
    // invulnerability: the full windup is a window to finish the encounter.
    boss.riverSurge=true;
    boss.hitstun=0;
    boss.vx=boss.vy=0;
    game.emit('dreisam-surge',{uid:boss.uid});
    return warn(game,boss,false,true);
  }
  if(!move){
    // Trigger once after each standard move. The existing movement/cooldown
    // remains in charge while closing distance or recovering from a hit.
    if(boss.hitstun>0 || boss.cooldown>0 || boss.state==='attack' || boss.state==='telegraph' ||
       boss.attackCount<1 || boss.riverAfter===boss.attackCount)return false;
    boss.riverAfter=boss.attackCount;
    return warn(game,boss,false);
  }
  // Game.update owns attackTime. Never advance it a second time here.
  if(boss.state==='telegraph'){
    if(boss.attackTime<=0){
      boss.state='attack';boss.attackTime=boss.attackDuration=.42;
      boss.attackHits=new Set();
      game.emit('enemy-swing',{boss:true,kind:'kick',river:true});
    }
    return true;
  }
  if(boss.state!=='attack'){delete boss.riverMove;return false;}
  if(!boss.didStrike && boss.attackDuration-boss.attackTime>=CONTACT){
    boss.didStrike=true;
    for(const hero of game.heroes){
      if(hero.hp<=0 || hero.x<move.left || hero.x>move.right || Math.abs(hero.y-move.y)>move.depth)continue;
      if(game.hurt(hero,Math.round(boss.power*(move.second ? .55 : .75)),boss,160))boss.attackHits.add(hero.uid);
    }
  }
  if(boss.attackTime<=0){
    if(boss.riverSurge && !move.second && warn(game,boss,true))return true;
    delete boss.riverMove;
    boss.riverAfter=boss.attackCount;
    boss.state='idle';boss.cooldown=boss.riverSurge ? 1.48 : 1.12;
  }
  return true;
}

function rise(c,x,y,p){
  // A low wash of reflected blue light moves out from the guard's feet.
  // The edges stay well below the health bars. No full-screen flash.
  c.save();c.translate(x,y);
  c.globalAlpha*=Math.sin(Math.PI*p)**2;
  const glow=c.createLinearGradient(0,-420,0,40);
  glow.addColorStop(0,'#196bcb00');glow.addColorStop(.78,'#11ceff4d');glow.addColorStop(1,'#b6ffff09');
  c.fillStyle=glow;
  c.beginPath();c.moveTo(-55,0);c.lineTo(-250,-420);c.lineTo(195,-420);c.lineTo(55,0);c.fill();
  for(let i=0;i<3;i++){
    const size=52+Math.max(0,p-i*.125)*330;
    c.beginPath();c.ellipse(0,-5,size,size*.19,0,0,Math.PI*2);
    c.strokeStyle=i===0?'#e9ffffad':'#80ebff91';c.lineWidth=3-i*.6;c.stroke();
  }
  for(let i=0;i<34;i++){
    const u=(i*.618+p*1.3)%1, ox=(i%2?-1:1)*(40+u*184);
    const oy=-(42+(i*31)%152)*Math.sin(u*Math.PI);
    c.fillStyle=i%2?'#1dc7ea':'#dcffff';
    c.beginPath();c.ellipse(ox,oy,1+i%2,2+i%4,(u-.5)*2,0,Math.PI*2);c.fill();
  }
  c.restore();
}

function water(c,m,progress,quiet){
  const w=m.right-m.left,d=m.depth;
  c.save();
  c.globalAlpha*=1-progress*progress;
  const grad=c.createLinearGradient(0,-d,0,d);
  grad.addColorStop(0,'#78eaff66');grad.addColorStop(.65,'#177baa88');grad.addColorStop(1,'#91fffc88');
  c.fillStyle=grad;c.fillRect(0,-d,w,d*2);
  for(let j=0;j<3;j++){
    const y=d*(j-1)*.82;
    c.beginPath();c.moveTo(0,y);
    for(let i=0;i<19;i++){
      const x=w*i/19, length=w/19;
      const lift=(quiet?5:8+25*Math.sin(progress*Math.PI))*(.65+.32*Math.sin(i*7.3+j*1.8));
      c.quadraticCurveTo(x+length*.57,y+5,x+length*.83,y-lift);
      c.quadraticCurveTo(x+length*.75,y-3,x+length,y);
    }
    c.lineWidth=2.5;c.strokeStyle=j===2?'#ecffff':'#80e9ff';c.stroke();
    c.fillStyle='#2cd3ff46';c.fill();
  }
  if(!quiet)for(let i=0;i<46;i++){
    const x=(i*137.8+progress*75)%w, y=Math.sin(i*9.2)*24-(18+i%7*7)*Math.sin(progress*Math.PI);
    c.strokeStyle=i%2?'#f8ffff':'#6ff9ff';c.lineWidth=1+i%3;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+1+i%5,y+progress*12-6);c.stroke();
  }
  c.restore();
}

// Draw in the actor's world space, behind feet, so the strip is also legible
// under a crowd. No flashing or camera change. The timer freezes on pause.
export function drawDreisamBoss(r){
  if(r.game?.level?.id!=='dreisam')return;
  const b=r.game.enemies?.find(e=>e.isBoss&&e.hp>0&&e.riverMove);
  if(!b)return;
  const m=b.riverMove,c=r.c,d=m.depth,w=m.right-m.left,quiet=r.motionReduced();
  const elapsed=b.attackDuration-b.attackTime;
  if(m.opening && !quiet && b.state==='telegraph' && elapsed<.9)rise(c,b.x-r.camera,b.y,elapsed/.9);
  c.save();c.translate((m.fromRight?m.right:m.left)-r.camera,m.y);
  if(m.fromRight)c.scale(-1,1);
  if(b.state==='attack' && b.didStrike){
    water(c,m,clamp((elapsed-CONTACT)/(b.attackDuration-CONTACT),0,1),quiet);
    c.restore();return;
  }
  const p=b.state==='attack'?1:clamp(elapsed/b.attackDuration,0,1);
  const grad=c.createLinearGradient(0,-d,0,d);
  grad.addColorStop(0,'#e13329a8');grad.addColorStop(.55,'#c9242533');grad.addColorStop(1,'#fc452ba8');
  c.fillStyle=grad;c.fillRect(0,-d,w,d*2);
  for(const side of [-1,1]){
    c.fillStyle='#ff7563';c.fillRect(0,side*d-1,w,2);
    c.fillStyle='#ffe0ac';c.fillRect(0,side*d-1,w*p,2);
    if(!quiet){
      c.globalAlpha=.62;c.fillStyle='#ffd0a4';
      for(let x=0;x<w-55;x+=55)c.fillRect(x,side*d*(1-p),26,1.5);
      c.globalAlpha=1;
    }
  }
  c.strokeStyle='#ffd6b7';c.lineWidth=2.4;
  for(let x=20+(quiet?0:p*45);x<w-25;x+=110){
    c.beginPath();c.moveTo(x,-10);c.lineTo(x+14,0);c.lineTo(x,10);c.stroke();
  }
  c.restore();
  c.save();
  const x=clamp(b.x-r.camera,155,1125),y=Math.max(177,b.y-281);
  c.translate(x,y);
  c.fillStyle='#061325e8';c.fillRect(-90,-17,180,34);
  c.fillStyle='#ff4a43';c.fillRect(-90,15,180*p,3);
  const title=m.opening?'HOCHWASSER  /  1 VON 2':m.second?'RÜCKSTROM  /  2 VON 2':b.riverSurge?'FLUTWELLE  /  1 VON 2':'FLUTWELLE';
  r.label(title,0,-1,16,'#fff6e9','center');
  if(m.opening){
    const alpha=quiet?1:Math.min(1,elapsed*8,b.attackTime*4);
    c.globalAlpha=alpha;
    c.fillStyle='#091520dc';c.fillRect(-112,-48,224,26);
    r.label('SPUR WECHSELN ODER SPRINGEN',0,-34,13,'#9decff','center');
  }
  c.restore();
}
