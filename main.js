(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);
const range=(p,a,b)=>clamp((p-a)/(b-a));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#yr').textContent=new Date().getFullYear();

/* nav + cursor glow */
const nav=$('#nav');
const cur=$('.cursor');
addEventListener('mousemove',e=>{cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true});

/* HERO scroll camera */
const hero=$('.hero'),A=$('.hero-a'),B=$('.hero-b'),t1=$('.hero-tag-1'),t2=$('.hero-tag-2'),
 words=$$('.hero-title .word'),hm=$('.hero-copy .micro'),hb=$('.hero-bottom'),hint=$('.scroll-hint');
function heroFrame(){
  const r=hero.getBoundingClientRect(),total=hero.offsetHeight-innerHeight;
  const p=clamp(-r.top/total);
  // shot A: push in
  const a=ease(range(p,0,.5));
  A.style.transform=`scale(${1+a*1.15}) translate(${-a*3}%,${-a*1}%)`;
  A.style.opacity=1-range(p,.38,.55);
  A.style.filter=`brightness(${.75+a*.2}) blur(${range(p,.4,.55)*6}px)`;
  // shot B: macro
  const b=range(p,.4,1);
  B.style.opacity=range(p,.4,.56);
  B.style.transform=`scale(${1.35-ease(b)*.3})`;
  B.style.filter=`blur(${(1-range(p,.4,.56))*8}px) brightness(.8)`;
  // tags
  const tg=(el,s,e)=>{const k=range(p,s,e);const v=k<.5?k*2:2-k*2;el.style.opacity=v;el.style.transform=`translateY(${(1-k)*40-20}px)`};
  tg(t1,.05,.32);tg(t2,.2,.45);
  hint.style.opacity=1-range(p,0,.06);
  // headline
  words.forEach((w,i)=>{const k=ease(range(p,.55+i*.06,.75+i*.06));w.style.transform=`translateY(${(1-k)*110}%)`;w.style.opacity=k});
  const k2=ease(range(p,.72,.88));
  [hm,hb].forEach(el=>{el.style.opacity=k2;el.style.transform=`translateY(${(1-k2)*20}px)`});
}

/* bento parallax */
const bimgs=$$('.b img');
function parallax(){
  bimgs.forEach(img=>{const r=img.parentElement.getBoundingClientRect();const c=(r.top+r.height/2-innerHeight/2)/innerHeight;img.style.transform=`translateY(${-8+c*-10}%)`});
}
/* outro 3D text */
const outro=$('#outro'),o1=$('.o1'),o2=$('.o2');
function outroFrame(){
  const r=outro.getBoundingClientRect();const p=clamp(1-(r.top+r.height*.3)/innerHeight);
  const k=ease(p);
  o1.style.transform=`translateZ(${(1-k)*-500}px) rotateX(${(1-k)*35}deg)`;o1.style.opacity=k;
  const k2=ease(clamp(p*1.25-.2));
  o2.style.transform=`translateZ(${(1-k2)*-500}px) rotateX(${(1-k2)*35}deg)`;o2.style.opacity=k2;
}
let ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{nav.classList.toggle('scrolled',scrollY>40);if(!reduce){heroFrame();parallax();outroFrame()}ticking=false})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
if(reduce){words.forEach(w=>{w.style.transform='none';w.style.opacity=1});[hm,hb].forEach(e=>{e.style.opacity=1;e.style.transform='none'})}
onScroll();

