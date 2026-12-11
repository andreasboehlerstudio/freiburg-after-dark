// All anchors use the same 4600 x 720 world coordinates as the level painter.
// The moving elements are rendered before actors. None of the railings,
// passing vehicles or spectators take up space in the playable depth band.
const ink='#080f20', tau=2*Math.PI;
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function stroke(c,pts,col,w=1){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function shape(c,p,col,border=ink,w=1.5){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
  if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke();}
}
function oval(c,x,y,w,h,col){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill();
}
function ramp(c,a,b,colors){
  const g=c.createLinearGradient(0,a,0,b);
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
}
function glow(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  rect(c,-1,-1,2,2,g);c.restore();
}
function type(c,text,x,y,size,color){
  c.fillStyle=color;c.font='bold '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);
}
function seeded(i){return ((i*16807+2347)%1031)/1031;}
function lamp(c,x,y,size){
  glow(c,x,y,size*2,size*2,'#ff8c2a70');glow(c,x,y,size,size,'#ffca598b');
  glow(c,x,y,size*3,.09*size,'#fcb76788');oval(c,x,y,size*.13,size*.1,'#fff4b4');
}

// Bertoldsbrunnen: abstract bronze rider on the tall limestone plinth.
// The shallow trough sits just beyond the playable curb.
function berti(c,t){
  c.save();c.translate(1014,448);c.lineJoin='round';
  oval(c,0,0,126,9,'#0a0b13bb');
  shape(c,[-111,-8,-83,-20,75,-20,111,-9,108,2,-106,2],'#665849');
  shape(c,[-103,-9,-81,-17,72,-17,102,-9,86,-6,-93,-6],'#264154');
  stroke(c,[-103,-7,105,-7],'#e5b775',1.5);
  for(let i=0;i<10;i++)rect(c,Math.sin(i*5)*79,-10-(i%3)*2,4+Math.sin(t*2+i)*3,1,'#b5e4fb');
  const warm=ramp(c,-202,-9,['#dbc49e','#886956','#a97958','#554c49']);
  shape(c,[-35,-10,-30,-205,19,-210,28,-12],warm,ink,2.5);
  shape(c,[19,-210,38,-199,45,-19,28,-12],'#423839');
  stroke(c,[-34,-15,-29,-203,19,-208],'#f9d8a5',2.5);
  for(let j=0;j<85;j++)rect(c,-29+seeded(j*3)*47,-196+seeded(j*79)*173,1+seeded(j)*3,1,'#5139264a');
  for(const y of [-144,-83,-33])stroke(c,[-31,y,24,y-1,42,y+2],'#50382b82');
  rect(c,-23,-82,41,20,'#252226');rect(c,-21,-80,37,1,'#ac8b5c');
  type(c,'BERTOLD',-3,-72,6,'#e2c88d');
  const bronze=ramp(c,-326,-202,['#719385','#233d40','#1b3438','#435756']);
  // Separate front and rear legs retain the negative space of the monument.
  shape(c,[-36,-254,-44,-228,-51,-215,-36,-212,-28,-233,-15,-246,3,-233,14,-211,25,-212,19,-242,12,-256],bronze);
  shape(c,[-57,-272,-69,-252,-69,-231,-61,-240,-51,-256,-42,-246,-54,-220,-38,-215,-27,-239,11,-242,28,-217,40,-222,23,-246,29,-269,43,-280,57,-270,67,-275,61,-290,45,-302,44,-310,37,-306,30,-302,19,-286,3,-275,-14,-268,-31,-270],bronze,ink,2.5);
  shape(c,[-34,-274,-20,-305,-9,-309,-10,-319,-3,-328,7,-325,9,-317,4,-307,12,-297,15,-287,34,-287,33,-282,9,-281,-1,-288,-4,-271,7,-268,2,-249,-8,-244,-11,-264,-38,-267],bronze);
  stroke(c,[-64,-253,-56,-270,-33,-269,-21,-305,-10,-307,-8,-319,-3,-326,5,-324],'#fbc78f',1.7);
  stroke(c,[19,-283,35,-301,43,-303,60,-288],'#c8c197',1.5);
  stroke(c,[-30,-256,-4,-251,11,-257,21,-274],'#698d84',2.6);
  shape(c,[-55,-203,-48,-215,39,-221,48,-210,20,-204],'#34474a');
  stroke(c,[-47,-213,36,-219],'#acac88',2);c.restore();
}

