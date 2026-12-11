import {WORLD_ART,worldArtSectionGeometry} from './world-art.js';

// Use coordinates of the original paintings: the door frames and spill light
// follow the same crop and overlap as the main world, including on resize.
const frames={};
for(const [key,dims] of Object.entries({
  haslach:[[2171,724],[2170,725],[2171,724]],
  wiehre:[[2172,724],[2172,724],[2172,724]],
  bermuda:[[2169,725],[2169,725],[2170,725]]
})){
  frames[key]=dims.map(([width,height],i)=>{
    const {scale,architecture:{source}}=worldArtSectionGeometry({width,height},WORLD_ART[key][i]);
    return {x:i*1500-source.x*scale,y:-source.y*scale,scale};
  });
}
const TAU=2*Math.PI, clamp=n=>Math.min(1,Math.max(0,n));
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function strip(c,col,width,...xy){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.stroke();
}
function shape(c,col,...xy){
  c.fillStyle=col;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fill();
}
function fade(c,x,y,x2,y2,...stops){
  const g=c.createLinearGradient(x,y,x2,y2);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function glow(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  rect(c,-1,-1,2,2,g);c.restore();
}
function type(c,s,x,y,size,col,maxWidth){
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
  c.font=size+'px "Freiburg Display", Impact, sans-serif';
  c.fillText(s,x,y,maxWidth);
}
function panel(r,id,index,draw,t){
  const camera=r.camera||0;
  if(camera+1280<index*1500 || camera>index*1500+1600)return;
  const c=r.c,{x,y,scale}=frames[id][index];
  c.save();c.translate(x-camera,y);c.scale(scale,scale);draw(c,t);c.restore();
}

function fountain(c,t){
  // The original Dorfbrunnen spout is at (1053,402), basin rim at y=455.
  glow(c,1058,452,89,15,'#80cfff55');
  strip(c,'#99dcff9d',2.3,1053,403,1057,410,1059,426,1060,454);
  for(let i=0;i<7;i++){
    const u=(i*.143+t*1.38)%1;
    rect(c,1054+6*Math.sqrt(u),405+u*46,1.3,3.7,'#e0f9ffdc');
    oval(c,1060+Math.cos(i*8)*u*20,453-Math.sin(u*Math.PI)*7,1.6,1,'#befbffcc');
  }
  for(let i=0;i<3;i++){
    const a=(i/3+t*.86)%1;
    c.save();c.globalAlpha=1-a;
    oval(c,1060,454,1+36*a,.75,'#b4dfee');c.restore();
  }
  // Warm bakery glow and a shallow pool of light over the courtyard bell.
  glow(c,265,382,175,142,'#ef8f232d');glow(c,545,386,30,32,'#eda13d3d');
  rect(c,548,382,7,3,'#f2b15c');
}
function court(c,t){
  // The lights in the residential block come on a few seconds apart.
  for(const [i,[x,y]] of [[837,201],[836,365],[963,276],[894,198],[1234,180],[1297,181]].entries()){
    const v=.5+.5*Math.sin(t*.65+i*2.4);
    c.save();c.globalAlpha=.25+.5*v;
    glow(c,x,y,44,45,'#f3ac5655');rect(c,x-8,y-11,16,22,'#ffce6942');c.restore();
  }
  glow(c,1718,426,168,108,'#53cbff3a');
  // A string of festoon bulbs tied between the two real lamp posts.
  c.beginPath();c.moveTo(393,281);c.quadraticCurveTo(629,361,858,285);
  c.strokeStyle='#16111a';c.lineWidth=2;c.stroke();
  for(let i=1;i<=12;i++){
    const u=i/13,x=393+465*u,y=281+4*u+156*u*(1-u);
    rect(c,x-1.4,y,3,6,'#30202c');oval(c,x,y+8,3.1,3.8,'#ffe1a2');
    glow(c,x,y+8,14,15,'#ff9c4595');
  }
}
function tower(c,t){
  // Bugginger Straße 50: graduated yellow, green and cool glazed parapets.
  const tones=['#769fa4','#8fa832','#a29642','#547b77','#95ae5b'];
  for(const [i,[x,w,panels]] of [[1310,124,[15,91,165,239]],[1582,190,[15,94,173,257,343]],[1910,94,[11,87]]].entries()){
    for(const [k,y] of panels.entries()){
      c.save();c.globalAlpha=.66;
      rect(c,x,y,w,26,fade(c,x,y,x,y+26,tones[(i*2+k)%5],'#253545'));
      rect(c,x,y,w,1.6,'#cbd5a8');
      for(let m=1;m<4;m++)rect(c,x+w*m/4,y,1,26,'#eaf3ff40');
      c.restore();
    }
  }
  glow(c,1624,453,102,110,'#ffac465a');glow(c,1024,445,117,106,'#33dfff43');
  rect(c,520,379,90,37,'#433f46');type(c,'BUGGINGER',565,389,13,'#ded9c6',87);
  type(c,'STRASSE 50',565,405,13,'#ded9c6',87);
  const height=6*(1+Math.sin(t*1.5));
  glow(c,1660,515,110,25+height,'#ffbb6029');
  // Lift crossing the narrow stairwell windows.
  const u=(t*.12)%1;
  for(let i=0;i<4;i++){
    c.save();c.globalAlpha=.52*clamp(1-Math.abs(i-3.5+4.5*u));
    glow(c,1514,76+i*81,51,47,'#ffb75088');c.restore();
  }
}

function poster(c,x,y,w,h,index){
  c.save();c.translate(x,y);c.scale(w/60,h/100);
  rect(c,-3,-3,66,106,'#100e18');rect(c,0,0,60,100,'#e0c69e');
  const base=index?'#082139':'#431128',light=index?'#6aceae':'#f76148';
  rect(c,3,3,54,94,fade(c,0,0,0,100,light,base,'#14121c'));
  oval(c,index?22:36,29,16,16,'#ffe0ad');
  if(index){
    shape(c,'#101827',4,72,4,58,15,51,27,62,31,42,35,39,38,14,42,39,46,43,49,54,57,47,57,74);
    rect(c,38,43,2,4,'#f6bc84');
  }else{
    shape(c,'#1a1320',3,75,3,65,18,55,23,45,38,45,41,55,57,63,57,75);
    oval(c,30,40,9,14,'#1a1320');shape(c,'#1a1320',14,34,24,30,26,24,37,24,39,30,47,34);
  }
  type(c,index?'DREISAM':'NACHTZUG',30,80,12,'#ffdeb7',48);
  for(let k=0;k<2;k++)rect(c,9+k*3,90+2*k,42-k*6,.8,'#e8ddd788');
  c.restore();
}
function cafe(c,x,y,t){
  // Small tables in the rear plane. Steam rises behind both cups.
  c.save();c.translate(x,y);
  oval(c,0,0,52,6,'#0b0d13b5');
  strip(c,'#191820',7,0,-51,0,-4,-22,-1,20,-1);
  oval(c,0,-54,40,7,'#241924');oval(c,0,-57,40,5,'#a16b47');
  for(const k of [-1,1]){
    oval(c,k*17,-57,10,2,'#e7b989');
    shape(c,'#f7daba',k*17-6,-68,k*17+6,-68,k*17+4,-58,k*17-4,-58);
    oval(c,k*17,-68,6,1.5,'#49261c');
    for(let j=0;j<8;j++){
      const u=j/8;
      oval(c,k*17+3*Math.sin(u*6+t*2+k),-70-u*22,1+u*2,2.3,'#fff0dd2b');
    }
  }
  c.restore();
}
function cinema(c,t){
  // The station sign stays legible. A ribbon of bulbs defines the cinema canopy.
  rect(c,1307,286,181,27,'#160e1c');rect(c,1310,288,175,2,'#b4433d');
  type(c,'KOMMUNALES KINO',1398,300,18,'#ffdfb2',157);
  for(let j=0;j<17;j++)oval(c,1318+j*10,312,1.4,1.3,'#ffce83');
  glow(c,1398,345,131,98,'#fe254343');
  poster(c,1276,391,24,46,0);
  cafe(c,899,501,t);
  // A faint projector shaft across the wall, with drifting dust.
  c.save();c.globalAlpha=.74+.045*Math.sin(t*3);
  const beam=fade(c,1210,350,1560,249,'#ffe6b667','#c4beff22','#bcd4ff00');
  shape(c,beam,1210,349,1536,164,1647,359,1210,353);
  glow(c,1210,350,25,19,'#ffecca88');
  for(let i=0;i<36;i++){
    const u=((i*.724+t*.043)%1), v=Math.sin(i*7.4+t*.5);
    oval(c,1210+315*u,350-u*(91+81*v),.7+u,.75,'#ffecd28a');
  }
  c.restore();
}
function gallery(c,t){
  poster(c,1021,337,42,80,0);poster(c,1257,337,46,80,1);
  cafe(c,488,484,t);glow(c,1150,342,134,103,'#fc51633d');
}
function promenade(c,t){
  // Slow violet spill and reflected light from bicycles crossing a side road.
  const s=(t*.098)%1;
  glow(c,525+s*995,458,166,21,'#99c4f22a');
  glow(c,560+s*1001,459,188,6,'#f2eae931');
}

function guest(c,x,y,scale,phase,t,dancing=false){
  const lean=Math.sin(t*(dancing?3:1.2)+phase), raised=dancing&&phase%4!==1;
  const tone=['#20142c','#110f20','#17112a','#1a1525'][phase%4];
  c.save();c.translate(x,y);c.scale(scale*(phase%5===3?-1:1)*(.88+.085*(phase%4)),scale);
  c.lineCap='round';c.lineJoin='round';
  const shift=dancing?3.4*lean:0;
  strip(c,tone,9,-6+shift,-39,-8,-19,-12,0);strip(c,tone,9,6+shift,-39,9+shift,-19,10+phase%5,0);
  c.translate(shift,-36+Math.abs(shift)*.7);c.rotate(lean*(dancing ? .115 : .027));
  if(phase%3===1)shape(c,tone,-14,8,-8,-10,-12,-28,-4,-35,5,-35,12,-29,8,-11,15,8);
  else shape(c,tone,-10,1,-14,-29,-6,-35,6,-35,14,-29,10,1);
  oval(c,0,-42,7.7,10,tone);rect(c,-4,-39,8,8,tone);
  if(phase%3===1)shape(c,tone,-7,-46,5,-50,11,-31,10,-25,-8,-30);
  if(phase%4===0)oval(c,-5,-51,4.8,4.8,tone);
  if(phase%5===2)strip(c,tone,3,-8,-46,12,-46);
  if(dancing && phase%3===1)strip(c,tone,6,-11,-28,-23,-41,-18+8*lean,-59);
  else strip(c,tone,6,-11,-28,-18,-19,-12,-5);
  if(raised)strip(c,tone,6,10,-29,21+3*lean,-45,20+10*lean,-61-phase%6);
  else if(phase%2)strip(c,tone,6,10,-29,17,-16,24,-30);
  else strip(c,tone,6,10,-29,16,-18,8,-12);
  strip(c,phase%2?'#f35f6a8f':'#947beeb5',1.3,-13,-28,-7,-34,-5,-36,-7,-43,-5,-49,-1,-51);
  c.restore();
}
function clubDoors(c,t,first){
  for(const x of first?[451]:[724,1287]){
    glow(c,x,426,112,168,'#ff163e45');
    const gate=.5+.5*Math.sin(t*1.5+x);
    c.save();c.globalAlpha=.26+.5*gate;
    shape(c,fade(c,x,430,x,553,'#f9256384','#ef253300'),x-39,435,x+38,435,x+107,552,x-110,552);
    glow(c,x,507,121,34,'#ef235b74');c.restore();
    for(let k=0;k<4;k++)guest(c,x+117+k*33,528+(k%2)*6,1.10+.06*(k%3),k,t);
    c.lineCap='round';
    for(let k=0;k<3;k++){
      const px=x+96+k*88;
      strip(c,'#231629',6,px,540,px,479);strip(c,'#b88b5a',1.6,px-2,539,px-2,479);
      oval(c,px,478,5,5,'#d5976a');oval(c,px,540,10,2,'#241421');
      if(k<2){c.beginPath();c.moveTo(px,482);c.quadraticCurveTo(px+44,501,px+88,482);c.strokeStyle='#a6203a';c.lineWidth=4;c.stroke();}
    }
  }
}
const outsideFirst=(c,t)=>clubDoors(c,t,true),outsideSecond=(c,t)=>clubDoors(c,t,false);
function lastDoor(c,t){
  const edge=.5+.5*Math.sin(t*3.2);
  glow(c,1388,500,510,161,'#e5144538');
  glow(c,1340+150*edge,547,319,19,'#ff2b5429');
}

// Inside the final club all positions are relative to the DJ at world X 3960.
// The mezzanine, speakers and floor are cached once. Moving silhouettes, stage
// beams and reflections are separate passes rendered behind the playable lane.
function clubShell(c){
  rect(c,-960,0,1920,720,fade(c,0,0,0,470,'#08091a','#211028','#360e34','#101327'));
  glow(c,0,245,710,319,'#b7275aaf');
  for(let j=-10;j<=10;j++){
    const x=j*90;
    strip(c,'#150f1d',9,x*2.4,0,x,129,x,416);
    strip(c,'#c3486844',2,x*2.4,0,x,129,x,416);
  }
  for(let i=0;i<5;i++){
    const y=17+i*26, span=850-i*113;
    rect(c,-span,y,2*span,12,'#0a0d18');rect(c,-span,y+10,2*span,1,'#86365d');
  }
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    shape(c,'#0e1122',230,177,920,58,920,425,230,425);
    for(let i=0;i<11;i++){
      const x=253+64*i,u=i%2;
      rect(c,x,180-i*9,54,177+i*9,fade(c,x,181-i*9,x,351,u?'#c83a61':'#692666','#190f2a'));
      rect(c,x+3,230,48,3,'#ffbe7a76');
    }
    // Strips and dark beams create a grazing edge along the VIP balcony.
    shape(c,'#0b101d',222,246,920,171,920,215,222,274);
    strip(c,'#e72267',6,222,251,920,176);strip(c,'#ffd4ac',1.5,222,250,920,175);
    strip(c,'#403063',5,222,270,920,208);
    for(let j=0;j<11;j++){
      const x=217+54*j,y=222-.107*(x-217);
      guest(c,x+42,y+17,.86+(j%3)*.065,j*7,1.2,false);
    }
    for(let x=225;x<945;x+=31){
      const y=245-(x-222)*.107;
      rect(c,x,y-35,3,37,'#0d0b17');
    }
    strip(c,'#0d0b17',6,222,208,920,133);strip(c,'#ed8a9d',1.4,222,206,920,131);
    rect(c,218,265,83,151,'#090c15');rect(c,223,269,72,143,'#242036');
    for(const y of [304,376]){
      oval(c,259,y,32,32,'#080c1b');oval(c,259,y,26,26,'#342039');
      oval(c,259,y,23,23,'#111020');oval(c,259,y,11,11,'#2b2744');oval(c,259,y,8,8,'#0b0c19');
    }
    c.restore();
    type(c,'V I P',side*412,155,20,'#ffd097',70);
  }
  rect(c,-216,131,432,248,'#150d20');
  for(let x=-210;x<=210;x+=10)rect(c,x,135,2.5,226,'#571433');
  // Three nested neon tubes echo the shape of Freiburg's Bermuda triangle.
  for(let k=0;k<3;k++){
    const x=177-k*23,y=154+k*11,b=321-k*16;
    strip(c,'#931937',11,-x,y,x,y,0,b,-x,y);
    strip(c,k===0?'#ff3569':'#ce1b5c',5,-x,y,x,y,0,b,-x,y);
    strip(c,'#ffd7bf',1.3,-x,y,x,y,0,b,-x,y);
  }
  rect(c,-154,197,308,58,'#190f21');
  glow(c,0,226,224,44,'#f5226063');type(c,'B E R M U D A',0,226,41,'#ffe6da',268);
  for(let i=-7;i<=7;i++){
    const x=i*81;rect(c,x-14,88,28,23,'#151226');
    oval(c,x,111,11,5,i%2?'#ff3163':'#82caff');
  }
  rect(c,-960,426,1920,294,fade(c,0,426,0,720,'#201328','#24162d','#0d1223'));
  for(let k=-18;k<=18;k++){
    strip(c,'#0c0d18',2.3,k*60,426,k*166,720);
    strip(c,'#ab5a7d55',1,k*60+1,426,k*166+1,720);
  }
  for(const y of [428,445,466,494,531,578,640,717]){
    rect(c,-960,y,1920,2,'#110c1e');rect(c,-960,y+2,1920,1,'#b58fad50');
  }
  for(const x of [-605,-360,-184,-51,51,184,360,605]){
    const colour=Math.abs(x)%2?'#d5296355':'#506af35c';
    glow(c,x,452,115,222,colour);
    for(let i=0;i<37;i++){
      const y=432+(i*49)%244,w=1+Math.abs(Math.sin(i*31))*33;
      rect(c,x+(y-432)*x/1150+Math.sin(i*19)*45,y,w,1.3,colour);
    }
  }
}
let shell;
function drawRoom(c){
  if(!shell && typeof OffscreenCanvas!=='undefined'){
    const canvas=new OffscreenCanvas(1920,720),ctx=canvas.getContext('2d');
    if(ctx){ctx.translate(960,0);clubShell(ctx);shell=canvas;}
  }
  if(shell)c.drawImage(shell,-960,0);else clubShell(c);
}
function inside(r,t,quiet){
  const c=r.c, beat=quiet ? .55 : .5+.5*Math.sin(t*9.2);
  c.save();c.translate(640+clamp((3320-(r.camera??3320))/360)*120,0);drawRoom(c);
  glow(c,0,243,295,142,'#ef20554d');
  for(let i=-3;i<=3;i++){
    const x=i*162,beam=x+Math.sin(t*.6+i*1.38)*320;
    const shade=i%2?'#ff2a78':'#589af6';
    const g=fade(c,x,110,beam,434,shade+'84',shade+'30',shade+'00');
    shape(c,g,x-6,109,x+6,109,beam+85,447,beam-85,447);
    strip(c,shade+'41',1.5,x,109,beam-62,422);
    glow(c,x,110,40,19,shade+'a0');oval(c,x,110,7,3,'#ffeedb');
    glow(c,beam,450,89,25,shade+'46');
  }
  for(let i=0;i<37;i++){
    const x=i*38-675;
    if(Math.abs(x)<140 || Math.abs(x)>806)continue;
    guest(c,x,423,1.14+.32*(i%4)/3,i,t,true);
  }
  // Live DJ, headphones and two turntables.
  c.save();c.translate(0,310+3*beat);
  shape(c,'#0b1022',-38,49,-31,9,-12,1,0,14,12,1,30,8,39,49);
  oval(c,0,-5,12,16,'#32182a');oval(c,0,-10,13,10,'#0d0d1d');
  strip(c,'#e57978',2,-13,-3,-13,-12,-7,-21,5,-22,13,-12,13,-4);
  rect(c,-16,-8,6,12,'#b8526d');rect(c,10,-8,6,12,'#6b98dc');
  c.lineJoin='round';c.lineCap='round';
  strip(c,'#111326',10,-22,15,-51,26,-64,39);strip(c,'#111326',10,20,13,41,15,15,-5);
  strip(c,'#b33c6f',1.8,-22,9,-50,21,-61,31);strip(c,'#9572c8',1.8,43,10,18,-9);
  rect(c,-8,-8,16,4,'#161027');rect(c,-6,-8,4,1,'#f99da2');
  c.restore();
  rect(c,-149,348,298,77,'#0a0e1c');rect(c,-146,349,292,3,'#ff5783');
  for(const x of [-80,80]){
    oval(c,x,347,42,4,'#413856');oval(c,x,346,32,2.5,'#0e0e1d');oval(c,x,346,9,1.5,'#f36987');
    rect(c,x+Math.sin(t*4)*29,345,3,1.6,'#cba9e1');
  }
  for(let j=-19;j<=19;j++){
    const h=6+33*(.5+.5*Math.sin(t*5+j*1.4))*(.5+beat*.5);
    rect(c,j*7,405-h,4,h,j%4?'#b72c5f':'#ff9c97');
  }
  rect(c,-960,417,1920,10,'#130e1c');rect(c,-960,418,1920,2,'#f64269');
  for(let i=0;i<54;i++){
    const x=(i*127+Math.sin(t+i)*8)%1300-650,y=(t*12+i*43)%285+120;
    rect(c,x,y,1.7,1.3,'#ffcfcc7b');
  }
  c.restore();
}
export function drawSouth(r){
  const id=r.game?.level?.id;
  if(!Object.hasOwn(frames,id))return false;
  const c=r.c,quiet=!!r.motionReduced?.(),t=quiet?1.1:r.time||0;
  c.save();
  if(id==='bermuda'&&r.game.district?.surge){
    const u=quiet?1:clamp((r.game.district.surgeTime??1)/.64);
    if(u>=.5)inside(r,t,quiet);
    if(u<1)rect(c,0,0,1280,720,'rgba(13,5,24,'+Math.sin(u*Math.PI)+')');
    c.restore();return u>=.5;
  }
  if(id==='haslach'){
    panel(r,id,0,fountain,t);panel(r,id,1,court,t);panel(r,id,2,tower,t);
    rect(c,0,0,1280,720,fade(c,0,0,0,720,'#5b24131b','#cd70130e','#16122c0a'));
  }else if(id==='wiehre'){
    panel(r,id,0,promenade,t);panel(r,id,1,gallery,t);panel(r,id,2,cinema,t);
    rect(c,0,0,1280,720,fade(c,0,0,0,720,'#39186c31','#45338d10','#3a33a31e'));
  }else{
    panel(r,id,0,outsideFirst,t);panel(r,id,1,outsideSecond,t);panel(r,id,2,lastDoor,t);
    rect(c,0,0,1280,720,fade(c,0,0,0,720,'#42134824','#ce0e4010','#3c0c561d'));
  }
  c.restore();return false;
}
