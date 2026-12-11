import { drawCombatFrame } from './combat-animation.js';

// Seconds in an 800 ms clip. Entries are [time, atlas cell, shift, lean, height, lift, mirror].
// The game moves Nico's root. All offsets below are local to his planted feet.
const tracks = {
  nico: [
    [0,0,0,0,1], [.045,1,-7,.015,.975], [.105,1,-14,.02,.91],
    [.155,5,-8,.11,.88], [.2,5,10,.25,.88], [.25,2,13,.19,.90],
    [.295,3,14,.14,.93], [.36,4,8,.12,.95], [.44,5,6,.11,.94],
    [.50,14,4,.12,.96], [.565,8,4,.085,.94], [.63,6,2,.05,.98],
    [.72,7,0,0,1], [.8,0,0,0,1]
  ],
  stefan: [
    [0,8,0,0,1], [.055,9,0,.02,.94], [.12,10,2,-.04,.98,5],
    [.17,11,3,-.05,1,10], [.2,12,1,0,1,13], [.285,11,0,0,1,18],
    [.34,13,0,0,.99,17], [.39,10,0,0,.99,15,-1], [.44,11,0,0,1,12,-1],
    [.49,12,0,0,1,9,-1], [.55,13,0,0,.98,4,-1], [.61,14,0,0,.93],
    [.68,8,0,0,.97], [.76,7,0,0,1], [.8,0,0,0,1]
  ],
  torsten: [
    [0,8,0,0,1], [.05,9,-3,0,.98], [.105,10,-4,-.045,1,8],
    [.153,13,-1,0,1,6], [.2,1,3,.12,.83], [.26,5,4,.15,.84],
    [.35,5,3,.12,.87], [.46,6,2,.08,.92], [.58,7,0,.03,.96],
    [.7,0,0,0,1], [.8,0,0,0,1]
  ],
  andreas: [
    [0,0,0,0,1], [.055,6,-3,.035,.93], [.12,5,-9,.09,.84],
    [.16,1,-7,.04,.89], [.2,2,-3,-.08,1,13], [.255,3,4,-.045,1,30],
    [.34,4,5,-.025,1,36], [.41,5,3,-.045,1,29], [.5,6,1,-.02,1,12],
    [.565,8,0,.035,.94], [.615,6,0,.05,.90], [.71,7,0,0,.99], [.8,0,0,0,1]
  ]
};
const clamp = x => Math.max(0, Math.min(1,x));
const ease = x => (x=clamp(x), x*x*(3-2*x));
const tau = Math.PI*2;
const mix = (a,b,t) => a+(b-a)*t;

export function specialPose(e) {
  if (e.state!=='attack' || e.attackKind!=='special' || !(e.hp>0) || !(e.attackTime>0)) return null;
  const keys=tracks[e.heroId || e.id], duration=e.attackDuration, contact=e.attackContactTime??.2;
  if (!keys || !Number.isFinite(duration) || !(contact>0 && contact<duration)) return null;
  const elapsed=Math.max(0,duration-e.attackTime);
  // Do not show the release on a frame where the engine is still winding up.
  const released=e.didStrike??(elapsed>=contact);
  const t=released ? .2+.6*clamp((elapsed-contact)/(duration-contact)) : Math.min(.19999,.2*elapsed/contact);
  let i=0;
  while(i<keys.length-2 && t>=keys[i+1][0]) i++;
  const a=keys[i], b=keys[i+1], u=ease((t-a[0])/(b[0]-a[0]));
  return {t, released, action:a[1]<8?'punch':'kick', index:a[1]%8,
    x:mix(a[2],b[2],u), lean:mix(a[3],b[3],u), height:mix(a[4],b[4],u),
    lift:mix(a[5]||0,b[5]||0,u), mirror:a[6]||1};
}

