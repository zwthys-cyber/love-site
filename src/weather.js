// Snow, distant winter scenery, and bounded fireworks; no external assets.
let snowflakes=[],rockets=[],fireworkSparks=[],fireworkLaunches=0,nextFireworkAt=1.8;
const fireworkColors=['#ffd792','#ffc3e2','#c9e6ff'];
const fireworkSprites={};
function initWeather(){
 snowflakes=Array.from({length:w<650?66:110},(_,i)=>({x:Math.random(),y:Math.random(),size:1.2+Math.random()*(i%4===0?7:3),speed:12+Math.random()*25,phase:Math.random()*Math.PI*2,front:i%4===0,angle:Math.random()*Math.PI}));
 canvas.dataset.snowflakes=String(snowflakes.length);
}
function drawSnow(clock,front){
 ctx.globalCompositeOperation='source-over';
 for(const flake of snowflakes){if(flake.front!==front)continue;const x=(flake.x*w+Math.sin(clock*.4+flake.phase)*20+w)%w,y=(flake.y*h+clock*flake.speed)%(h+30)-15;
  ctx.save();ctx.translate(x,y);ctx.rotate(flake.angle+(reduce?0:clock*.13));ctx.globalAlpha=front?.52:.29;ctx.strokeStyle='#ecf5ff';ctx.fillStyle='#edf6ff';
  if(flake.size<3){ctx.beginPath();ctx.arc(0,0,flake.size*.55,0,Math.PI*2);ctx.fill();}
  else{ctx.lineWidth=.7;ctx.beginPath();for(let arm=0;arm<6;arm++){const a=arm*Math.PI/3,s=flake.size;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*s,Math.sin(a)*s);for(const side of [-1,1]){const bx=Math.cos(a)*s*.58,by=Math.sin(a)*s*.58;ctx.moveTo(bx,by);ctx.lineTo(bx-Math.cos(a+side*.85)*s*.3,by-Math.sin(a+side*.85)*s*.3);}}ctx.stroke();}ctx.restore();
 }
}
function renderWinterBackground(clock){
 ctx.globalCompositeOperation='source-over';
 // Warm atmosphere and a soft curtain of aurora above the stage.
 const atmosphere=ctx.createRadialGradient(w*.5,h*.55,0,w*.5,h*.55,Math.max(w,h)*.52);atmosphere.addColorStop(0,'#6a304518');atmosphere.addColorStop(.6,'#3620430a');atmosphere.addColorStop(1,'#00000000');ctx.fillStyle=atmosphere;ctx.fillRect(0,0,w,h);
 // Two translucent aurora curtains above the tree, with a gentle drifting edge.
 for(let band=0;band<2;band++){const gradient=ctx.createLinearGradient(0,h*.03,0,h*.26);gradient.addColorStop(0,'#00000000');gradient.addColorStop(.35,band?'#956ad627':'#68d6b821');gradient.addColorStop(.72,band?'#c293e320':'#6ad2cd1c');gradient.addColorStop(1,'#00000000');ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(w+20,0);for(let x=w+20;x>=-20;x-=16){const wave=Math.sin(x/w*7+clock*.055+band*2.1)*h*.022;ctx.lineTo(x,h*(.2+band*.025)+wave);}ctx.closePath();ctx.fill();}
 // A gold meteor crosses the distant sky occasionally.
 if(started&&!reduce){const phase=clock%14;if(phase<1.8){const progress=phase/1.8,x=w*(.98-progress*.7),y=h*(.13+progress*.24),length=Math.min(95,w*.22),gradient=ctx.createLinearGradient(x,y,x+length,y-length*.35);gradient.addColorStop(0,'#ffe7bcaa');gradient.addColorStop(1,'#ffe7bc00');ctx.strokeStyle=gradient;ctx.globalAlpha=Math.sin(progress*Math.PI)*.85;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+length,y-length*.35);ctx.stroke();point(x,y,1.4,.6);ctx.globalAlpha=1;}}
 // Low silhouettes sit behind the tree's starlight floor.
 ctx.globalAlpha=.32;ctx.fillStyle='#172338';ctx.beginPath();ctx.moveTo(0,h*.72);for(let x=0;x<=w+40;x+=35){const ridge=Math.sin(x*.034)*12+Math.sin(x*.071+1)*10;ctx.lineTo(x,h*.70-ridge);}ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
 drawSnow(clock,false);
}
function launchFirework(x,y){
 if(rockets.length>=3)return;
 fireworkLaunches++;canvas.dataset.fireworkLaunches=String(fireworkLaunches);
 const color=fireworkColors[(fireworkLaunches-1)%fireworkColors.length];
 const targetX=x??w*(fireworkLaunches%2?.25:.75),targetY=y??h*(.29+Math.random()*.11);
 if(reduce){explodeFirework(targetX,targetY,color,true);return;}
 rockets.push({x:targetX+(Math.random()-.5)*w*.12,y:h*.88,targetX,targetY,color,life:0,duration:.78+Math.random()*.2});
}
function explodeFirework(x,y,color,still=false){
 const count=w<650?170:240,radius=Math.max(110,Math.min(w*.34,270)),style=fireworkLaunches%3;
 canvas.dataset.fireworkBloomRadius=radius.toFixed(1);
 for(let i=0;i<count;i++){
  // Random 3D directions project to a filled bloom instead of equally spaced spokes.
  const a=Math.random()*Math.PI*2,z=Math.random()*2-1,depth=Math.sqrt(1-z*z),factor=.08+.92*Math.pow(Math.random(),.65),speed=radius*(1.55+Math.random()*.75)*factor,lifetime=still?4:1.65+Math.random()*1.7;
  const scatter=still?radius*factor:0;
  fireworkSparks.push({x:x+Math.cos(a)*scatter,y:y+Math.sin(a)*scatter,cx:x,cy:y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,max:lifetime,color:i%7===0?'#fff2d7':color,still,trail:[],glow:i%3===0,style,depth:.6+Math.random()*.6,twinkle:Math.random()*6.28});}
 fireworkSparks=fireworkSparks.slice(-1000);
}
function renderFireworks(dt,t){
 if(started&&!reduce&&t>=nextFireworkAt){launchFirework();nextFireworkAt=t+2.65+Math.random()*.65;}
 ctx.globalCompositeOperation='lighter';let largestRadius=0;
 for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.life+=dt;const p=Math.min(1,r.life/r.duration),oldX=r.x,oldY=r.y;r.x+=(r.targetX-r.x)*Math.min(1,dt*5);r.y=h*.88+(r.targetY-h*.88)*(1-Math.pow(1-p,1.6));ctx.globalAlpha=.8;ctx.strokeStyle=r.color;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(oldX,oldY+15);ctx.lineTo(r.x,r.y);ctx.stroke();point(r.x,r.y,2,.95);if(p>=1){explodeFirework(r.x,r.y,r.color);rockets.splice(i,1);}}
 for(const spark of fireworkSparks){spark.age+=dt;const fade=Math.max(0,1-spark.age/spark.max);
  if(!spark.still){spark.trail.push({x:spark.x,y:spark.y});if(spark.trail.length>3)spark.trail.shift();const drag=Math.exp(-1.48*dt);spark.vx*=drag;spark.vy=spark.vy*drag+46*dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;}
  largestRadius=Math.max(largestRadius,Math.hypot(spark.x-spark.cx,spark.y-spark.cy));
  ctx.strokeStyle=spark.color;ctx.globalAlpha=Math.pow(fade,.7)*.17;ctx.lineWidth=spark.still?1.5:.55;ctx.beginPath();if(spark.trail.length){ctx.moveTo(spark.trail[0].x,spark.trail[0].y);for(const p of spark.trail)ctx.lineTo(p.x,p.y);}else ctx.moveTo(spark.x-2,spark.y);ctx.lineTo(spark.x,spark.y);ctx.stroke();
  ctx.fillStyle=spark.color;ctx.globalAlpha=Math.pow(fade,.6)*(.72+.28*Math.sin(spark.age*17+spark.twinkle));ctx.beginPath();ctx.arc(spark.x,spark.y,(fade*1.1+.35)*spark.depth,0,Math.PI*2);ctx.fill();const glow=fireworkSprites[spark.color]||(fireworkSprites[spark.color]=sprite(spark.color)),size=(.8+.7*fade)*spark.depth;ctx.globalAlpha=Math.pow(fade,.7)*.72;ctx.drawImage(glow,spark.x-size*4,spark.y-size*4,size*8,size*8);
 }
 fireworkSparks=fireworkSparks.filter(s=>s.age<s.max);canvas.dataset.activeFireworkParticles=String(fireworkSparks.length);canvas.dataset.visibleFireworkRadius=largestRadius.toFixed(1);ctx.globalAlpha=1;
}
function resetFireworks(){rockets=[];fireworkSparks=[];nextFireworkAt=1.8;}