// Red articulated city tram and smaller regional coaches share the glazing.
function coach(c,x,y,scale,regional=false){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';
  const body=ramp(c,-83,-3,['#a1212f','#ec4936','#992636','#5f1828']);
  const glass=ramp(c,-69,-24,['#392f37','#dda663','#796054','#364457']);
  for(let i=0;i<3;i++){
    c.save();c.translate(i*210,0);
    rect(c,7,-12,197,12,'#111322');
    for(const j of [32,168]){oval(c,j,-5,9,7,'#0a0c11');oval(c,j,-5,4,4,'#433c41');}
    shape(c,[0,-14,0,-42,13,-78,202,-78,208,-70,208,-8,8,-8],body,ink,2);
    rect(c,18,-84,169,6,'#222633');rect(c,22,-83,150,1,'#7d8791');
    rect(c,17,-75,188,regional?6:54,'#ddd0ae');
    rect(c,11,-68,195,42,'#141d2e');
    for(let j=0;j<8;j++){
      const u=17+23*j;
      rect(c,u,-65,21,32,glass);
      rect(c,u,-64,20,2,'#ffe8a9');rect(c,u,-60,21,1,'#56403c');
      if((i*7+j)%4!==0){
        const k=u+6+seeded(i*17+j)*9;
        oval(c,k,-47,4.2,5,'#2c2630');oval(c,k,-35,8,8,'#29232c');
      }
      if(j%3===1)shape(c,[u+8,-65,u+16,-65,u+6,-36,u+2,-36],'#b5cbea34',null);
    }
    for(const u of [40,132]){
      rect(c,u,-68,24,59,'#151c28');rect(c,u+2,-62,20,48,'#43505a');rect(c,u+4,-59,15,30,'#252734');
      rect(c,u+11,-66,2,56,'#141924');rect(c,u+2,-12,20,2,'#d8ab63');
    }
    if(i<2){rect(c,203,-74,11,64,'#101421');for(let n=0;n<4;n++)rect(c,203+n*3,-70,1,58,'#3e3b44');}
    if(i===0){
      shape(c,[-1,-33,10,-70,33,-70,31,-27,0,-28],'#172437');
      shape(c,[1,-35,8,-55,25,-55,15,-31],'#455465',null);
      type(c,regional?'RE':'1',21,-63,9,'#ffb657');lamp(c,6,-16,17);
      glow(c,-17,-15,54,6,'#fee3a572');
    }
    if(i===1&&!regional){
      stroke(c,[81,-83,57,-105,90,-130,109,-130],'#11121b',4);
      stroke(c,[57,-105,90,-130],'#859399',1.3);
    }
    stroke(c,[18,-77,200,-77],'#ffc370',1.3);stroke(c,[15,-22,201,-22],'#c53536',1.4);
    c.restore();
  }
  c.restore();
}
function oldTown(c,cam,t,quiet){
  const end=cam+1280;
  if(cam<3120){
    stroke(c,[cam,298,Math.min(3110,end),298],'#171622',2);
    for(let x=70;x<3100;x+=392){
      if(x<cam-100||x>end+100)continue;
      stroke(c,[x-62,250,x,298,x+67,241],'#100f1ab0',1.8);
      rect(c,x-5,295,10,5,'#22212a');
    }
    const x=3090-((t+4)%16)*262;
    if(!quiet && x<end+200 && x+648>cam){
      c.save();c.beginPath();c.rect(0,261,3100,197);c.clip();
      c.globalAlpha=Math.min(1,Math.max(0,(3120-x)/330));
      coach(c,x,427,1);c.restore();
      c.save();c.globalAlpha=Math.min(.40,Math.max(0,(3120-x)/820));
      c.beginPath();c.rect(0,473,3100,170);c.clip();
      for(let j=0;j<3;j++){
        glow(c,x+105+210*j,504,117,54,'#f1262555');
        for(let i=0;i<20;i++)rect(c,x+j*210+8+seeded(i*7)*161,480+seeded(57*i)*83,11+seeded(i)*17,1.3,i%4===0?'#fda954':'#ce4532');
      }
      c.restore();
    }
    if(cam<1155)berti(c,t);
  }
  // The little gutter is recessed between two courses of paving stones.
  rect(c,cam,459,1280,14,'#11141f');
  rect(c,cam,462,1280,7,'#243e53');rect(c,cam,472,1280,1,'#827060');
  for(let j=Math.floor(cam/50);j<Math.ceil(end/50);j++){
    const x=j*50;
    rect(c,x,459,48,1,'#c6aa85');rect(c,x,470,47,1,'#7c939b');
    for(let i=0;i<3;i++){
      const w=(x+i*17)%67;
      rect(c,x+((i*17+t*25+j*7)%50),462+i*2,3+w*.19,1,i===0?'#ffe0a0a6':'#98c2dc9f');
    }
  }
  for(const x of [755,1550,2330,2920,3510,4190]){
    if(x<cam-65||x>end)continue;
    for(let j=0;j<7;j++)rect(c,x+9*j,457,8,16,j%3===0?'#544d49':'#655955');
    rect(c,x,458,62,1,'#a0907e');
  }
}

