import { WORLD_ART, worldArtSectionGeometry } from './world-art.js';

// Registrations are in the original 1183 × 1330 artwork, not screen pixels.
// Each band follows the visible waterline, excluding willows, boulders and curb.
const river = [
  {top:296,bottom:341,left:106,right:1080,
   bank:[[1080,338],[1055,332],[1020,325],[1000,340],[882,340],[849,324],[810,339],
     [708,340],[667,321],[620,309],[554,337],[526,319],[490,337],[396,338],[340,315],[266,314],[225,340],[106,338]],
   lights:[128,211,532,737,850,1014]},
  {top:705,bottom:760,left:113,right:1090,
   bank:[[1090,754],[1026,757],[986,741],[937,756],[895,750],[833,757],[717,756],
     [653,742],[576,738],[548,756],[310,754],[268,741],[218,756],[165,737],[113,747]],
   lights:[225,-322,-422,537,-783,848,1012]},
  {top:1154,bottom:1200,left:106,right:1062,
   bank:[[1062,1195],[1010,1194],[906,1197],[615,1198],[519,1194],[438,1198],[106,1199]],
   lights:[155,357,459,539,699,811,989]},
].map((band,i)=>{
  const {scale,architecture:{source}}=worldArtSectionGeometry({width:1183,height:1330},WORLD_ART.dreisam[i]);
  return {...band,scale,ox:1500*i-source.x*scale,oy:-source.y*scale};
});

function path(c,points){
  c.beginPath();c.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
}
function line(c,points,color,width){
  path(c,points);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}

// Stay on the immutable world atlas. Sampling the live frame would smear
// characters, lights and previous ripples across frames or on camera jumps.
function current(c,atlas,b,t,lo,hi){
  const {left,right,top,bottom,bank,scale,ox,oy}=b;
  c.save();path(c,bank);c.lineTo(left,top);c.lineTo(right,top);c.closePath();c.clip();
  const x0=Math.max(left,lo-3),x1=Math.min(right,hi+3),w=x1-x0;
  c.globalAlpha=.7;
  for(let y=top;y<bottom;y+=3){
    const offset=Math.sin(y*1.8+t*3.2)*2.45+Math.sin(y*.6-t*2.15)*1.6;
    // The centre panel's original pier foot is hidden by the new clear span.
    if(b===river[1]&&y<724)continue;
    c.drawImage(atlas,ox+(x0+offset)*scale,oy+y*scale,w*scale,3*scale,x0,y,w,3);
  }
  // Drifting broken crests, with faster near water and stationary highlights
  // beneath each lamp. Negative registrations denote the blue bridge lights.
  const span=right-left;
  c.fillStyle='#a9dafe';
  for(let i=0;i<68;i++){
    const d=(i*.61803399)%1;
    const x=right-((i*137+t*(16+d*19))%span);
    if(x<lo-22||x>hi+22)continue;
    const k=.5+.5*Math.sin(i*3.17+t*3.1);
    const y=top+3+d*(bottom-top-6)+Math.sin(t*2+i);
    c.globalAlpha=.09+.42*k;
    c.fillRect(x,y,3+12*k,.65+d*.62);
    if(k>.52)c.fillRect(x-5,y+.9,3,.75);
  }
  for(const mark of b.lights){
    const x=Math.abs(mark);if(x<lo-35||x>hi+35)continue;
    c.fillStyle=mark<0?'#8bdfff':'#ffdc85';
    for(let i=0;i<10;i++){
      const phase=i*3.8+x+t*(2+i%3);
      const pulse=.5+.5*Math.sin(phase);
      const y=top+3+(i+.3*Math.cos(phase))*(bottom-top-5)/10;
      c.globalAlpha=.12+.6*pulse;
      c.fillRect(x+Math.sin(i*5+x+t*1.7)*12-7,y,4+14*pulse,1.15);
    }
  }
  c.restore();
}