// Two tapered brush edges. Used for the flash and for the wake, never a full-screen flash.
function streak(c,x,y,dx,dy,w,color) {
  c.fillStyle=color;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.24,y+dy*.24-w);
  c.lineTo(x+dx,y+dy);c.lineTo(x+dx*.20,y+dy*.20+w);c.fill();
}
function halo(c,x,y,w,h,color) {
  c.save(); c.translate(x,y); c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function blade(c,rx,ry,start,size,width,color) {
  // Filled tapered ribbon, leaving the centre transparent.
  c.beginPath();
  c.ellipse(0,0,rx,ry,0,start,start+size);
  c.ellipse(0,0,rx-width,ry-width*.54,0,start+size,start,true);
  c.closePath();c.fillStyle=color;c.fill();
}

// Angular bull in profile. The horn tips lead the charge, the near horn sweeps
// forward over the brow. Geometry is cached once, with no bitmap or network cost.
let bull;
function hornRush(c,t,quiet) {
  const rise=ease((t-.075)/.13), fade=1-ease((t-.37)/.24);
  if (!rise || !fade) return;
  bull ||= [
    ['#ff4a36','M-45 -43 Q12 -78 53 -39 L90 -47 69 -25 91 6 106 13 99 32 79 43 42 35 17 50 -45 46 -5 31 -76 23 -21 8 -88 -10 -17 -16 -62 -37Z'],
    ['#550d22','M-28 -38 L19 -51 52 -34 79 -42 59 -22 82 9 99 15 94 29 76 37 41 28 11 43 -30 42 5 26 -55 21 -7 7 -53 -7 -4 -13 -43 -31 3 -26Z'],
    ['#f4232f','M-27 14 22 1 -17 -5 31 -15 56 -14 82 11 57 6 70 23 40 15 6 33 22 14Z'],
    ['#ffad72','M45 -33 Q95 -54 110 -86 Q105 -48 67 -29Z'],
    ['#fff5dc','M25 -19 Q-4 -30 -8 -70 Q16 -35 80 -83 Q53 -34 25 -19Z'],
    ['#ff8961','M25 -19 Q0 -26 -8 -70 Q-5 -23 80 -83 Q46 -36 25 -19Z'],
    ['#fff5dc','M-8 -70 Q8 -40 80 -83 Q23 -35 -1 -52Z M31 -12 61 -9 54 -3 42 -5Z M76 17 93 19 87 24Z M46 27 78 36 98 27 82 42Z']
  ].map(([color,svg])=>[color,new Path2D(svg)]);
  c.save();c.globalAlpha*=rise*fade*(quiet ? .46 : .88);
  c.translate(57+rise*82+(t-.2)*80,-121+Math.sin(t*9)*3);
  c.scale(.42+rise*.48,.42+rise*.48);
  if (!quiet) halo(c,30,-7,119,98,'#ff2a23');
  for(const [color,path] of bull){c.fillStyle=color;c.fill(path);}
  if(!quiet) streak(c,57,-8,-108,1,1.7,'#fff6df');
  c.restore();
}
export function drawHornOverlay(r,e) {
  const p=specialPose(e);
  if(!p || p.t<=.075 || p.t>=.61)return;
  const c=r.c;
  c.save();
  c.translate(e.x-r.camera,e.y-(e.z||0));
  c.scale(e.attackFacing||e.facing||1,1);
  hornRush(c,p.t,r.motionReduced());
  c.restore();
}
// Each side opens from the shoulder. Stagger the trailing vanes, then let
// the tips peel away as the fighter lands. All timing follows the move clock.
let vanes;
function windWings(c,p,quiet){
  const t=p.t, open=ease((t-.115)/.145), drift=ease((t-.33)/.29);
  const strength=(1-ease((t-.385)/.26))*(quiet ? .53 : 1);
  if(!strength)return;
  c.save();c.translate(0,-121-p.lift);
  c.globalAlpha*=strength;
  halo(c,0,0,94+open*136,120+open*55,'#08b9cc');
  if(!open){c.restore();return;}
  vanes ||= [
    ['#053e59','M0 14 Q46 -70 110 -82 Q187 -101 233 -158 Q205 -87 146 -59 L177 -67 Q137 -24 86 -17 L122 -21 Q72 17 0 29Z'],
    ['#00b6bb','M0 8 Q50 -66 111 -77 Q187 -95 233 -158 Q194 -72 110 -55 Q55 -39 0 8Z'],
    ['#81ffef','M3 5 Q50 -66 111 -77 Q182 -92 233 -158 Q193 -92 131 -78 Q53 -54 3 5Z'],
    ['#f4fff9','M22 -18 Q62 -70 120 -81 Q182 -97 218 -140 Q178 -92 123 -77 Q66 -64 22 -18Z'],
    ['#3cfbe1','M34 -13 Q77 -53 127 -56 L205 -91 Q174 -56 137 -46 Q69 -37 34 -13Z'],
    ['#e2fff9','M89 -44 Q160 -63 205 -91 Q167 -58 89 -44Z']
  ].map(([color,d])=>[color,new Path2D(d)]);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.translate(drift*41,-drift*33);
    c.rotate((1-open)*-.86+drift*.29);
    c.scale(.19+.81*open,.4+.6*open);
    for(const [color,path] of vanes){c.fillStyle=color;c.fill(path);}
    for(let i=0;i<3;i++){
      const unfold=ease((t-.14-.023*i)/.155);
      if(!unfold)continue;
      c.save();c.translate(10,9+i*9);c.rotate(i*.155+.08+(1-unfold)*.5+drift*.17);
      c.scale(unfold*(1-i*.15),1);
      c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(52,-26,116,-33);
      c.quadraticCurveTo(159,-40,185,-65);c.quadraticCurveTo(156,-22,94,-15);
      c.quadraticCurveTo(46,-11,0,8);c.fillStyle=i===1?'#14c7c2':'#59fce0';c.fill();
      streak(c,117,-30,55,-22,1.7,'#f1ffff');c.restore();
    }
    if(!quiet)for(let i=0;i<8;i++){
      const v=(i*.37+t*1.9)%1;
      streak(c,60+v*179,-v*(80+(i%3)*47)+i*6,10+v*23,-8-v*16,1.8,i%2?'#81fff1':'#faffff');
    }
    c.restore();
  }
  c.restore();
}