const west=1130,east=3190,span=(east-west)/2;
function city(c,atlas){
  const sky=ramp(c,0,444,['#0d142d','#17284f','#28476c','#4d5b76','#0d2139']);
  rect(c,west,0,east-west,452,sky);
  // A distant ridge and the lights of the city, painted once per atlas.
  if(atlas)for(let i=0;i<3;i++){
    c.save();c.globalAlpha=.48;
    if(i===2){c.translate(2*(west+i*700)+702,0);c.scale(-1,1);}
    c.drawImage(atlas,4170,0,i===1?415:307,257,west+i*700,0,702,307);c.restore();
  }
  for(let k=0;k<2;k++){
    const p=[west,373];
    for(let x=west;x<=east+6;x+=6)p.push(x,211+39*k+Math.sin(x/192+k*3)*26-Math.sin(x/60)*11+6*Math.sin(x*7));
    p.push(east,373);shape(c,p,k?'#142336':'#192e4c',null);
  }
  for(let x=west;x<east;x+=33){
    const n=(x-west)/33,h=18+seeded(n)*51;
    rect(c,x,343-h,34,h+14,'#101b2c');
    for(let j=0;j<4;j++)for(let k=0;k<4;k++)if(seeded(n*117+j*33+k*27)>.58)rect(c,x+j*8,351-h+k*8,3,3,k%3?'#845d46':'#faac60');
  }
  for(let k=0;k<4;k++){
    const y=334+k*31;
    rect(c,west,y,east-west,26,'#111d2c');
    for(let i=0;i<95;i++)stroke(c,[west+i*22,y,west+i*22-21,y+24],'#46546a',3);
    rect(c,west,y+6,east-west,2,'#7e91a3');rect(c,west,y+19,east-west,2,'#697991');
  }
  for(let x=west;x<east;x+=264){
    stroke(c,[x,378,x,234,x+85,245,x,264],ink,3.3);
    stroke(c,[x,242,x+260,242],ink,1.5);
    stroke(c,[x,250,x+130,259,x+264,250],'#07142a',1.5);
    lamp(c,x+83,246,14);
  }
}
function beam(c,p,w){
  stroke(c,p,'#040b18',w+3);stroke(c,p,'#0a2d5d',w);
  c.save();c.translate(0,-w*.18);stroke(c,p,'#12518e',w*.52);
  c.translate(0,-w*.21);stroke(c,p,'#5597c6',Math.max(1,w*.09));c.restore();
}
function steel(c){
  c.lineJoin='round';
  for(let x=west;x<=east;x+=11)rect(c,x,377,2,65,'#091a32');
  beam(c,[west,376,east,376],9);beam(c,[west,442,east,442],16);
  for(let i=0;i<2;i++){
    const left=west+i*span,arc=[];
    for(let k=0;k<=12;k++){
      const x=left+span*k/12,y=393-(k*(12-k)/36)*286;
      arc.push(x,y);
      if(k>0&&k<12){
        beam(c,[x,y,x,434],10);
        const dx=span/12*(k<=6?-1:1);
        beam(c,[x+dx,429,x,y],9);
        if(k===6)beam(c,[x-dx,429,x,y],9);
      }
    }
    beam(c,arc,29);
    for(let i=0;i<arc.length;i+=2){
      const x=arc[i],y=arc[i+1];
      oval(c,x,y,11,9,'#0c2845');oval(c,x,y-2,9,7,'#154d86');
      for(const dx of [-4,4])for(const dy of [-4,3])oval(c,x+dx,y+dy,1.3,1.3,'#76acf2');
    }
  }
  for(let x=west;x<=east;x+=span/4){
    rect(c,x-5,363,10,83,'#07172e');rect(c,x-4,364,3,73,'#4180bf');
    rect(c,x-13,361,26,9,'#152038');rect(c,x-10,363,20,2,'#ffd99c');
    lamp(c,x,363,19);
  }
  for(const x of [west,east]){
    // The approach facades end in a masonry return, then the lower bridge
    // abutment. These stop the edge of the city matte cutting into a window.
    c.save();c.translate(x,0);c.scale(x===west?1:-1,1);
    shape(c,[-13,-2,3,-2,36,32,36,442,-13,442],ramp(c,0,441,['#172039','#393341','#151e30']),ink,3);
    shape(c,[-12,0,5,0,42,27,42,35,-13,33],'#111425');
    stroke(c,[-14,32,41,34,41,40,-14,40],'#795b49',2);
    for(const base of [51,127,203,279]){
      rect(c,-12,base,49,3,'#090f1f');rect(c,-12,base+3,49,1,'#675148');
      rect(c,2,base+16,18,38,'#0b1425');
      rect(c,4,base+19,6,32,base===127?'#b06133':'#263246');rect(c,12,base+19,6,32,base===127?'#d98341':'#28313d');
      rect(c,-1,base+54,23,3,'#574441');
    }
    stroke(c,[31,43,31,442],'#080f1f',5);stroke(c,[29,43,29,442],'#504849',1);
    c.restore();
    rect(c,x-16,258,32,193,'#111a26');rect(c,x-14,259,6,191,'#46627e');
    for(let y=277;y<446;y+=22){
      rect(c,x-15,y,31,2,'#030c1b');
      rect(c,x-15,y+2,31,1,'#5c6772');
    }
    rect(c,x-20,249,40,14,'#172536');rect(c,x-16,249,31,2,'#ccad8c');lamp(c,x,246,30);
  }
  rect(c,west,451,east-west,4,'#6391aa');
}
// The two complex iron arches and the night skyline are immutable. Keep them
// in a weak atlas-specific cache so leaving the level releases both layers.
const bridges=new WeakMap();
function bridgeLayer(atlas){
  if(!atlas||typeof OffscreenCanvas==='undefined')return null;
  if(bridges.has(atlas))return bridges.get(atlas);
  const layers=[city,steel].map(draw=>{
    const surface=new OffscreenCanvas(east-west+80,458),ctx=surface.getContext('2d');
    ctx.translate(40-west,0);draw(ctx,atlas);return surface;
  });
  bridges.set(atlas,layers);return layers;
}
function bridge(c,cam,t,quiet,atlas){
  if(cam>east+50||cam+1280<west-50)return;
  const cached=bridgeLayer(atlas);
  c.save();c.beginPath();c.rect(west,0,east-west,457);c.clip();
  if(cached)c.drawImage(cached[0],west-40,0);else city(c,atlas);
  if(!quiet){
    const x=east-((t+3.2)%11)*269;
    if(x<cam+1300&&x+600>cam-50)coach(c,x,420,.86,true);
  }
  c.restore();
  if(cached)c.drawImage(cached[1],west-40,0);else steel(c);
  // The blue paint is reflected in the wet deck, preserving its cobble grain.
  const x=Math.max(cam,west),w=Math.min(cam+1280,east)-x;
  if(w>0){
    rect(c,x,458,w,262,ramp(c,458,720,['#061c3aed','#153d7191','#0b1e3689']));
    for(let i=0;i<3;i++){
      rect(c,x,461+i*7,w,2,'#50769c80');
      rect(c,x,464+i*7,w,1,'#081424de');
    }
    for(let xx=west;xx<=east;xx+=span/4){
      if(xx<cam-80||xx>cam+1360)continue;
      glow(c,xx,532,37,116,'#ffca6947');
      for(let j=0;j<33;j++)rect(c,xx-19+seeded(j*11)*30,467+j*5,seeded(j*41)*28,.8,'#ffd1875c');
    }
    for(const xx of [west,east]){
      stroke(c,[xx,453,xx,720],'#070e1b',5);stroke(c,[xx-2,453,xx-2,720],'#6f7987',1);
      for(let y=467;y<720;y+=19)rect(c,xx-4,y,8,2,'#233247');
    }
  }
}

