// Snow, distant winter scenery, and bounded fireworks; no external assets.
let snowflakes=[],rockets=[],fireworkSparks=[],fireworkLaunches=0,nextFireworkAt=7.4;
const fireworkColors=['#ffd792','#ffc3e2','#c9e6ff'];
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
 // Two translucent aurora curtains above the tree, with a gentle drifting edge.
 for(let band=0;band<2;band++){const gradient=ctx.createLinearGradient(0,h*.03,0,h*.26);gradient.addColorStop(0,'#00000000');gradient.addColorStop(.35,band?'#956ad627':'#68d6b821');gradient.addColorStop(.72,band?'#c293e320':'#6ad2cd1c');gradient.addColorStop(1,'#00000000');ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(w+20,0);for(let x=w+20;x>=-20;x-=16){const wave=Math.sin(x/w*7+clock*.055+band*2.1)*h*.022;ctx.lineTo(x,h*(.2+band*.025)+wave);}ctx.closePath();ctx.fill();}
 // Low silhouettes sit behind the tree's starlight floor.
 ctx.globalAlpha=.32;ctx.fillStyle='#172338';ctx.beginPath();ctx.moveTo(0,h*.72);for(let x=0;x<=w+40;x+=35){const ridge=Math.sin(x*.034)*12+Math.sin(x*.071+1)*10;ctx.lineTo(x,h*.70-ridge);}ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
 drawSnow(clock,false);
}
function launchFirework(x,y){
 fireworkLaunches++;canvas.dataset.fireworkLaunches=String(fireworkLaunches);
 const color=fireworkColors[(fireworkLaunches-1)%fireworkColors.length];
 const targetX=x??w*(fireworkLaunches%2?.23:.77),targetY=y??h*(.24+Math.random()*.12);
 if(reduce){explodeFirework(targetX,targetY,color,true);return;}
 if(rockets.length>=3)return;
 rockets.push({x:targetX+(Math.random()-.5)*w*.15,y:h*.83,targetX,targetY,color,life:0,duration:.8+Math.random()*.25});
}
function explodeFirework(x,y,color,still=false){
 const count=w<650?60:90;
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2,speed=(48+Math.random()*65)*(w<650?.85:1.15);fireworkSparks.push({x:still?x+Math.cos(a)*speed*.55:x,y:still?y+Math.sin(a)*speed*.55:y,px:x,py:y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,max:still?4:1.9+Math.random()*.9,color,still});}
 fireworkSparks=fireworkSparks.slice(-540);
}
function renderFireworks(dt,t){
 if(started&&!reduce&&t>=nextFireworkAt){launchFirework();nextFireworkAt=t+3.8+Math.random()*1.6;}
 ctx.globalCompositeOperation='lighter';
 for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.life+=dt;const p=Math.min(1,r.life/r.duration),oldX=r.x,oldY=r.y;r.x+=(r.targetX-r.x)*Math.min(1,dt*5);r.y=h*.83+(r.targetY-h*.83)*(1-Math.pow(1-p,1.6));ctx.globalAlpha=.7;ctx.strokeStyle=r.color;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(oldX,oldY+9);ctx.lineTo(r.x,r.y);ctx.stroke();point(r.x,r.y,1.4,.9);if(p>=1){explodeFirework(r.x,r.y,r.color);rockets.splice(i,1);}}
 for(const spark of fireworkSparks){spark.age+=dt;const fade=Math.max(0,1-spark.age/spark.max);if(!spark.still){spark.px=spark.x;spark.py=spark.y;spark.vx*=Math.pow(.985,dt*30);spark.vy+=23*dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;}ctx.strokeStyle=spark.color;ctx.globalAlpha=fade*.82;ctx.lineWidth=spark.still?1.4:1.1;ctx.beginPath();ctx.moveTo(spark.still?spark.x-2:spark.px,spark.still?spark.y:spark.py);ctx.lineTo(spark.x,spark.y);ctx.stroke();if(spark.age<.25||spark.still)point(spark.x,spark.y,.8,fade*.5);}
 fireworkSparks=fireworkSparks.filter(s=>s.age<s.max);canvas.dataset.activeFireworkParticles=String(fireworkSparks.length);ctx.globalAlpha=1;
}
function resetFireworks(){rockets=[];fireworkSparks=[];nextFireworkAt=7.4;}
