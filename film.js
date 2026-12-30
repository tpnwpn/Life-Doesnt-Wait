'use strict';
// The master sound mix is the sole clock. Every pose can be reconstructed at any time.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const player=$('#player'),stage=$('#stage'),canvas=$('#canvas'),audio=$('#track'),rail=$('#progress'),sub=$('#subtitle');
const D=30, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=v=>v*v*(3-2*v);
const ramp=(t,a,b)=>ease(clamp((t-a)/(b-a))), during=(t,a,b,d=.3)=>ramp(t,a,a+d)*(1-ramp(t,b-d,b));
const stamp=x=>'0:'+String(Math.floor(x)).padStart(2,'0'), num=i=>String(i+1).padStart(2,'0');
const icons={
 play:'<path fill="currentColor" stroke="none" d="M5 3.7Q5 2 6.7 3L21 11Q22.4 12 21 13L6.7 21Q5 22 5 20.3Z"/>',
 pause:'<path stroke-width="5" stroke-linecap="butt" d="M7 3v18M17 3v18"/>',
 replay:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 audio:'<path d="M3 9v6h4l5 4V5L7 9zM16 9q3 3 0 6M19 5q6 7 0 14"/>',
 muted:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m-6 0 6-6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 shrink:'<path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/>',
 next:'<path d="m9 5 7 7-7 7"/>', prev:'<path d="m15 5-7 7 7 7"/>',
 grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 list:'<path d="M3 4h18v6H3zM3 14h18v6H3z"/>',
 wa:'<path d="M3.6 16.9A10.1 10.1 0 1 1 7.3 21L2 22.3Z"/><path stroke="none" fill="currentColor" d="M8.3 6.5c.5-.2 1.2-.1 1.4.4l1.1 2.6c.3.7-.6 1.3-1.1 2 .8 1.6 2.3 3 4.1 3.5l1.3-1.4q.25-.4.83-.2l2.5 1.2c.6.4.1 2-.4 2.5q-1.5 1.5-4.2.6c-2.3-.7-5.7-3.4-7-6.7-.7-1.7-.1-3.8 1.46-4.5z"/>',
 support:'<path d="M3 15v-4a9 9 0 0 1 18 0v6q0 4-9 4M3 11h4v7H5q-2 0-2-2zm18 0h-4v7h3"/>',
 back:'<path d="M21 12H3m8-8-8 8 8 8"/>',
 dots:'<path d="M12 5h.1m0 7H12m0 7h.1" stroke-width="3.5"/>',
 signal:'<path fill="currentColor" stroke="none" d="m2 20 20-17v17Z"/>',
 battery:'<path fill="currentColor" d="M8 5h8v16H8zm3-3h2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 ok:'<path d="m1 12 5 5L17 6m-7 9 2 2L23 6"/>',
 smile:'<circle cx="12" cy="12" r="9.5"/><path d="M8 14q4 5 8 0m-7-5h.1M15 9h.1"/>',
 clip:'<path d="M20 12 11 21A6 6 0 0 1 3 13L14 3a4 4 0 0 1 6 6L9 19a2 2 0 0 1-3-3l10-9"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 send:'<path fill="currentColor" stroke="none" d="M2 3 23 12 2 21l.4-7 13-2-13-2Z"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4"/>'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">'+icons[id]+'</svg>';
const shots=[
[0,3,'11:47 PM','A digital clock sits between Sunil’s chai and the open visitor register. Rain taps against the cabin glass.','Mumbai mein…','A slow push towards the digits. Pull back on the same axis to reveal Sunil.'],
[3,7,'The night shift','Sunil Jadhav checks his phone. His parcel is due just after his shift ends.','Har kisi ka waqt alag hota hai.','Settle on his eyes. Keep the lamp warm and the light from the phone soft.'],
[7,11,'A quick question','Sunil asks the WhatsApp assistant to move tomorrow’s delivery to the evening.','Sunil ki night shift hai.','Cut over his shoulder. The last words appear, the message sends and two ticks turn blue.'],
[11,15,'The reply','The assistant confirms a new delivery window for tomorrow, between 5 and 7 PM.','Aur subah, unke aaraam ka waqt.','Move closer as the typing dots resolve into a reply. Hold the answer long enough to read.'],
[15,19,'Sukoon','Sunil’s brow relaxes. A small smile tells us he can sleep through the morning.','','Stay with his expression. A passing wash of light carries us to the morning platform.'],
[19,23,'The morning local','At 7:12 AM, Aditi Kulkarni checks her order while commuters hurry past.','Aur Aditi ki subah, local ke saath shuru hoti hai.','Follow the line of the train with a slow lateral move, then cut to Aditi’s phone.'],
[23,26,'Always available','Aditi gets an update on her delivery as the local pulls in.','WhatsApp par support, twenty-four seven.','Hold the phone at centre. Bring in the service promise alongside the reply.'],
[26,30,'Marine Drive','The lights curve around the bay. The campaign closes on the city that connects both stories.','Life doesn’t wait. Neither should support.','Dissolve to dusk. Reveal each line with the narration and hold the WhatsApp lockup.']
];
const cues=[[.54,2.46,shots[0][4]],[3,6.54,shots[1][4]],[7.13,10.14,shots[2][4]],[10.98,14.51,shots[3][4]],[18.68,20.41,'Aur Aditi ki subah,'],[20.42,22.75,'local ke saath shuru hoti hai.'],[23.01,25.8,shots[6][4]],[26.2,27.86,'Life doesn’t wait.'],[27.88,30, 'Neither should support.']];
const src=i=>'assets/shot-'+num(i)+'.webp';
$('#frames').innerHTML=shots.map(([a,b,title,description,voice,motion],i)=>`<article><button class="thumb" data-shot="${i}" aria-label="Play shot ${i+1}, ${title}"><img src="${src(i)}" alt="${description}" width="1664" height="936" loading="lazy"><span>${stamp(a)} – ${stamp(b)}</span><b>${icon('play')}</b></button><div class="detail"><h3><small>${num(i)}</small>${title}</h3><p>${description}</p><dl><dt>Voiceover</dt><dd>${voice?'“'+voice+'”':'A pause for the rain and the piano.'}</dd><dt>Motion</dt><dd>${motion}</dd></dl></div></article>`).join('');
$('#shots').innerHTML=shots.map((s,i)=>`<div class="scene"><div class="camera"><img src="${src(i)}" alt="${s[3]}" draggable="false"></div></div>`).join('');
const scenes=$$('.scene'), cameras=$$('.camera');
async function loadMix(){
 const file='assets/mix.wav';
 if(location.protocol==='file:')audio.src=file;
 else{
  const r=await fetch(file);
  if(!r.ok)throw new Error('Missing mix');
  audio.src=URL.createObjectURL(await r.blob());
 }
 audio.load();
 if(audio.readyState<1)await new Promise((ok,bad)=>{
  audio.addEventListener('loadedmetadata',ok,{once:true});
  audio.addEventListener('error',bad,{once:true});
 });
}
let ready=false,queued=0,autostart=false;
const mediaReady=Promise.all([loadMix(),...$$('.camera img').map(im=>im.decode())]).then(()=>{
 ready=true;
 $('#alert').textContent='';
 if(queued)seek(queued);
 if(autostart)play();
}).catch(()=>{$('#alert').textContent='Media unavailable. Keep the assets folder beside index.html.'});
$('#trackLine').innerHTML=shots.slice(1).map(s=>`<i style="left:${100*s[0]/D}%"></i>`).join('');
$('#titles').innerHTML=`<div class="wash station"></div><div class="loc"><small>Mumbai</small><strong>7:12 AM</strong></div><div class="wash product"></div><div class="promise"><b>24/7</b><br>support on<br>WhatsApp</div><div class="closing"><h2>Life Doesn’t Wait.</h2><em>Neither should support.</em><div class="brand"><span class="wa"></span>WhatsApp<i></i>24/7 Support</div></div>`;
$$('.wa').forEach(el=>el.innerHTML=icon('wa'));
const chatCopy=[['Kal shaam delivery ho sakti hai?','Haan, Sunil! Kal shaam <b>5 se 7 baje</b> ke beech delivery hogi.'],['Mera order kahan hai?','Aditi, aapka order <b>out for delivery</b> hai.']];
function makeScreen(i,x,y,w,h,skew) {
 const day=i===6, [ask,reply]=chatCopy[+day],time=day?'7:12':'11:47',when=time+(day?' AM':' PM');
 const el=document.createElement('div');
 el.className='mobile';
 el.style.cssText=`left:${x}px;top:${y}px;transform:matrix(${w/360},0,${skew/790},${h/790},0,0)`;
 const receipt='<div class="receipt">'+when+'<span class="ticks">'+icon('ok')+'</span></div>';
 const keys=['qwertyuiop','asdfghjkl','⇧zxcvbnm⌫',['?123',',','space','.','↵']].map(row=>'<div class="keyrow">'+[...row].map(k=>`<i class="${k==='space'?'space':'⇧⌫↵'.includes(k)||k==='?123'?'dark':''}">${k}</i>`).join('')+'</div>').join('');
 el.innerHTML=`<div class="status">${time}<div class="signals">5G ${icon('signal')}${icon('battery')}</div></div>
 <div class="contact">${icon('back')}<div class="avatar">${icon('support')}</div><div class="who"><strong>Customer Support</strong><small>Business account</small></div>${icon('dots')}</div>
 <div class="thread"><div class="today">Today</div><div class="secure">${icon('lock')}This business uses an automated assistant.</div>
 <div class="chat"><div class="bubble out">${ask}${receipt}</div><div class="bubble dots"><i></i><i></i><i></i></div><div class="bubble in">${reply}<div class="receipt">${when}</div></div></div></div>
 <div class="composer"><div class="compose">${icon('smile')}<div class="message"></div>${icon('clip')}<span class="cam">${icon('camera')}</span></div><div class="send">${icon('mic')}</div></div>
 <div class="keyboard"><div class="words">kal &nbsp; hai &nbsp; shaam</div>${keys}</div><div class="gesture"></div>`;
 cameras[i].append(el);
 const q=s=>el.querySelector(s),dots=[...el.querySelectorAll('.dots i')],keysAll=[...el.querySelectorAll('.keyrow i')];
 const out=q('.out'),incoming=q('.in'),typing=q('.dots'),composer=q('.composer'),keyboard=q('.keyboard'),msg=q('.message'),tick=q('.ticks'),send=q('.send'),cam=q('.cam'),status=q('.who small');
 const sendTime=day?21:9.32, replyTime=day?23.43:11.93;
 let last=-1;
 return t=>{
  const sent=t>=sendTime,progress=ramp(t,sendTime+.18,sendTime+.54),received=ramp(t,replyTime,replyTime+.23);
  const n=sent?0:Math.floor(12+clamp((t-7.06)/1.94)*(ask.length-12));
  if(n!==last){
    msg.textContent=ask.slice(0,n);
    status.textContent='Business account';
    if(last<0||!n||!last){send.innerHTML=icon(n?'send':'mic');cam.hidden=!!n;composer.classList.toggle('typing',!!n)}
    keysAll.forEach(key=>key.classList.toggle('press',n>0&&n<ask.length&&key.textContent===ask[n-1]));
    last=n;
  }
  keyboard.style.transform='translateY('+progress*105+'%)';
  composer.style.bottom=(24+240*(1-progress))+'px';
  const fly=ramp(t,sendTime,sendTime+.26);
  out.style.opacity=fly;out.style.transform=`translateY(${123*(1-fly)}px) scale(${.92+.08*fly})`;
  tick.style.opacity=ramp(t,sendTime+.14,sendTime+.24);
  tick.style.color=t>sendTime+.55?'#168dc2':'#808786';
  const writing=t>sendTime+.72 && t<replyTime;
  status.textContent=writing?'typing…':'Business account';
  typing.style.opacity=writing?1:0;
  dots.forEach((dot,j)=>dot.style.transform='translateY('+Math.min(0,Math.sin(10*t-j*.9)*5)+'px)');
  incoming.style.opacity=received;incoming.style.transform=`translateY(${18-18*received}px) scale(${.92+.08*received})`;
 };
}
const chat={2:makeScreen(2,644,108,306,671,4),3:makeScreen(3,640,48,384,840,5),6:makeScreen(6,637,45,387,844,1)};
const light=$('#light'), promise=$('.promise'),loc=$('.loc'),closing=$('.closing'),title=closing.querySelector('h2'),tag=closing.querySelector('em'),logo=closing.querySelector('.brand'),stationWash=$('.station'),productWash=$('.product');
const capButton=$('#cc'),playButton=$('#play'),fullscreen=$('#full'),volume=$('#sound');
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,captioned=true,poster=true,raf=0,hideTimer,dragging=false,resume=false,target=0,playing=false;
const shotAt=t=>shots.reduce((n,row,i)=>t>=row[0]?i:n,0);
function reveal(el,v,rise=22){
 el.style.opacity=v;el.style.transform='translateY('+(lowMotion.matches?0:(1-v)*rise)+'px)';
}
function pose(i,t) {
 const [a,b]=shots[i],p=clamp((t-a)/(b-a));
 if(chat[i])chat[i](t);
 const compact=stage.clientWidth<=600;
 if(lowMotion.matches){cameras[i].style.transform='none';return}
 let k=1,x=0,y=0;
 switch(i){
 case 0:k=1+.085*p;x=-10*p;y=-19*p;break;
 case 1:{
  // Frame 01 is the 832 by 468 crop at (126,467) in frame 02.
  const pull=1-ramp(t,2.84,3.8);
  k=1+.066*p+1.17*pull;x=619.3*pull;y=10*p-524.61*pull;break;
 }
 case 2:{
  const move=ramp(t,10.53,11);
  k=1+.033*p+(.253012-.033)*move;x=43.86*move;y=30.75*move;break;
 }
 case 3:k=1+.025*p;break;
 case 4:k=1.07-.067*(1-(1-p)**3);y=10*(1-p);break;
 case 5:k=1.105-.04*p;x=67*p-37;break;
 case 6:k=1.026-.026*ease(p);break;
 case 7:k=1.05-.05*ease(p);y=-6*(1-p);break;
 }
 if(i===2&&compact){
  const m=ramp(t,9.15,10.6);
  k=1.64+.17*m;x=63.35*m+53*(1-m);y=-82+269.42*m;
 }else if(compact&&chat[i]){
  if(i===3){k=1.445;y=143}
  else {k=1.46;y=135;x=192}
 }
 cameras[i].style.transform=`translate3d(${x}px,${y}px,0) scale(${k})`;
}
function render(time) {
 const t=clamp(time,0,D);
 current=shotAt(t);
 const overlaps=[0,lowMotion.matches?.16:0,.06,0,.06,.33,.09,.36];
 let blend=-1,amount=0;
 for(let i=1;i<8;i++){
  const d=overlaps[i],at=shots[i][0];
  if(d&&Math.abs(t-at)<d){blend=i;amount=ramp(t,at-d,at+d);break}
 }
 for(let i=0;i<8;i++){
  const on=blend<0?i===current:i===blend||i===blend-1;
  scenes[i].style.display=on?'block':'none';
  if(!on)continue;
  scenes[i].style.opacity=i===blend?amount:1;
  pose(i,t);
 }
 const sweep=during(t,18.61,19.42,.40);
 light.style.opacity=lowMotion.matches?0:sweep*.6;
 light.style.transform='translateX('+(clamp((t-18.61)/.81)*190-95)+'%) skewX(-15deg)';
 const locationOpacity=during(t,19.28,22.76,.36),productOpacity=during(t,22.96,26.14,.28);
 reveal(loc,locationOpacity);stationWash.style.opacity=locationOpacity;
 reveal(promise,productOpacity);productWash.style.opacity=productOpacity;
 reveal(title,ramp(t,26.09,26.64));reveal(tag,ramp(t,27.47,28.09));reveal(logo,ramp(t,28.2,28.74));
 const caption=cues.find(([a,b])=>t>=a&&t<b);
 // The two last spoken lines are the open captions on the end card.
 const line=captioned&&caption&&t<26?caption[2]:'';
 if(sub.textContent!==line)sub.textContent=line;
 $('#shotNo').textContent='Shot '+num(current)+' / 08';
 $('#prev').disabled=current===0;$('#next').disabled=current===7;
 $('#time').textContent=stamp(t)+' / 0:30';
 if(!dragging)rail.value=t;
 rail.setAttribute('aria-valuetext',t.toFixed(1)+' seconds of 30');
 $('#trackLine').style.setProperty('--pct',t/D*100+'%');
}
function fit(){
 const small=player.clientWidth<=600;
 const scale=Math.min(player.clientWidth/1664,(player.clientHeight-(small?55:0))/936);
 stage.style.width=1664*scale+'px';stage.style.height=936*scale+'px';
 canvas.style.transform='scale('+scale+')';
 if(!poster)render(audio.currentTime);
}
new ResizeObserver(fit).observe(player);fit();
function button(b,id,name){b.innerHTML=icon(id);b.setAttribute('aria-label',name)}
for(const [sel,id] of Object.entries({reset:'replay',prev:'prev',next:'next',gridView:'grid',listView:'list',full:'full',sound:'audio'}))$('#'+sel).innerHTML=icon(id);
function controls(){
 const end=audio.ended||audio.currentTime>=D;
 button(playButton,playing?'pause':end?'replay':'play',playing?'Pause':end?'Replay':'Play');
 player.classList.toggle('running',playing);
 wake();
}
function wake(){
 player.classList.remove('idle');clearTimeout(hideTimer);
 if(playing&&!dragging&&player.clientWidth>600)hideTimer=setTimeout(()=>player.classList.add('idle'),1900);
}
function enterFilm(){
 poster=false;player.classList.remove('poster');
}
function loop(){
 if(!playing||dragging)return;
 render(audio.currentTime);raf=requestAnimationFrame(loop);
}
async function play(){
 if(!ready){autostart=true;$('#alert').textContent='Loading film…';return}
 if(playing)return;
 if(audio.ended||audio.currentTime>=D)audio.currentTime=0;
 enterFilm();playing=true;controls();
 const promise=audio.play();
 try{
  await promise;cancelAnimationFrame(raf);loop();
 }catch(e){
  if(e.name==='AbortError')return;
  pause();$('#alert').textContent='Playback unavailable. Check that assets/mix.wav is present.';
 }
}
function pause(){
 playing=false;audio.pause();cancelAnimationFrame(raf);render(audio.currentTime);controls();
}
function toggle(){if(playing)pause();else play()}
function seek(t){
 if(!ready){queued=t;return}
 enterFilm();audio.currentTime=clamp(t,0,D);render(t);controls();
}
function jump(index,run=playing){
 seek(shots[clamp(index,0,7)][0]);
 if(run&&!playing)play();
}
audio.addEventListener('ended',()=>{playing=false;cancelAnimationFrame(raf);render(D);controls()});
audio.addEventListener('timeupdate',()=>{if(!dragging&&!playing&&!poster)render(audio.currentTime)});
audio.addEventListener('error',()=>$('#alert').textContent='The audio mix could not be loaded.');
$('#start').onclick=e=>{e.stopPropagation();play()};
stage.onclick=toggle;
playButton.onclick=toggle;
$('#reset').onclick=()=>{seek(0);play()};
$('#prev').onclick=()=>jump(current-1);
$('#next').onclick=()=>jump(current+1);
rail.addEventListener('pointerdown',e=>{
 dragging=true;resume=playing;
 rail.setPointerCapture(e.pointerId);if(playing)pause();wake();
});
rail.addEventListener('input',()=>{target=+rail.value;seek(target)});
function release(){
 if(!dragging)return;
 dragging=false;seek(+rail.value);
 if(resume&&+rail.value<D)play();resume=false;
}
rail.addEventListener('lostpointercapture',release);
rail.addEventListener('pointerup',release);
rail.addEventListener('pointercancel',release);
volume.onclick=()=>{
 audio.muted=!audio.muted;
 button(volume,audio.muted?'muted':'audio',audio.muted?'Unmute':'Mute');wake();
};
capButton.onclick=()=>{
 captioned=!captioned;
 capButton.setAttribute('aria-pressed',captioned);
 render(audio.currentTime);wake();
};
function updateFull(){
 const expanded=!!document.fullscreenElement||player.classList.contains('cinema');
 button(fullscreen,expanded?'shrink':'full',expanded?'Exit full screen':'Full screen');
 document.body.style.overflow=expanded?'hidden':'';fit();wake();
}
fullscreen.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(player.classList.contains('cinema'))player.classList.remove('cinema');
 else try{await player.requestFullscreen()}catch{player.classList.add('cinema')}
 updateFull();
};
document.addEventListener('fullscreenchange',updateFull);
player.addEventListener('pointermove',wake);player.addEventListener('focusin',wake);
player.addEventListener('pointerdown',wake);
player.addEventListener('pointerleave',()=>{if(playing&&!dragging&&player.clientWidth>600)player.classList.add('idle')});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.key==='Escape'&&player.classList.contains('cinema')){fullscreen.click();return}
 if(e.target===rail&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(audio.currentTime+(e.key==='ArrowLeft'?-1:1));return}
 if(e.key===' '&&e.target.closest('button,a')&&e.target.matches(':focus-visible'))return;
 if(!document.fullscreenElement&&player.getBoundingClientRect().bottom<0)return;
 const actions={' ':toggle,k:toggle,m:()=>volume.click(),c:()=>capButton.click(),f:()=>fullscreen.click(),r:()=>$('#reset').click(),arrowleft:()=>seek(audio.currentTime-2),arrowright:()=>seek(audio.currentTime+2)};
 const fn=actions[e.key.toLowerCase()];if(fn){e.preventDefault();fn()}
});
$$('.thumb').forEach(el=>el.onclick=()=>{
 player.scrollIntoView({block:'center',behavior:lowMotion.matches?'instant':'smooth'});
 jump(+el.dataset.shot,true);
});
function layout(list){
 $('#frames').classList.toggle('list',list);
 $('#gridView').setAttribute('aria-pressed',!list);$('#listView').setAttribute('aria-pressed',list);
}
$('#gridView').onclick=()=>layout(false);$('#listView').onclick=()=>layout(true);
function active(){
 const section=['animatic','concept','storyboard'].filter(id=>$('#'+id).getBoundingClientRect().top<Math.min(170,innerHeight*.3)).pop()||'animatic';
 $$('header nav a').forEach(link=>link.classList.toggle('active',link.hash==='#'+section));
}
window.addEventListener('scroll',active,{passive:true});
render(0);controls();active();

