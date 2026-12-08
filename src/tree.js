// A solid, layered evergreen beneath its lights: faceted needles, snow, and real wood.
function drawTreeStructure(project,yaw){
 if(heartMix>.995)return;
 const alpha=1-heartMix,faces=[],segments=28;
 // The exposed lower trunk has volume, warm wood, and narrow grain lines.
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,b=(i+1)/16*Math.PI*2,r=.105;
  const vertices=[project(Math.cos(a)*r,-1.18,Math.sin(a)*r),project(Math.cos(b)*r,-1.18,Math.sin(b)*r),project(Math.cos(b)*r*.7,-.77,Math.sin(b)*r*.7),project(Math.cos(a)*r*.7,-.77,Math.sin(a)*r*.7)];
  if(vertices.some(p=>!p))continue;const light=.5+.5*Math.cos((a+b)/2-yaw+.65);faces.push({vertices,depth:vertices.reduce((n,p)=>n+p.depth,0)/4,color:`rgb(${Math.round(86+light*73)},${Math.round(48+light*47)},${Math.round(30+light*29)})`,trunk:true});}
 // Nine overlapping branch skirts, with irregular needle tips and snowy upper slopes.
 for(let tier=0;tier<9;tier++){const bottom=-.86+tier*.23,r=.86*Math.pow(1-tier/9,.86),height=.43-tier*.008;
  for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2,tip=(i%2?-.025:.008),tip2=((i+1)%2?-.025:.008),radius=r*(.95+.05*Math.sin(i*2.7+tier));
   const vertices=[project(Math.cos(a)*radius,bottom+tip,Math.sin(a)*radius),project(Math.cos(b)*radius,bottom+tip2,Math.sin(b)*radius),project(Math.cos(b)*r*.13,bottom+height,Math.sin(b)*r*.13),project(Math.cos(a)*r*.13,bottom+height,Math.sin(a)*r*.13)];
   if(vertices.some(p=>!p))continue;const light=.5+.5*Math.cos((a+b)/2-yaw+.7),depth=vertices.reduce((n,p)=>n+p.depth,0)/4;
   faces.push({vertices,depth,color:`rgb(${Math.round(12+light*18)},${Math.round(37+light*34)},${Math.round(33+light*24)})`});
   const snowline=.37+.11*Math.sin(i*2.3+tier*1.8),snowRadius=r*(1-snowline*.87),snowY=bottom+height*snowline;
   const cap=[project(Math.cos(a)*snowRadius,snowY,Math.sin(a)*snowRadius),project(Math.cos(b)*snowRadius,snowY+.012,Math.sin(b)*snowRadius),vertices[2],vertices[3]];
   if(cap.every(Boolean))faces.push({vertices:cap,depth:depth-.002,color:`rgb(${Math.round(108+light*54)},${Math.round(132+light*52)},${Math.round(134+light*51)})`,snow:true});
  }
 }
 faces.sort((a,b)=>b.depth-a.depth);ctx.save();ctx.globalCompositeOperation='source-over';
 for(const face of faces){ctx.globalAlpha=alpha*(face.snow?.94:1);ctx.fillStyle=face.color;ctx.beginPath();face.vertices.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();}
 // Short grooves give the visible wood a readable grain at phone size.
 ctx.globalAlpha=alpha*.55;ctx.strokeStyle='#e0b27c';ctx.lineWidth=.65;
 for(const x of [-.052,-.014,.037]){const a=project(x,-1.16,-.11),b=project(x*.85,-.83,-.1);if(a&&b){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
 ctx.restore();const top=project(0,-.82,0),bottom=project(0,-1.18,0);if(top&&bottom)canvas.dataset.treeTrunkHeight=(bottom.y-top.y).toFixed(1);
}
