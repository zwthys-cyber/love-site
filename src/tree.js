// The reference is a tree made of light: no opaque foliage or wooden surfaces.
function drawTreeStructure(project,yaw,clock){
 if(heartMix>.995)return;
 const alpha=1-heartMix;ctx.save();ctx.globalCompositeOperation='lighter';
 // A small core of floating light joins the tree to the ground halo.
 for(let i=0;i<92;i++){const f=i/91,a=i*2.39996+clock*.09,r=.012+.022*(.5+.5*Math.sin(i*3.71));const p=project(Math.cos(a)*r,-1.18+f*.29,Math.sin(a)*r);if(p)point(p.x,p.y,.45*p.k,alpha*(.22+.22*Math.sin(i*1.7+clock)),false);}
 // Starbursts are light accents, rather than solid ornaments.
 for(let i=0;i<9;i++){const f=.09+i*.105,a=i*2.39996,r=.86*Math.pow(1-f,.86),p=project(Math.cos(a)*r,-.95+f*2.27,Math.sin(a)*r);if(!p)continue;const glow=Math.pow(Math.max(0,Math.sin(clock*.8+i*2.1)),8)*alpha;if(glow<.04)continue;ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=glow*.7;ctx.strokeStyle='#fff1f4';ctx.lineWidth=.7;ctx.shadowBlur=10;ctx.shadowColor='#ffc4df';ctx.beginPath();ctx.moveTo(-5*p.k,0);ctx.lineTo(5*p.k,0);ctx.moveTo(0,-7*p.k);ctx.lineTo(0,7*p.k);ctx.stroke();ctx.restore();}
 ctx.restore();const top=project(0,-.89,0),bottom=project(0,-1.18,0);if(top&&bottom)canvas.dataset.treeTrunkHeight=(bottom.y-top.y).toFixed(1);canvas.dataset.treeStyle='particle';
}
