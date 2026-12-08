'use strict';
// Perspective particle scene. All artwork is rendered locally, without a 3D library.
const $=selector=>document.querySelector(selector),canvas=$('#scene'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let w=0,h=0,dpr=1,started=false,start=0,last=0,heartTarget=0,heartMix=0,manualYaw=0;
let particles=[],floor=[],snow=[],bursts=[],seed=12,drag=null;
const giftButtons=Array.from(document.querySelectorAll('.orbit-gift'));
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;initWeather();ctx.setTransform(dpr,0,0,dpr,0,0);seed=12;particles=[];floor=[];snow=[];
 const count=w<650?2000:2800;
 for(let i=0;i<count;i++){const f=rand(),a=rand()*Math.PI*2,r=.81*Math.pow(1-f,.88)*(.87+.13*rand());particles.push({x:Math.cos(a)*r,y:-1.1+f*2.42,z:Math.sin(a)*r,s:.45+rand()*.8,phase:rand()*6.28,hx:Math.pow(Math.sin(a),3),hy:(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16,fill:.82+rand()*.18});}
 for(let i=0;i<(w<650?1100:1600);i++){const a=rand()*Math.PI*2,r=.7+Math.pow(rand(),.65)*1.35;floor.push({a,r,y:-1.12+(rand()-.5)*.025,s:.5+rand()*.7,phase:rand()*6.28});}
 for(let i=0;i<110;i++)snow.push({x:rand(),y:rand(),s:.35+rand()*.8,phase:rand()*6.28,v:.003+rand()*.01});
}
function sprite(color){const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d'),gradient=g.createRadialGradient(20,20,0,20,20,20);gradient.addColorStop(0,'#fff6fc');gradient.addColorStop(.1,color);gradient.addColorStop(.32,color+'55');gradient.addColorStop(1,color+'00');g.fillStyle=gradient;g.fillRect(0,0,40,40);return c;}
const pink=sprite('#ffc0df'),white=sprite('#f0e2ff');
function point(x,y,size,alpha,rose=true){if(!Number.isFinite(x+y+size)||size<=0)return;ctx.globalAlpha=Math.max(0,Math.min(1,alpha));ctx.drawImage(rose?pink:white,x-size*4,y-size*4,size*8,size*8);}
function burst(x,y){if(reduce)return;for(let i=0;i<36;i++){const a=Math.random()*Math.PI*2,v=20+Math.random()*70;bursts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0});}bursts=bursts.slice(-240);}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return;}if(now-last<30)return;const dt=Math.min(.06,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);
 const t=started?(now-start)/1000:0,clock=reduce?0:now/1000;
 heartMix=reduce?heartTarget:heartMix+(heartTarget-heartMix)*Math.min(1,dt*1.6);
 renderWinterBackground(clock);renderFireworks(dt,t);
 ctx.globalCompositeOperation='lighter';
 for(const p of snow)point(p.x*w+Math.sin(clock*.1+p.phase)*5,((p.y+clock*p.v)%1)*h,p.s,.13+(1+Math.sin(clock+p.phase))*.12,false);
 if(started){
  // Pull the camera back from the glowing ribbon to the entire tree over 7 seconds.
  const progress=reduce?1:Math.max(0,Math.min(1,(t-.15)/7)),zoom=ease(progress),camera=2.25+zoom*3.35,pitch=.19+zoom*.17,yaw=(reduce?.25:t*.105)+manualYaw;
  const unit=Math.min(h*.175,w*.385),cy=h*.525,cosY=Math.cos(yaw),sinY=Math.sin(yaw),cosP=Math.cos(pitch),sinP=Math.sin(pitch);
  function project(x,y,z,face=false){const rx=face?x:x*cosY+z*sinY,rz=face?z:-x*sinY+z*cosY,py=y*cosP-rz*sinP,depth=y*sinP+rz*cosP;const distance=camera+depth;if(distance<.45)return null;const scale=5.6/distance;return {x:w/2+rx*unit*scale,y:cy-py*unit*scale,k:scale,depth};}
  const points=[];
  for(const p of floor){const a=p.a+clock*.025,pos=project(Math.cos(a)*p.r,p.y,Math.sin(a)*p.r);if(pos)points.push({...pos,s:p.s,alpha:(.32+(1+Math.sin(clock+p.phase))*.18)*(1-heartMix*.6),rose:false});}
  for(const p of particles){const tree=project(p.x,p.y,p.z),heart=project(p.hx*1.03*p.fill,p.hy*1.03*p.fill+.12,p.z*.13,true);if(tree&&heart){const pos={x:tree.x+(heart.x-tree.x)*heartMix,y:tree.y+(heart.y-tree.y)*heartMix,k:tree.k+(heart.k-tree.k)*heartMix,depth:tree.depth+(heart.depth-tree.depth)*heartMix};points.push({...pos,s:p.s,alpha:.63+.25*Math.sin(clock*1.4+p.phase),rose:true});}}
  // Dense spiral of light. A double helix and bright core keep it fluid as it rotates.
  for(let i=0;i<840;i++){const f=i/839,a=f*Math.PI*2*4.8+clock*.08,r=.86*Math.pow(1-f,.88)+.018,pos=project(Math.cos(a)*r,-1.1+f*2.42,Math.sin(a)*r);if(pos)points.push({...pos,s:1.05,alpha:.8*(1-heartMix),rose:true,ribbon:true});}
  points.sort((a,b)=>b.depth-a.depth);
  for(const p of points){const size=Math.min(4,p.s*p.k)*(w<650?.95:1.1);if(p.alpha<=.01)continue;point(p.x,p.y,size,p.alpha,p.rose);}
  if(heartMix<.99){const top=project(0,1.48,0);if(top){point(top.x,top.y,4.5*top.k,.65*(1-heartMix));ctx.save();ctx.translate(top.x,top.y);ctx.scale(top.k,top.k);ctx.beginPath();ctx.moveTo(0,6);ctx.bezierCurveTo(-20,-5,-7,-18,0,-9);ctx.bezierCurveTo(7,-18,20,-5,0,6);ctx.fillStyle='#ffb7d7';ctx.globalAlpha=1-heartMix;ctx.shadowBlur=18;ctx.shadowColor='#ff9bce';ctx.fill();ctx.restore();}}
  // Three orbiting gifts remain interactive through projected DOM buttons.
  giftButtons.forEach((button,i)=>{const a=(reduce?0:clock*.13)+i*Math.PI*2/3,pos=project(Math.cos(a)*1.18,-1.02,Math.sin(a)*1.18);if(!pos)return;button.style.left=Math.max(25,Math.min(w-25,pos.x))+'px';button.style.top=Math.max(170,Math.min(h-140,pos.y))+'px';button.style.transform=`translate(-50%,-50%) scale(${Math.min(1.35,pos.k*.85)})`;button.style.opacity=String(Math.min(1,zoom*1.7)*(.72+.28*(1-pos.depth/2)));button.style.visibility=zoom>.3?'visible':'hidden';});
  canvas.dataset.cameraPhase=progress>=1?'overview':'pullback';canvas.dataset.cameraDistance=camera.toFixed(3);
 }
 for(const b of bursts){b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=10*dt;point(b.x,b.y,1.1,1-b.age/2.2);}bursts=bursts.filter(b=>b.age<2.2);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';drawSnow(clock,true);
}
canvas.addEventListener('pointerdown',e=>{if(!started||$('#letter').open)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;manualYaw+=(e.clientX-drag.x)*.007;drag.x=e.clientX;drag.y=e.clientY;});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8)burst(e.clientX,e.clientY);drag=null;});
canvas.addEventListener('pointercancel',()=>{drag=null;});
addEventListener('resize',resize);
