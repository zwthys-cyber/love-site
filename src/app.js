// Count calendar days in Beijing time, including the night we met as day one.
const loveDayMs=86400000,beijingOffsetMs=8*3600000,loveStartDay=Date.UTC(2026,10,28)/loveDayMs;
let loveDayTimer=null;
function updateLoveDays(){
 const now=Date.now(),beijingDay=Math.floor((now+beijingOffsetMs)/loveDayMs);
 const count=String(Math.max(1,beijingDay-loveStartDay+1));
 if($('#loveDayCount').textContent!==count)$('#loveDayCount').textContent=count;
 clearTimeout(loveDayTimer);
 loveDayTimer=setTimeout(updateLoveDays,(beijingDay+1)*loveDayMs-beijingOffsetMs-now+50);
}
updateLoveDays();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateLoveDays();});
window.addEventListener('pageshow',updateLoveDays);
window.addEventListener('focus',updateLoveDays);

$('#openGift').addEventListener('click',()=>{if(started)return;void startMusic();started=true;start=performance.now();$('#gift').inert=true;$('#gift').classList.add('leaving');document.body.classList.add('opened');$('footer').inert=false;$('#music').inert=false;$('#mascot').inert=false;for(const gift of document.querySelectorAll('.orbit-gift'))gift.inert=false;$('#letterBtn').focus({preventScroll:true});});
$('#secret').addEventListener('click',()=>{heartTarget=heartTarget?0:1;document.body.classList.toggle('in-love',!!heartTarget);$('#secret').setAttribute('aria-pressed',String(!!heartTarget));$('#secret').textContent=heartTarget?'再看那棵圣诞树':'还有一个秘密';$('#wish').textContent=heartTarget?'星星会落下，我对你的喜欢不会。':'愿你眼里有星光，身边一直有我。';burst(w/2,h*.5);});
const letterText='知道你喜欢吉伊，\n所以，也把这份小小的可爱藏进了礼物里。\n\n你喜欢的东西，我也想认真放在心上。\n\n想了很久，该送你一份什么样的礼物。\n\n后来觉得，星星很好，冬天很好，\n但都不如你来到我身边的那一刻好。\n\n所以，我把一整片星光藏进这里，\n让每一次闪烁，都替我说一句“喜欢你”。\n\n乐乐，你不用每一天都闪闪发光。\n开心时，我想陪你笑；\n累了的时候，也想让你安心靠一靠。\n\n我想要的浪漫，是往后的每一天，\n都能和你一起。\n\n这个冬天的偏爱，\n和往后每个四季的温柔，都想留给你。';
$('#accessibleLetter').textContent=letterText;
let typing=null,followLetter=true;
function scrollLetterToEnd(){requestAnimationFrame(()=>{if(followLetter&&$('#letter').open){const body=$('#letterBody');body.scrollTop=body.scrollHeight;}});}
function finishLetter({fromStart=false}={}){clearInterval(typing);typing=null;$('#letterBody').textContent=letterText;$('#letterBody').classList.add('finished');$('#showAll').hidden=true;if(fromStart){followLetter=false;$('#letterBody').scrollTop=0;requestAnimationFrame(()=>{if($('#letter').open){$('#letter').scrollTop=0;$('#letterBody').scrollTop=0;}});}else if(!reduce)scrollLetterToEnd();}
$('#letterBody').addEventListener('scroll',()=>{const body=$('#letterBody');followLetter=body.scrollHeight-body.clientHeight-body.scrollTop<32;});
$('#letterBtn').addEventListener('click',()=>{$('#letter').showModal();clearInterval(typing);followLetter=true;$('#letterBody').textContent='';$('#letterBody').scrollTop=0;$('#letterBody').classList.remove('finished');$('#showAll').hidden=false;if(reduce){finishLetter({fromStart:true});return;}let count=0;typing=setInterval(()=>{count+=2;$('#letterBody').textContent=letterText.slice(0,count);scrollLetterToEnd();if(count>=letterText.length)finishLetter();},60);});
$('#showAll').addEventListener('click',()=>finishLetter({fromStart:true}));$('#closeLetter').addEventListener('click',()=>$('#letter').close());$('#letter').addEventListener('close',()=>{clearInterval(typing);typing=null;});$('#letter').addEventListener('click',e=>{if(e.target!==$('#letter'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();});
// A quiet original music-box motif, synthesized locally: no external audio requests.
let audio=null,musicOn=false,musicTimer=null,noteIndex=0;
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,659.25,783.99,1046.5,783.99,587.33,659.25,523.25,0];
function updateMusicControl(){const button=$('#music');button.setAttribute('aria-pressed',String(musicOn));button.setAttribute('aria-label',musicOn?'暂停音乐':'播放音乐');}
function stopMusic(){musicOn=false;clearTimeout(musicTimer);musicTimer=null;if(audio)audio.suspend().catch(()=>{});$('#music').setAttribute('aria-pressed','false');updateMusicControl();}
function playNote(){if(!musicOn||document.hidden)return;const freq=melody[noteIndex++%melody.length];if(freq){const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime;osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.045,time+.025);gain.gain.exponentialRampToValueAtTime(.0001,time+1.7);osc.connect(gain);gain.connect(audio.destination);osc.start(time);osc.stop(time+1.8);}musicTimer=setTimeout(playNote,620);}
let musicStarting=null;
function startMusic(){
 if(musicOn)return Promise.resolve(true);if(musicStarting)return musicStarting;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){$('#music').disabled=true;$('#music').setAttribute('aria-label','此浏览器暂不支持音乐');return Promise.resolve(false);}
 try{audio=audio||new Audio();}catch{stopMusic();return Promise.resolve(false);}
 musicStarting=audio.resume().then(()=>{if(audio.state!=='running')return false;if(!musicOn){musicOn=true;$('#music').setAttribute('aria-pressed','true');updateMusicControl();playNote();}return true;}).catch(()=>{stopMusic();return false;}).finally(()=>{musicStarting=null;});
 return musicStarting;
}
$('#music').addEventListener('click',()=>{if(musicOn)stopMusic();else void startMusic();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&musicOn)stopMusic();});


// Chiikawa delivers small messages and a little starlight on every tap.
const chiiMessages=['我带来了你最喜欢的吉伊♡','可爱的吉伊送给你，我的偏爱也送给你。','今天也辛苦啦，抱抱乐乐。','愿你每天都有小小的开心，和大大的被爱。'];
let chiiIndex=0,chiiTimer=null;
$('#mascot').addEventListener('click',()=>{const message=$('#chiiMessage');message.textContent=chiiMessages[chiiIndex++%chiiMessages.length];message.classList.add('visible');clearTimeout(chiiTimer);chiiTimer=setTimeout(()=>message.classList.remove('visible'),4200);const mascot=$('#mascot');mascot.classList.remove('pop');void mascot.offsetWidth;mascot.classList.add('pop');const r=mascot.getBoundingClientRect();burst(r.left+r.width/2,r.top+30);});

$('#orbitLetter').addEventListener('click',()=>$('#letterBtn').click());
$('#orbitHeart').addEventListener('click',()=>$('#secret').click());
$('#orbitChii').addEventListener('click',()=>$('#mascot').click());


const fantasyTextObserver=new ResizeObserver(updateFantasyLayout);fantasyTextObserver.observe($('.intro'));fantasyTextObserver.observe($('footer'));
resize();requestAnimationFrame(frame);