// Paired underslung steel tubes, diagonal struts and cast junctions based on
// the municipal Rotteckring brochure, "Kronenbrücke – Neubau an der Dreisam".
// Rebuild the far bank in the old painted pier's footprint from the adjacent
// unoccluded stonework. This patch is drawn before the suspended trusses.
function bridge(c,atlas,b){
  const {ox,oy,scale}=b;
  c.save();
  path(c,[[367,634],[478,634],[478,698],[471,703],[374,701],[373,682]]);
  c.closePath();c.clip();
  c.drawImage(atlas,ox+482*scale,oy+641*scale,130*scale,62*scale,365,634,116,69);
  c.fillStyle='#051d4038';c.fillRect(366,644,114,53);
  c.restore();
  // Fill only the pier foot with neighbouring rapids. Staggering the edges
  // over the crests avoids a straight vertical seam through the reflections.
  c.save();
  path(c,[[370,697],[482,698],[493,702],[477,705],[485,709],[476,713],[492,717],
    [480,720],[485,723],[375,727],[378,720],[368,716],[376,711],[367,708],[376,705]]);
  c.closePath();c.clip();
  c.drawImage(atlas,ox+263*scale,oy+702*scale,110*scale,31*scale,366,697,128,31);
  c.restore();
  c.save();
  path(c,[[368,631],[454,629],[479,634],[479,651],[371,647]]);
  c.closePath();c.clip();
  c.drawImage(atlas,ox+489*scale,oy+633*scale,118*scale,21*scale,363,629,118,25);
  c.restore();
  c.save();c.lineCap='round';c.lineJoin='round';
  const cord=[[159,624],[336,666],[516,679],[653,680],[793,651]];
  const struts=[[268,631],[396,637],[548,646],[690,650]];
  for(const rear of [true,false]){
    c.save();
    if(rear){c.translate(-9,-7);c.globalAlpha=.82;}
    for(let j=1;j<cord.length-1;j++){
      const tri=[struts[j-1],cord[j],struts[j]];
      line(c,tri,'#041227',6.6);line(c,tri,rear?'#123766':'#2068ac',4.7);
      line(c,tri,rear?'#215489':'#5fa7dc',1.25);
    }
    line(c,cord,'#061128',8.2);line(c,cord,rear?'#123057':'#123870',6.1);
    c.translate(0,-1.45);line(c,cord,rear?'#1c548d':'#2d75c5',3.2);
    if(!rear){c.translate(0,-.65);line(c,cord,'#5db6ea',1);}
    c.restore();
  }
  for(let i=1;i<cord.length-1;i++){
    const [x,y]=cord[i];
    c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fillStyle='#0b2349';c.fill();
    c.beginPath();c.arc(x,y-1,3.4,0,Math.PI*2);c.fillStyle='#286195';c.fill();
    c.fillStyle='#90cbf5';c.fillRect(x-1,y-3,2,1);
  }
  for(const [x,y] of struts)line(c,[[x-5,y-1],[x+5,y]],'#112e56',4);
  c.restore();
}

// The roadway recedes to the right. Wheels and the lower side panels sit
// behind the existing railing. Cutouts keep the five lamp poles in front.
const posts=[[198,525],[322,549],[513,553],[663,576],[767,592]];
function tram(c,t){
  const s=t%13;
  if(s>8.8)return;
  const head=900-s*122;
  c.save();
  path(c,[[163,505],[883,558],[883,631],[766,619],[508,592],[323,576],[163,561]]);
  c.closePath();c.clip();c.beginPath();c.rect(100,451,830,230);
  for(const [x,y] of posts){
    c.rect(x-2,y+7,4,55);c.rect(x-5,y-7,10,14);
  }
  c.clip('evenodd');
  for(let i=0;i<3;i++){
    const a=head+98*i;
    if(a>884||a<55)continue;
    const k=1-(a-160)*.00044;
    const y=561+(a-163)*.097;
    c.save();c.transform(1,.097,0,k,a,y);
    c.globalAlpha=Math.min(1,Math.max(0,(889-a)/75));
    if(i===1){
      line(c,[[38,-31],[25,-39],[42,-47],[51,-47]],'#13161c',2.2);
      line(c,[[25,-39],[42,-47]],'#8c9cb2',.7);
    }
    c.fillStyle='#1a2534';c.fillRect(10,-33,70,6);
    c.fillStyle='#4f6073';c.fillRect(12,-33,42,1);
    c.fillStyle='#ae2027';c.fillRect(1,-31,96,36);
    c.fillStyle='#dfd5be';c.fillRect(1,-27,95,21);
    c.fillStyle='#181d2a';c.fillRect(1,-25,95,18);
    c.fillStyle='#c43032';c.fillRect(2,-6,95,6);
    c.fillStyle='#ff6446';c.fillRect(2,-6,95,.85);
    for(let j=0;j<6;j++){
      const x=4+15*j;
      c.fillStyle=['#8d7253','#d6b074','#9c8261','#b17950','#4a555d'][(i*3+j)%5];c.fillRect(x,-23,12,14);
      c.fillStyle='#ffe2a8';c.fillRect(x,-23,12,1);
      c.fillStyle='#25242e';
      if((i*2+j)%3===1){
        const px=x+3+(j*3+i)%7;
        c.fillRect(px-1.9,-13,3.8,5);
        c.beginPath();c.arc(px,-14,2.1,0,Math.PI*2);c.fill();
      }
      if(j===2||j===5)c.fillRect(x+5,-22,1.7,24);
    }
    if(!i){
      c.fillStyle='#1b2531';c.fillRect(0,-25,15,20);
      c.fillStyle='#364c61';c.fillRect(1,-20,12,9);
      c.fillStyle='#ffb442';c.fillRect(2,-24,10,2);
      c.fillStyle='#fff5c5';c.fillRect(0,-5,4,3);
    }
    c.fillStyle='#1b202d';c.fillRect(95,-27,4,33);
    c.restore();
  }
  c.restore();
}

export function drawDreisamWorld(r){
  const level=r.game?.level,atlas=r.assets?.dreisam;
  if((level?.worldKey||level?.id)!=='dreisam'||!atlas)return;
  const c=r.c,camera=r.camera||0,t=r.time||0,quiet=r.motionReduced();
  for(const b of river){
    const lo=(camera-b.ox)/b.scale,hi=lo+1280/b.scale;
    if(hi<=b.left||lo>=b.right)continue;
    c.save();c.translate(b.ox-camera,b.oy);c.scale(b.scale,b.scale);
    if(b===river[1]&&hi>150&&lo<889){
      bridge(c,atlas,b);
      if(!quiet)tram(c,t);
    }
    if(!quiet)current(c,atlas,b,t,lo,hi);
    c.restore();
  }
}