// Follow the healed player, including during jumps. Never draw over their face.
export function drawWindHeal(r,fx,target){
  const c=r.c, age=clamp(1-fx.life/fx.maxLife), quiet=r.motionReduced();
  const x=target.x-r.camera, y=target.y-(target.z||0);
  c.save();c.translate(x,y);
  c.globalAlpha*=ease(age/.08)*(1-ease((age-.45)/.48))*(quiet ? .45 : 1);
  const radius=42+28*ease(age/.26);
  halo(c,0,-10,radius*1.5,40,'#00ccaf');
  blade(c,radius,13,age*5,5.65,4,'#99fff0');
  if(!quiet)for(let i=0;i<7;i++){
    const u=(age*1.45+i*.39)%1, size=Math.sin(Math.PI*u)*5.6;
    const px=(i%2?1:-1)*(44+Math.sin(i*15+u*4)*19), py=-u*172;
    c.fillStyle=i%2?'#4affce':'#ebfffa';
    c.fillRect(px-size,py-1.4,2*size,2.8);c.fillRect(px-1.4,py-size,2.8,2*size);
  }
  c.restore();
}

function attached(c,id,p,quiet,front) {
  const t=p.t, env=ease(t/.15)*(1-ease((t-.43)/.30));
  if(!env)return;
  c.save();
  c.globalAlpha*=env*(quiet ? .55 : 1);
  if(id==='nico'){
    if(!front && !quiet){
      c.globalAlpha*=.68;
      for(let i=0;i<11;i++){
        const s=(i*.618+t*3)%1;
        streak(c,18-s*70,-35-i*14,-60-s*128,5,1+(i%3)*.85,i%3?'#ff2936':'#ffb079');
      }
    }
  }else if(id==='stefan'){
    c.translate(0,-103-p.lift);c.rotate(-.13);
    for(let i=0;i<(quiet?1:3);i++){
      const spin=t*15+i*2.3;
      c.save();c.translate(0,(i-1)*34);
      c.beginPath();c.rect(-220,front?0:-80,440,80);c.clip();
      const r=94+ease(t/.22)*90-i*9;
      blade(c,r,43,spin,3.8,8,'#ff8925');
      blade(c,r+1,44,spin+1.3,2.5,3,'#fff3b5');
      c.restore();
    }
  }else if(id==='torsten' && !front && !quiet){
    c.globalAlpha*=.68*(1-ease((t-.2)/.1));
    for(let i=0;i<7;i++)streak(c,(i-3)*23,-8,-9,-45-(i%3)*23,3,'#ffd698');
  }else if(id==='andreas'){
    if(!front)windWings(c,p,quiet);
    else if(!quiet){
      // A quick intake at the boots, followed by the upward sweep.
      const up=ease((t-.14)/.35), radius=96-58*ease(t/.15)+102*up;
      c.translate(0,-12-up*180);c.rotate(-.18);
      c.globalAlpha*=1-up;
      blade(c,radius,17+up*29,t*14,3.6,6,'#72ffe4');
      blade(c,radius+4,18+up*29,t*14+.35,2.4,2,'#eeffff');
    }
  }
  c.restore();
}
export function drawSpecial(r,e,id,poseOnly=false){
  const p=specialPose(e);
  if(!p || !r.assets?.['combat-'+id] || !r.combatMetadata?.[id])return false;
  const c=r.c, quiet=r.motionReduced();
  if(!poseOnly)attached(c,id,p,quiet,false);
  c.save();
  c.translate(p.x,-p.lift);c.transform(p.mirror,0,-p.lean,p.height,0,0);
  const ok=drawCombatFrame(r,e,id,p);
  c.restore();
  if(ok && !poseOnly)attached(c,id,p,quiet,true);
  return ok;
}