/* reveals + counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);
  $$('[data-count]',e.target).forEach(countUp)}}),{threshold:.18});
$$('.reveal,.b').forEach((el,i)=>{if(el.classList.contains('b'))el.style.transitionDelay=(i%6)*.08+'s';io.observe(el)});
function countUp(el){const to=+el.dataset.count,t0=performance.now();(function f(t){const k=ease(clamp((t-t0)/1400));el.textContent=Math.round(to*k);if(k<1)requestAnimationFrame(f)})(t0)}

/* magnetic buttons */
if(matchMedia('(hover:hover)').matches)$$('.magnetic').forEach(b=>{
  b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});
  b.addEventListener('mouseleave',()=>b.style.transform='');
});
/* console tilt */
$$('.tilt').forEach(c=>{c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg)`});c.addEventListener('mouseleave',()=>c.style.transform='')});

/* LIVE CLOCK (America/New_York, Mon-Sat 8-5) */
const led=$('#led'),ampm=$('#ampm'),st=$('#status'),prog=$('#dayprog'),bays=$$('.bay-s');
function tick(){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true,weekday:'short'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
  const h24=+new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'}).format(new Date());
  const min=+parts.minute;
  led.innerHTML=`${parts.hour.padStart(2,'0')}<span class="colon">:</span>${parts.minute}<small id="ampm">${parts.dayPeriod}</small>`;
  const open=parts.weekday!=='Sun'&&h24>=8&&h24<17;
  st.textContent=open?'OPEN':'CLOSED';st.className='status '+(open?'open':'closed');
  const frac=clamp(((h24*60+min)-480)/540);prog.style.width=(open?frac*100:(h24>=17?100:0))+'%';
  bays.forEach(b=>{b.textContent=open?'● ON THE JOB':'○ OFF · BOOKING';b.className='bay-s '+(open?'on':'off')});
}
tick();setInterval(tick,1000*15);

/* RECEIPT stamps */
const picked=new Set();
const rl=$$('#rlist li'),selName=$('#sel-name'),selCount=$('#sel-count'),rItems=$('#r-items'),rec=$('#receipt');
let shown=0;
function roll(to){const from=shown,t0=performance.now();(function f(t){const k=ease(clamp((t-t0)/500));const v=Math.round(from+(to-from)*k);selCount.textContent=String(v).padStart(2,'0');if(k<1)requestAnimationFrame(f);else shown=to})(t0)}
function renderReceipt(){
  rl.forEach(li=>{const on=picked.has(li.dataset.s);if(on&&!li.classList.contains('sel')){li.classList.add('sel');const s=document.createElement('i');s.className='stamp';s.textContent='SELECTED';li.appendChild(s)}else if(!on&&li.classList.contains('sel')){li.classList.remove('sel');li.querySelector('.stamp')?.remove()}});
  const arr=[...picked];selName.textContent=arr.length?arr.join(' + ').toUpperCase():'NOTHING YET';rItems.textContent=arr.length;roll(arr.length);
}
rl.forEach(li=>li.addEventListener('click',()=>{const s=li.dataset.s;picked.has(s)?picked.delete(s):picked.add(s);rec.classList.remove('shake');void rec.offsetWidth;rec.classList.add('shake');renderReceipt();}));
$('#sel-cta').addEventListener('click',()=>prefill([...picked]));

/* 3D COVERFLOW */
const cards=$$('.card'),dots=$('#dots'),nv=$('#nowviewing');let idx=1;
cards.forEach((_,i)=>{const d=document.createElement('button');d.setAttribute('aria-label','Show '+cards[i].dataset.name);d.onclick=()=>go(i);dots.appendChild(d)});
function go(i){idx=(i+cards.length)%cards.length;
  cards.forEach((c,j)=>{let o=j-idx;if(o>cards.length/2)o-=cards.length;if(o<-cards.length/2)o+=cards.length;const a=Math.abs(o);
    c.style.transform=`translateX(${o*62}%) translateZ(${-a*180}px) rotateY(${-o*28}deg) scale(${a?0.86:1.04})`;
    c.style.opacity=a>2?0:1;c.style.filter=a?`brightness(${.45-a*.08}) saturate(.6)`:'none';c.style.zIndex=10-a;c.classList.toggle('active',!a)});
  $$('button',dots).forEach((d,j)=>d.classList.toggle('on',j===idx));nv.textContent=cards[idx].dataset.name}
$('#prev').onclick=()=>go(idx-1);$('#next').onclick=()=>go(idx+1);
cards.forEach((c,j)=>c.addEventListener('click',e=>{if(j!==idx){e.preventDefault();go(j)}}));
const flow=$('#flow');let sx=null;
flow.addEventListener('pointerdown',e=>{sx=e.clientX});
addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;if(Math.abs(dx)>40)go(idx+(dx<0?1:-1));sx=null});
let auto=setInterval(()=>go(idx+1),4500);flow.addEventListener('pointerenter',()=>clearInterval(auto));
go(1);
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>prefill([a.dataset.pick])));

/* BOOKING WIZARD */
const data={service:new Set(),property:null,day:null,time:null};
const track=$('#wztrack'),steps=$$('#steps span'),back=$('#back'),cont=$('#cont'),err=$('#wzerr');let step=0;
$$('.opts').forEach(g=>{const key=g.dataset.key,multi=g.dataset.multi;$$('.opt',g).forEach(o=>o.addEventListener('click',()=>{
  if(multi){data[key].has(o.dataset.v)?data[key].delete(o.dataset.v):data[key].add(o.dataset.v);o.classList.toggle('on')}
  else{$$('.opt',g).forEach(x=>x.classList.remove('on'));o.classList.add('on');data[key]=o.dataset.v}err.textContent=''}))});
// days: next 12 Mon-Sat
const daysEl=$('#days');let d=new Date();d.setDate(d.getDate()+1);let n=0;
while(n<12){if(d.getDay()!==0){const b=document.createElement('button');b.className='day';const lab=d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
 b.innerHTML=`<small>${d.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase()}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}</small>`;
 b.onclick=()=>{$$('.day').forEach(x=>x.classList.remove('on'));b.classList.add('on');data.day=lab;err.textContent=''};daysEl.appendChild(b);n++}d.setDate(d.getDate()+1)}
function val(id){return $(id).value.trim()}
function check(){
  if(step===0&&!data.service.size)return'Pick at least one service';
  if(step===1&&!data.property)return'Pick your property type';
  if(step===2&&(!data.day||!data.time))return'Pick a day and a time window';
  if(step===3&&(!val('#f-name')||val('#f-phone').replace(/\D/g,'').length<10))return'Name and a 10-digit phone, please';
  return'';
}
function summary(){
  const rows=[['Service',[...data.service].join(', ')],['Property',data.property],['Preferred',data.day+' · '+data.time],['Name',val('#f-name')],['Phone',val('#f-phone')],['Address',val('#f-addr')||'—'],['Notes',val('#f-notes')||'—']];
  $('#summary').innerHTML='<b>QUOTE REQUEST</b>'+rows.map(r=>`<div class="row"><span>${r[0].toUpperCase()}</span><span>${String(r[1]).replace(/</g,'&lt;')}</span></div>`).join('');return rows}
function show(){track.style.transform=`translateX(${-step*100}%)`;steps.forEach((s,i)=>{s.classList.toggle('on',i===step);s.classList.toggle('done',i<step)});
  back.style.visibility=step?'visible':'hidden';cont.textContent=step===4?'Send Request ✓':'Continue →';if(step===4)summary()}
cont.onclick=()=>{const e=check();if(e){err.textContent=e;return}
  if(step<4){step++;show();return}
  const rows=summary();const body=rows.map(r=>r[0]+': '+r[1]).join('\n')+'\n\nSent from northsidesoftwash website';
  location.href=`mailto:Northsidesoftwash1@gmail.com?subject=${encodeURIComponent('Quote request: '+[...data.service].join(', '))}&body=${encodeURIComponent(body)}`;
  err.style.color='#5dff95';err.textContent='Opening your email app… or call 706-200-6001';};
back.onclick=()=>{if(step>0){step--;show();err.textContent=''}};
function prefill(list){if(!list.length)return;const map={'Driveway & Sidewalks':'Pressure Washing','Patio & Deck':'Pressure Washing','Fence Wash':'Pressure Washing'};
  list.map(s=>map[s]||s).forEach(v=>{const o=$(`.opts[data-key="service"] .opt[data-v="${v}"]`);if(o&&!data.service.has(v)){data.service.add(v);o.classList.add('on')}});step=0;show()}
show();
})();