function busker(c,x,y,t){
  c.save();c.translate(x,y);const beat=Math.sin(t*5);
  oval(c,0,1,46,5,'#0a0b13bb');
  stroke(c,[-21,-2,-15,-46,8,-44,19,-2],ink,13);
  stroke(c,[-24,-3,-14,-45,8,-43,17,-4],'#30394a',8);
  stroke(c,[-23,-1,-13,-1],ink,6);stroke(c,[14,-1,28,-1],ink,6);
  shape(c,[-24,-42,-19,-80,-9,-90,9,-91,19,-79,15,-45],'#68553f',ink,2);
  oval(c,0,-98+beat,10,13,'#bd8761');oval(c,-3,-101+beat,11,10,'#282027');
  stroke(c,[-16,-104+beat,16,-104+beat],'#17151f',5);
  stroke(c,[-18,-78,-24,-60,1,-54],'#302634',11);
  stroke(c,[17,-73,22,-61,29,-73],'#604f44',7);
  stroke(c,[-13,-50,47,-80],ink,9);stroke(c,[-13,-50,47,-80],'#aa7644',5);
  oval(c,-11,-54,17,15,'#1e131d');oval(c,-11,-55,15,13,'#c97534');
  oval(c,2,-61,12,10,'#d88d42');oval(c,0,-59,5,5,'#261d26');
  stroke(c,[-19,-73,-10,-59+beat*4],'#886b51',7);oval(c,-9,-59+beat*4,4,4,'#eeb281');
  oval(c,35,-76,4,4,'#ecc18f');c.restore();
}
function square(c,cam,t,atlas){
  // Reuse the actual towers from painting 3, viewed across the roof ridge of
  // painting 2. The crop follows each spire and the stepped roof silhouette.
  if(atlas&&cam<2440&&cam+1280>2180){
    c.save();
    // The roofs and cypress in front of the church remain in front also
    // where the garden path turns. Trace their edge in world coordinates.
    c.beginPath();c.moveTo(2204,0);c.lineTo(2345,0);c.lineTo(2345,200);
    for(const [x,y] of [[2318,205],[2316,191],[2308,195],[2307,207],[2294,205],
      [2288,199],[2283,203],[2278,192],[2268,202],[2266,190],[2258,181],
      [2252,187],[2247,177],[2241,186],[2238,202],[2233,208],[2226,205],[2204,208]])c.lineTo(x,y);
    c.closePath();c.clip();c.translate(2210,66);c.scale(.64,.64);
    c.beginPath();
    const p=[0,242,0,150,9,108,24,27,25,10,35,10,36,32,62,146,64,208,95,187,101,165,112,165,113,184,142,214,144,144,165,33,166,11,178,10,179,33,207,148,207,236,175,226,137,235,92,238,43,232];
    c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.clip();c.globalAlpha=.84;c.drawImage(atlas,4165,0,216,248,0,0,216,248);
    c.restore();
  }
  if(cam<1130&&cam+1280>855){
    for(const i of [0,1]){
      const x=895+i*160;
      stroke(c,[x,337,x,434],ink,4);
      if(!i)continue;
      const string=[];
      for(let k=0;k<=12;k++)string.push(x-160+k*13.33,340+17*Math.sin(k*Math.PI/12));
      stroke(c,string,'#0b1220',2);
      for(let k=0;k<string.length;k+=2)lamp(c,string[k],string[k+1]+3,8);
    }
    busker(c,980,434,t);
    rect(c,1025,404,26,31,ink);rect(c,1029,408,18,21,'#34383c');oval(c,1038,418,7,7,'#12121b');
  }
  // Fine arcs land inside the stone bowl at the church square.
  if(cam+1280>3940){
    c.save();c.translate(4044,382);
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(sign*5,0);c.quadraticCurveTo(sign*26,-17,sign*44,40);
      c.strokeStyle='#abebf398';c.lineWidth=1.5;c.stroke();
      for(let i=0;i<9;i++){const u=(i*.103+t*.98)%1;
        oval(c,sign*(5+39*u),-34*u*(1-u)+40*u*u,1,1.9,'#ddfdfebd');}
    }
    for(let i=0;i<4;i++)oval(c,0,421-382+i*1.35,52+6*Math.sin(t*3+i),.7,'#84ddff6a');
    c.restore();
  }
  rect(c,cam,0,1280,720,ramp(c,0,720,['#00251529','#0046240a','#001c0f21']));
}

export function drawNorth(r){
  const id=r.game?.level?.id;
  if(!['kajo','stuehlinger','park'].includes(id))return;
  const c=r.c,cam=r.camera||0,quiet=r.motionReduced(),t=quiet?0:r.time||0;
  c.save();c.translate(-cam,0);
  if(id==='kajo')oldTown(c,cam,t,quiet);
  else if(id==='stuehlinger')bridge(c,cam,t,quiet,r.assets?.stuehlinger);
  else square(c,cam,t,r.assets?.park);
  c.restore();
}
