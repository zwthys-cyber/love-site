// Painted 2.5D artwork, with a camera pullback and independent foreground animation.
const fantasyArt=document.querySelector('#fantasyArt');
let fantasyOverview={height:0,y:0};
function updateFantasyLayout(){
 // Measure only when the viewport or text layout changes, never on every frame.
 const top=$('.intro').getBoundingClientRect().bottom+14;
 const bottom=$('footer').getBoundingClientRect().top-30;
 const height=Math.max(80,Math.min(h*(h<650?.5:.55),w*1.15,620,(bottom-top)/1.02));
 fantasyOverview={height,y:(top+bottom)/2};
}
function fantasyLayout(zoom=1){const {height,y}=fantasyOverview,scale=1+(1-zoom)*1.25,parallax=Math.sin(manualYaw)*Math.min(w*.045,24);return {height,width:height*1115/1410,scale,x:w*.5+parallax+(1-zoom)*w*.055,y:y+(1-zoom)*height*.09};}
function drawTreeStructure(project,yaw,clock,zoom){
 const layout=fantasyLayout(zoom),{height,width,scale,x,y}=layout,alpha=1-heartMix;
 canvas.dataset.treeStyle='painted';canvas.dataset.artScale=scale.toFixed(3);canvas.dataset.treeImageReady=String(fantasyArt.complete&&fantasyArt.naturalWidth>0);canvas.dataset.treeArtHeight=height.toFixed(1);canvas.dataset.treeArtBounds=JSON.stringify({top:y-height*.51*scale,bottom:y+height*.51*scale});
 if(alpha<.005)return;
 // A brushed, floating island underneath the painted trunk.
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(x,y+height*.49*scale);ctx.rotate(-.035+Math.sin(manualYaw)*.012);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 const glow=ctx.createRadialGradient(0,0,0,0,0,width*.64);glow.addColorStop(0,'#b1dfff44');glow.addColorStop(.45,'#bd82eb23');glow.addColorStop(1,'#a175db00');ctx.save();ctx.scale(1,.14);ctx.fillStyle=glow;ctx.fillRect(-width*.7,-width*.7,width*1.4,width*1.4);ctx.restore();
 for(let i=0;i<48;i++){const f=i/47,yy=(f-.5)*height*.055,xx=Math.sin(i*13.71)*width*.08,len=width*(.36+.15*Math.sin(i*4.21));ctx.globalAlpha=alpha*(.07+.12*Math.sin(i*1.7)**2);ctx.strokeStyle=i%3===0?'#b9f5ff':i%3===1?'#e8c6ff':'#dfb8f3';ctx.lineWidth=.45+(i%3)*.5;ctx.beginPath();ctx.moveTo(xx-len,yy);ctx.bezierCurveTo(-len*.3,yy-3,len*.5,yy+2,xx+len,yy-1);ctx.stroke();}
 ctx.restore();
 if(fantasyArt.complete&&fantasyArt.naturalWidth){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(manualYaw)*.018+(reduce?0:Math.sin(clock*.19)*.003));ctx.scale(scale,scale);ctx.globalAlpha=alpha;ctx.drawImage(fantasyArt,-width/2,-height/2,width,height);ctx.restore();}
 // The sender and Chiikawa sit together on the floating island.
 const floorY=y+height*.49*scale,arrival=Math.max(0,Math.min(1,(zoom-.88)/.12));
 const mascot=$('#mascot'),sender=$('#sceneSender');mascot.style.opacity=String(arrival);sender.style.opacity=String(arrival);mascot.style.visibility=zoom>.9?'visible':'hidden';sender.style.visibility=zoom>.9?'visible':'hidden';mascot.style.left=(x+27)+'px';mascot.style.top=(floorY-66)+'px';sender.style.left=(x-28)+'px';sender.style.top=(floorY-37)+'px';
}
function drawFantasyVisitors(clock,front){
 if(!started)return;ctx.save();ctx.globalCompositeOperation='lighter';
 // Little illustrated stars and long cyan shooting-star trails.
 for(let i=0;i<(w<650?16:28);i++){if((i%3===0)!==front)continue;const x=((i*.6180339%1)*w+Math.sin(clock*.12+i)*14+w)%w,y=h*(.16+(i*.173%1)*.62)+Math.cos(clock*.2+i)*9,r=2.5+(i%4)*1.2;if(isHeartCaptionArea(x,y))continue;ctx.save();ctx.translate(x,y);ctx.rotate(i*.63);ctx.globalAlpha=.25+.25*(1+Math.sin(clock*.8+i))*.5;ctx.fillStyle=i%2?'#8cefff':'#e9a4ff';ctx.shadowBlur=10;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.42:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.restore();}
 if(!front){for(let i=0;i<3;i++){const p=reduce?.45:((clock*.075+i*.31)%1),x=w*(1.15-p*1.4),y=h*(.1+i*.13+p*.22),tail=Math.min(w*.29,170);ctx.globalAlpha=Math.sin(p*Math.PI)*.55;ctx.strokeStyle='#5ce1ff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+tail,y-tail*.35);ctx.stroke();point(x,y,2,.7,false);}}
 // Butterfly wings flap independently of the painted tree and camera.
 for(let i=0;i<8;i++){if((i%3===0)!==front)continue;const phase=clock*.16+i*2.4,x=w*.5+Math.sin(phase)*w*.43,y=h*(.24+i*.058)+Math.cos(clock*.23+i)*12,size=w<650?7+(i%3)*2:10+(i%3)*3,flap=reduce?.7:.4+.6*Math.abs(Math.sin(clock*2.2+i));if(isHeartCaptionArea(x,y))continue;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(phase)*.35);ctx.scale(flap,1);ctx.globalAlpha=.58;ctx.fillStyle=i%2?'#e9a0ff55':'#95e8ff44';ctx.strokeStyle=i%2?'#f3b9ff':'#a6f4ff';ctx.lineWidth=.8;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=10;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(side*size*.6,-size*1.5,side*size*1.7,-size*.9,side*size*.9,0);ctx.bezierCurveTo(side*size*1.3,size*.9,side*size*.1,size*.8,0,0);ctx.fill();ctx.stroke();}ctx.beginPath();ctx.moveTo(0,-size*.4);ctx.lineTo(0,size*.5);ctx.stroke();ctx.restore();}
 ctx.restore();canvas.dataset.butterflies='8';
}
