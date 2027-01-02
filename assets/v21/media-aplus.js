(()=>{
const host=document.querySelector('[data-aplus]'), prefix=host.dataset.aplus;
const root=host.attachShadow({mode:'open'});
root.innerHTML="<style>*{box-sizing:border-box}body{margin:0;color:#101010;background:white;font:15px/1.6 N,'Microsoft YaHei',sans-serif}button,select{font:inherit;color:inherit;cursor:pointer;background:none;border:none}button{padding:0}button:focus-visible,select:focus-visible,#window:focus-visible{outline:2px solid #3074ed;outline-offset:3px}header,.bar,.row,.controls,.meter,.choices{display:flex;align-items:center;gap:12px}header,.bar,.row{justify-content:space-between}header{padding:14px 5%;border-bottom:1px solid #ddd}header img{width:154px}header small,.mono,output{font:12px/1.4 Consolas,monospace;letter-spacing:.075em}.controls button,#close{width:43px;height:43px;border:1px solid #ccc;border-radius:50%;display:grid;place-items:center;transition:.2s}button svg{width:20px;display:block}#play,.controls button:hover,#close:hover{background:#111;color:white;border-color:#111}#play:hover{background:#444}\n#stage{max-width:1590px;margin:0 auto;container-type:inline-size}\nsection{margin:0 5%;padding:clamp(32px,5vw,83px) 0 38px}h2,h3,h3,p{margin:0}h2{font-size:clamp(34px,3.4cqw,55px);line-height:1.24;letter-spacing:-.055em}.kicker{font:20px/1 Display,sans-serif;letter-spacing:.02em;margin-bottom:14px}.row{align-items:end;margin-bottom:34px}\n#window{overflow:hidden;touch-action:pan-y pinch-zoom;cursor:grab;user-select:none;outline-offset:4px}#window.grab{cursor:grabbing}#track{display:flex;gap:var(--gap);will-change:transform}article{width:var(--cw);flex-shrink:0;container-type:inline-size}article a{width:100%;text-align:left;display:flex;flex-direction:column;align-items:flex-start;cursor:inherit;height:100%;padding-bottom:6px}\n.cover{grid-template-columns:minmax(0,1fr);display:grid;place-items:center;width:100%;aspect-ratio:var(--ratio,16/9);position:relative;isolation:isolate;background:#f1f1ef;border-radius:12px;overflow:hidden;color:#111}.night{background:#111;color:white}.cover img{width:86%;min-width:0;transition:transform .42s;pointer-events:none;transform:translateY(-5%)}.night img{filter:invert(1)}.cover>svg{width:100%;height:100%;position:absolute;inset:0;z-index:-1}.cover .mono{position:absolute;top:8%;left:6%;font-size:clamp(10px,3.2cqw,13px)}.cover .tag{position:absolute;right:6%;top:8%;font-size:11px;letter-spacing:.09em}\narticle h3{font-size:clamp(22px,6.5cqw,32px);letter-spacing:-.04em;margin:19px 0 8px}article p{color:#606060;font-size:clamp(14px,4cqw,17px);margin-bottom:21px;line-height:1.85;max-width:95%}.go{margin-top:auto;font-weight:bold;display:flex;align-items:center;gap:10px;cursor:pointer}.go svg{width:18px;transition:.25s}article a:focus-visible{outline-offset:-2px}\n@media(hover:hover){article a:hover img{transform:translateY(-5%) scale(1.03)}article a:hover .go svg{transform:translate(3px,-3px)}}\n.meter{margin-top:32px;gap:22px}.rail{display:flex;flex:1;gap:4px}.rail button{flex:1;height:26px;position:relative}.rail button:before,.rail i{content:'';display:block;position:absolute;top:12px;height:2px;width:100%;background:#dedede}.rail i{transform-origin:left;background:black;transform:scaleX(0)}.rail button:hover:before{background:#979797}.meter span{color:#777;font-size:13px}\n@container(max-width:680px){section{margin:0 5%;padding:34px 0 22px}.row{gap:6px;margin-bottom:22px}h2{font-size:clamp(19px,5.9cqw,34px)}.kicker{font-size:15px;margin-bottom:8px}.controls{gap:5px}.controls button{width:clamp(30px,8.6cqw,43px);height:clamp(30px,8.6cqw,43px)}.controls svg{width:16px}.meter{margin-top:16px;gap:12px}.meter span{display:none}article h3{margin-top:14px}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n:host{display:block}a{color:inherit;text-decoration:none}#stage{width:100%}section{margin:0;padding:0}.row{margin-bottom:32px}h2{font-size:clamp(32px,3vw,54px)}.kicker{font-size:16px;color:#666}article a:hover{cursor:pointer}article a{user-select:none;-webkit-user-drag:none}#window.grab *{cursor:grabbing}.meter{margin-top:24px}@container(max-width:680px){section{padding:0;margin:0}h2{font-size:clamp(17px,6.2cqw,34px)}.row{margin-bottom:20px}.kicker{font-size:14px}}</style><div id=\"stage\"><section aria-label=\"栏目展廊\" aria-roledescription=\"轮播\"><div class=\"row\"><div><div class=\"kicker\">MEDIA</div><h2><a href=\"__MEDIA__\">晓渡智科 丰渡篇篇</a></h2></div><div class=\"controls\"><button id=\"prev\" aria-label=\"上一项\"></button><button id=\"play\"></button><button id=\"next\" aria-label=\"下一项\"></button></div></div>\n<div id=\"window\" tabindex=\"0\" aria-label=\"左右滑动或按方向键切换，空格控制播放\"><div id=\"track\"></div></div>\n<div class=\"meter\"><output></output><div class=\"rail\"></div><span>拖动或按 ← → 切换</span></div></section></div>\n".replace('__MEDIA__',prefix+'brand/media/');
const data=[["STUDIO","人物访谈","与一线从业者坐下来，聊工作里那些难以说清、又绕不开的问题。","了解人物访谈","brand/media/#studio","assets/v21/studio.svg"],["FORGE X","公开构建","从一句需求到一个能用的原型，跟着我们看产品如何一步步做出来。","了解公开构建","brand/media/#forge","assets/v21/forge.svg"],["QUESTION","晓渡@闻道","把生活里的难题交给 AI 一起推敲，看看哪些回答经得起追问。","浏览十季问题","brand/media/question/","assets/v21/QUESTION.svg"],["LANGUAGE","晓渡@语言习得","和 AI 练一句英语或日语，换个生活场景，再试着说出来。","练习一次邀约","brand/media/#language","assets/v21/LANGUAGE.svg"],["MUSIC","晓渡@知音","把身边的声音写进音乐，聊聊同一段旋律唤起的不同记忆。","从声音开始","brand/media/#music","assets/v21/MUSIC.svg"],["DAY","AI 共学日","带着工作中的一道难题，和同伴一起拆解、动手练习，交换各自的做法。","了解日间共学","business/education/#day","assets/v21/DAY.svg"],["NIGHT","AI 共学夜","周六晚上，用一场共学做出一份作品，带走下次还能用的方法。","查看共学课程","brand/night/","assets/v21/NIGHT.svg"],["GAME","晓渡智科 GAME","通过桌游、规则学习与策略探索，创造跨代际交流、共同思考与协作的机会。","探索 GAME","products/wangnian/#game","assets/v21/GAME.svg"]];
for(const row of data){row[4]=prefix+row[4];row[5]=prefix+row[5]}
const $=s=>root.querySelector(s),el=id=>root.getElementById(id),win=el('window'),track=el('track'),stage=el('stage'),play=el('play'),rail=$('.rail'),val=k=>({ratio:'16/9',wait:5,speed:650,ease:'cubic-bezier(.22,.68,.2,1)'})[k];
let inView=false;
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="'+d+'"/></svg>';
el('prev').innerHTML=icon('M20 12H4m7-7-7 7 7 7');el('next').innerHTML=icon('M4 12h16m-7-7 7 7-7 7');
const pad=i=>String(i).padStart(2,'0'), kind=i=>i===7?'产品模块':i<3?'内容栏目':i<5?'训练营':'共学活动';
function art(i){
 let lines='';
 if(i===7){lines='<path d="M30 154h65l10 10v45H40l-10-10ZM121 170h65l10 10v45h-65l-10-10ZM213 154h65l10 10v45h-65l-10-10ZM305 170h65l10 10v45h-65l-10-10Z"/><path d="M190 170l10-10 10 10-10 10Z"/>'}else for(let j=0;j<26;j++){
 let y=205+j*2.6,k=j*3;
 let d=['M-8 '+y+' C115 '+(105+k)+' 190 '+(315-k)+' 410 '+(150+k),
 'M-10 '+(240+k)+' L135 '+(163+k)+' L254 '+(222+k)+' L410 '+(132+k),
 'M-8 '+(150+k)+' Q160 '+(310-k)+' 260 '+(201+k)+' T420 '+(175+k),
 'M-8 '+(182+k)+' C90 '+(280-k)+' 280 '+(90+k)+' 410 '+(232+k),
 'M-8 '+y+' Q40 '+(250-k)+' 90 '+y+' T185 '+y+' T285 '+y+' T410 '+y,
 'M-8 '+(224+k)+' Q200 '+(68+k)+' 408 '+(224+k),
 'M-8 '+(152+k)+' Q200 '+(265+k/2)+' 408 '+(154+k)][i];
 lines+='<path d="'+d+'"/>'}
 return '<div class="cover '+((i===7||i===6||i<5&&i%2)?'night':'')+'"><svg viewBox="0 0 400 225" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".7" opacity=".55" aria-hidden="true">'+lines+'</svg><span class="mono">'+pad(i+1)+'</span><span class="tag">'+kind(i)+'</span><img draggable="false" src="'+data[i][5]+'" alt="晓渡智科 '+data[i][0]+'"></div>'}
const covers=data.map((_,i)=>art(i));
let n=data.length,pos=0,step=0,shown=3.2,anim=null,drag=null,hover=false,focused=false,t=0,last=performance.now(),blockClick=0,queued=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let auto=!reduced.matches;
const mod=i=>(i%n+n)%n,move=x=>track.style.transform='translate3d('+x+'px,0,0)';
function syncControls(){
 const label=auto?'暂停自动轮播':'开始自动轮播';
 play.title=label;play.setAttribute('aria-label',label);
 play.innerHTML=icon(auto?'M9 5v14M15 5v14':'M7 4L19 12 7 20Z');
}
function paint(){
 const active=root.activeElement,keep=track.contains(active)&&focused;
 track.innerHTML=Array.from({length:n+2},(_,k)=>{
 const i=mod(pos+k-1),item=data[i],visible=k>=1&&k<=Math.floor(shown);
 return '<article '+(k===0||k>Math.ceil(shown)?'inert':'')+'><a draggable="false" href="'+item[4]+'" data-idx="'+i+'" tabindex="'+(visible?0:-1)+'">'+covers[i]+'<h3>'+item[1]+'</h3><p>'+item[2]+'</p><span class="go">'+item[3]+icon('M5 19 19 5M5 5h14v14')+'</span></a></article>'
 }).join('');
 move(-step);$('output').textContent=pad(pos+1)+' / '+pad(n);
 if(rail.children.length!==n)rail.innerHTML=data.slice(0,n).map((d,i)=>'<button aria-label="切换到'+d[1]+'" data-to="'+i+'"><i></i></button>').join('');
 [...rail.children].forEach((b,i)=>{b.setAttribute('aria-current',i===pos?'true':'false');b.firstChild.style.transform='scaleX('+(i===pos&&!auto?1:0)+')'});
 if(keep)win.focus({preventScroll:true});syncControls()
}
function resize(){
 if(anim){anim.onfinish=null;anim.cancel();anim=null}drag=null;queued=0;win.classList.remove('grab');
 n=data.length;pos=mod(pos);let w=stage.clientWidth;
 shown=w<=680?1.12:w<=990?2.2:n>=4?3.2:2.6;
 let gap=w<=680?14:w<=990?18:24;
 step=(win.clientWidth+gap)/shown;
 win.style.setProperty('--gap',gap+'px');win.style.setProperty('--cw',(step-gap)+'px');
 stage.style.setProperty('--ratio',val('ratio'));t=0;paint()
}
function go(delta,offset=0){
 if(drag)return;
 if(anim){queued=delta;return}
 t=0;let end=-step*(1+delta),duration=val('ease')==='none'||reduced.matches?0:+val('speed');
 const finish=()=>{pos=mod(pos+delta);anim=null;paint();if(queued){let d=queued;queued=0;go(d)}};
 if(!duration){finish();return}
 anim=track.animate([{transform:'translate3d('+(-step+offset)+'px,0,0)'},{transform:'translate3d('+end+'px,0,0)'}],{duration:duration*(delta?1:.5),easing:val('ease')});
 anim.onfinish=finish;
}
function tick(now){
 if(auto&&!hover&&!focused&&!document.hidden&&inView&&!drag&&!anim){
 t+=Math.min(now-last,100);const f=t/(1000*val('wait'));rail.children[pos].firstChild.style.transform='scaleX('+Math.min(1,f)+')';if(f>=1)go(1)
 }last=now;requestAnimationFrame(tick)
}
el('prev').onclick=()=>go(-1);el('next').onclick=()=>go(1);
play.onclick=()=>{auto=!auto;t=0;rail.children[pos].firstChild.style.transform='scaleX('+(auto?0:1)+')';syncControls()};
rail.onclick=e=>{let b=e.target.closest('button');if(!b||anim)return;let d=mod(+b.dataset.to-pos);if(d){let dir=d>n/2?-1:1;if(Math.min(d,n-d)>1){pos=+b.dataset.to;t=0;paint();return}go(dir)}};
win.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;syncControls()}};
win.onpointerleave=()=>{hover=false;syncControls()};
root.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');syncControls()});root.addEventListener('focusout',()=>{focused=false;syncControls()});
win.onpointerdown=e=>{focused=false;if(anim||e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:0,start:performance.now()};syncControls()};
win.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;if(!drag.offset&&Math.abs(dx)<7)return;
 if(!drag.offset&&Math.abs(e.clientY-drag.y)>Math.abs(dx)){drag=null;syncControls();return}
 win.setPointerCapture(e.pointerId);win.classList.add('grab');drag.offset=Math.max(-step,Math.min(step,dx));move(-step+drag.offset)
};
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 const x=drag.offset,dt=performance.now()-drag.start;drag=null;win.classList.remove('grab');syncControls();
 if(x){blockClick=performance.now()+240;go(e.type==='pointerup'&&(Math.abs(x)>.18*step||Math.abs(x)>24&&dt<240)?-Math.sign(x):0,x)}
}
win.onpointerup=win.onpointercancel=win.onlostpointercapture=release;
win.addEventListener('pointerleave',e=>{if(drag&&!drag.offset)release(e)});
let wheelEnd=0;win.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>2){e.preventDefault();let now=performance.now();if(now>wheelEnd&&!anim)go(Math.sign(e.deltaX));wheelEnd=now+230}},{passive:false});

track.onclick=e=>{if(anim||performance.now()<blockClick)e.preventDefault()};
root.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play.click()}});
reduced.onchange=()=>{auto=!reduced.matches;resize()};
let width=0;
new ResizeObserver(()=>{if(width!==win.clientWidth){width=win.clientWidth;resize()}}).observe(win);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;syncControls()},{threshold:.15}).observe(host);
resize();requestAnimationFrame(tick);
})();