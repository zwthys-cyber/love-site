'use strict';
// Perspective particle scene. All artwork is rendered locally, without a 3D library.
const $=selector=>document.querySelector(selector),canvas=$('#scene'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let w=0,h=0,dpr=1,started=false,start=0,last=0,heartTarget=0,heartMix=0,manualYaw=0;
let particles=[],floor=[],snow=[],ornaments=[],bursts=[],seed=12,drag=null;
let heartGeometry=null;
const giftButtons=Array.from(document.querySelectorAll('.orbit-gift'));
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function resize(){w=innerWidth;h=innerHeight;updateFantasyLayout();dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;initWeather();ctx.setTransform(dpr,0,0,dpr,0,0);seed=12;particles=[];floor=[];snow=[];ornaments=[];
 const count=w<650?1100:1700;
 for(let i=0;i<count;i++){const f=Math.min(.994,Math.floor(rand()*17)/17+rand()*.025),a=rand()*Math.PI*2,r=.84*Math.pow(1-f,.86)*(.92+.08*rand());particles.push({x:Math.cos(a)*r,y:-.95+f*2.27,z:Math.sin(a)*r,s:.4+rand()*.82,phase:rand()*6.28,hx:Math.pow(Math.sin(a),3),hy:(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16,fill:.82+rand()*.18});}
 // The heart and caption share one stable layout, calculated only on resize.
 const radius=Math.min(w*.38,h*.185,200),centerX=w*.5,centerY=h*.50-radius*.1;
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const p of particles){p.heartX=centerX+p.hx*radius*p.fill;p.heartY=centerY-p.hy*radius*p.fill*.94;left=Math.min(left,p.heartX);right=Math.max(right,p.heartX);top=Math.min(top,p.heartY);bottom=Math.max(bottom,p.heartY);}
 heartGeometry={left,right,top,bottom,captionX:(left+right)/2,captionY:top+(bottom-top)*.47};
 const caption=$('#secretText');caption.style.left=heartGeometry.captionX+'px';caption.style.top=heartGeometry.captionY+'px';caption.style.width=Math.min(260,(right-left)*.64)+'px';canvas.dataset.heartBounds=JSON.stringify({left,right,top,bottom});
 for(let i=0;i<(w<650?1100:1600);i++){const a=rand()*Math.PI*2,r=i%3===0?.94+Math.round(rand()*5)*.15+(rand()-.5)*.035:.7+Math.pow(rand(),.65)*1.2;floor.push({a,r,y:-1.18+(rand()-.5)*.025,s:.5+rand()*.7,phase:rand()*6.28});}
 for(let i=0;i<30;i++){const f=.06+rand()*.85,a=i*2.39996,r=.84*Math.pow(1-f,.88);ornaments.push({x:Math.cos(a)*r,y:-.95+f*2.27,z:Math.sin(a)*r,phase:rand()*6.28,color:i%3===0?'#ffe1a3':i%3===1?'#f7a8c8':'#e6f3ff'});}
 for(let i=0;i<110;i++)snow.push({x:rand(),y:rand(),s:.35+rand()*.8,phase:rand()*6.28,v:.003+rand()*.01});
}
function sprite(color){const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d'),gradient=g.createRadialGradient(20,20,0,20,20,20);gradient.addColorStop(0,'#fff6fc');gradient.addColorStop(.1,color);gradient.addColorStop(.32,color+'55');gradient.addColorStop(1,color+'00');g.fillStyle=gradient;g.fillRect(0,0,40,40);return c;}
const pink=sprite('#ffc0df'),white=sprite('#f0e2ff');
function point(x,y,size,alpha,rose=true){if(!Number.isFinite(x+y+size)||size<=0)return;ctx.globalAlpha=Math.max(0,Math.min(1,alpha));ctx.drawImage(rose?pink:white,x-size*4,y-size*4,size*8,size*8);}
function burst(x,y){if(reduce)return;for(let i=0;i<36;i++){const a=Math.random()*Math.PI*2,v=20+Math.random()*70;bursts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0});}bursts=bursts.slice(-240);}
function isHeartCaptionArea(x,y){return heartMix>.5&&heartGeometry&&Math.abs(x-heartGeometry.captionX)<(heartGeometry.right-heartGeometry.left)*.34&&Math.abs(y-heartGeometry.captionY)<42;}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return;}if(now-last<30)return;const dt=Math.min(.06,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);
 const t=started?(now-start)/1000:0,clock=reduce?0:now/1000;
 heartMix=reduce?heartTarget:heartMix+(heartTarget-heartMix)*(1-Math.exp(-dt*3.2));
 if(Math.abs(heartTarget-heartMix)<.008)heartMix=heartTarget;
 const messageReady=heartTarget===1&&heartMix>.92;if(document.body.classList.contains('heart-message-ready')!==messageReady)document.body.classList.toggle('heart-message-ready',messageReady);
 renderWinterBackground(clock);drawFantasyVisitors(clock,false);renderFireworks(dt,t);
 ctx.globalCompositeOperation='lighter';
 for(const p of snow)point(p.x*w+Math.sin(clock*.1+p.phase)*5,((p.y+clock*p.v)%1)*h,p.s,.13+(1+Math.sin(clock+p.phase))*.12,false);
 if(started){
  // Pull the camera back from the glowing ribbon to the entire tree over 7 seconds.
  const progress=reduce?1:Math.max(0,Math.min(1,(t-.15)/7)),zoom=ease(progress),camera=2.25+zoom*3.35,pitch=.19+zoom*.17,yaw=(reduce?.25:t*.105)+manualYaw;
  const ready=zoom>.92,wasReady=document.body.classList.contains('scene-ready');document.body.classList.toggle('scene-ready',ready);$('footer').inert=!ready;$('#music').inert=!ready;if(ready&&!wasReady)$('#letterBtn').focus({preventScroll:true});
  const unit=Math.min(h*.175,w*.385),cy=h*.50,cosY=Math.cos(yaw),sinY=Math.sin(yaw),cosP=Math.cos(pitch),sinP=Math.sin(pitch);
  function project(x,y,z,face=false){const rx=face?x:x*cosY+z*sinY,rz=face?z:-x*sinY+z*cosY,py=y*cosP-rz*sinP,depth=y*sinP+rz*cosP;const distance=camera+depth;if(distance<.45)return null;const scale=5.6/distance;return {x:w/2+rx*unit*scale,y:cy-py*unit*scale,k:scale,depth};}
  drawTreeStructure(project,yaw,clock,zoom);
  // Additive light needs no depth sort once it has become the flat heart.
  // Reuse particle targets rather than allocating objects and relaying out text each frame.
  if(heartMix>.001){for(const p of particles){const tree=heartMix<1?project(p.x,p.y,p.z):null;if(heartMix<1&&!tree)continue;const x=tree?tree.x+(p.heartX-tree.x)*heartMix:p.heartX,y=tree?tree.y+(p.heartY-tree.y)*heartMix:p.heartY,scale=tree?tree.k+(1-tree.k)*heartMix:1;point(x,y,p.s*scale,heartMix*(.48+.18*Math.sin(clock*1.4+p.phase)),p.phase>2.7);}}

  // Three orbiting gifts remain interactive through projected DOM buttons.
  const art=fantasyLayout(zoom),floorY=art.y+art.height*.49*art.scale;
  giftButtons.forEach((button,i)=>{const offsets=[-.34,.34,.18],gx=art.x+w*offsets[i]+(reduce?0:Math.sin(clock*.2+i)*3);button.style.left=Math.max(23,Math.min(w-23,gx))+'px';button.style.top=Math.min(h-142,floorY-4+(i===2?8:0))+'px';button.style.transform='translate(-50%,-50%) scale(.86)';button.style.opacity=String(Math.max(0,Math.min(1,(zoom-.88)/.12)));button.style.visibility=zoom>.9?'visible':'hidden';});
  canvas.dataset.treeOrnaments=String(ornaments.length);canvas.dataset.cameraPhase=progress>=1?'overview':'pullback';canvas.dataset.cameraDistance=camera.toFixed(3);
 }
 for(const b of bursts){b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=10*dt;point(b.x,b.y,1.1,1-b.age/2.2);}bursts=bursts.filter(b=>b.age<2.2);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';drawSnow(clock,true);drawFantasyVisitors(clock,true);
}
canvas.addEventListener('pointerdown',e=>{if(!started||$('#letter').open)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;manualYaw+=(e.clientX-drag.x)*.007;drag.x=e.clientX;drag.y=e.clientY;});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8)burst(e.clientX,e.clientY);drag=null;});
canvas.addEventListener('pointercancel',()=>{drag=null;});
addEventListener('resize',resize);