// The engine spawns exactly one release at strike time. Its origin stays in
// world space even when the hero moves on; actual hits use the normal hit FX.
export function drawSpecialRelease(r,fx){
  const c=r.c, id=fx.heroId, age=1-clamp(fx.life/fx.maxLife);
  const quiet=r.motionReduced(), radius=fx.radius||180, u=1-(1-age)**3;
  c.save();c.translate(fx.x-r.camera,fx.y);
  c.globalAlpha*= (1-age)**1.45*(quiet ? .52 : 1);
  if(id==='nico'){
    c.scale(fx.facing||1,1);c.translate(0,-(fx.z||0));
    // A thin expanding pressure crescent and short shards, not a second bull.
    c.save();c.translate(90+u*88,-104);
    blade(c,38+u*24,55+u*62,-1.32,2.62,8,'#ff3941');
    blade(c,42+u*24,58+u*62,-.88,1.82,3,'#fff5de');
    c.restore();
    if(!quiet)for(let i=0;i<12;i++){
      const a=(i-5.5)*.177, d=42+u*(124+(i*31)%60);
      streak(c,78+Math.cos(a)*d,-99+Math.sin(a)*d*.61,32*Math.cos(a),24*Math.sin(a),2,i%3?'#ff7950':'#fff8e8');
    }
  }else if(id==='torsten'){
    const w=32+(radius-32)*u;
    c.lineJoin='round';
    for(let i=0;i<(quiet?1:3);i++){
      c.beginPath();c.ellipse(0,0,w*(1-i*.14),w*(.22-i*.03),0,0,tau);
      c.strokeStyle=['#ffac57','#fff2c6','#ed5020'][i];c.lineWidth=(5-i)*(1-age);c.stroke();
    }
    if(!quiet)for(let i=0;i<17;i++){
      const a=i*tau/17, x=Math.cos(a),y=Math.sin(a)*.23;
      const d=w*(.57+(i%4)*.095);
      c.beginPath();c.moveTo(x*23,y*23);c.lineTo(x*d*.52+y*40,y*d*.52-x*5);
      c.lineTo(x*d*.63-y*32,y*d*.63+x*6);c.lineTo(x*d,y*d);
      c.lineWidth=5;c.strokeStyle='#311c20';c.stroke();
      c.lineWidth=1.6;c.strokeStyle='#ffbc6e';c.stroke();
      const h=Math.sin(Math.PI*clamp(age*1.4))*(19+i*23%62);
      streak(c,x*d,y*d-h,4*x+4,-11-(i%4)*3,3.5,'#ffcc87');
    }
  }else if(id==='stefan'||id==='andreas'){
    const heal=id==='andreas';
    const w=radius*(.36+.64*u);
    for(let i=0;i<(quiet?1:3);i++){
      c.save();c.translate(0,heal?-8-i*74*u:-8-i*7);
      c.scale(1,.22);c.rotate((i+age)*2.1);
      blade(c,w,w,0,4.8,6,heal?'#60ffe4':'#ffab55');
      blade(c,w+1,w+1,2.9,1.95,3,heal?'#e2fffe':'#fff2c0');c.restore();
    }
  }
  c.restore();
}
