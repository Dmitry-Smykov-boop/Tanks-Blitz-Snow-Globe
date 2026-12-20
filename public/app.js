let gold=parseInt(localStorage.getItem('gold'))||5000;
let credits=parseInt(localStorage.getItem('credits'))||150000;
let inv=JSON.parse(localStorage.getItem('inv')||'[]');
let charms=parseInt(localStorage.getItem('charms'))||0;
let opened=parseInt(localStorage.getItem('opened'))||0;
let globeOwned=parseInt(localStorage.getItem('globeOwned'))||1;
let level=opened>=10?2:1;
const tanksI=[{name:"Vickers Mk.3 X",chance:2,comp:7500},{name:"M60 X",chance:2.5,comp:7500},{name:"Concept 1B X",chance:2.5,comp:7500},{name:"Объект 260 X",chance:2.5,comp:7500},{name:"Strv K X",chance:2.5,comp:7500}];
const tanksII=[{name:"МС-11 X",chance:0,comp:15000},{name:"Super Conqueror X",chance:4.07,comp:7500},{name:"M60 X",chance:4.07,comp:7500},{name:"XM57 X",chance:4.07,comp:7500}];
let particles=[], canvas, ctx, animFrame, overlayTimer=null;

function save(){localStorage.setItem('gold',gold);localStorage.setItem('credits',credits);localStorage.setItem('inv',JSON.stringify(inv));localStorage.setItem('charms',charms);localStorage.setItem('opened',opened);localStorage.setItem('globeOwned',globeOwned);updateUI();}
function updateUI(){
 const g=document.getElementById('gold'); if(g) g.textContent=gold;
 const c=document.getElementById('credits'); if(c) c.textContent=credits.toLocaleString('ru-RU');
 const lvl=document.getElementById('globeLvl'); if(lvl) lvl.textContent=level;
 const lvl2=document.getElementById('lvl2'); if(lvl2) lvl2.textContent=level;
 const op=document.getElementById('globeOpened'); if(op) op.textContent=opened;
 const own=document.getElementById('globeOwn'); if(own) own.textContent=globeOwned;
 const own2=document.getElementById('globeOwn2'); if(own2) own2.textContent=globeOwned;
 const cnt=document.getElementById('invCount'); if(cnt) cnt.textContent=inv.length;
 const ch=document.getElementById('charms'); if(ch) ch.textContent=charms;
 const bar=document.getElementById('charmBar'); if(bar) bar.style.width=(charms*10)+'%';
 let chance=1; if(level==2){ if(opened<4) chance=1; else if(opened<7) chance=3; else if(opened<10) chance=5; else if(opened<13) chance=7.5; else chance=10; }
 const chEl=document.getElementById('chance'); if(chEl) chEl.textContent=chance+'%';
 const invEl=document.getElementById('inventory');
 if(invEl){
  if(inv.length==0) invEl.innerHTML='<p style="opacity:.5;text-align:center;grid-column:1/3;padding:20px">Пусто — открой контейнер или шар!</p>';
  else { let html=''; for(let i=0;i<inv.length;i++){ html+='<div class="inv-item"><b>'+inv[i].name+'</b><small>'+inv[i].type+'</small><button type="button" onclick="sell('+i+')">Продать '+Math.floor(inv[i].comp/2)+' 💰</button></div>'; } invEl.innerHTML=html; }
 }
}
// CANVAS СНЕГ
function initSnow(){
 canvas=document.getElementById('snowCanvas'); if(!canvas) return;
 ctx=canvas.getContext('2d');
 const dpr=window.devicePixelRatio||1;
 function resize(){ const r=canvas.getBoundingClientRect(); canvas.width=r.width*dpr; canvas.height=r.height*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
 resize(); window.addEventListener('resize',resize);
 particles=[];
 for(let i=0;i<85;i++) particles.push({x:Math.random()*360,y:Math.random()*280,r:Math.random()*2+1.2,vx:(Math.random()-0.5)*0.6,vy:Math.random()*1.2+0.4,a:Math.random()*0.5+0.5,sw:Math.random()*Math.PI*2});
 function loop(){
  ctx.clearRect(0,0,360,280);
  for(let p of particles){
    p.x+=p.vx+Math.sin(Date.now()*0.001+p.sw)*0.3;
    p.y+=p.vy;
    if(p.y>285){ p.y=-8; p.x=Math.random()*360; }
    if(p.x<0) p.x=360; if(p.x>360) p.x=0;
    ctx.beginPath(); ctx.globalAlpha=p.a*0.9; ctx.fillStyle='#ffffff'; ctx.shadowColor='#aaddff'; ctx.shadowBlur=6; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur=0; ctx.globalAlpha=1;
  animFrame=requestAnimationFrame(loop);
 }
 loop();
}
function burstSnow(){
 for(let p of particles){ p.vy=Math.random()*3+1.5; p.vx=(Math.random()-0.5)*4; }
 setTimeout(()=>{ for(let p of particles){ p.vy=Math.random()*1.2+0.4; p.vx=(Math.random()-0.5)*0.6; } },900);
}
window.shake=function(){
 const g=document.getElementById('snowGlobe'); if(!g) return;
 g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
 const t=document.getElementById('tankInGlobe'); if(t){ t.style.transform='translate(-50%,-50%) scale(1.18)'; setTimeout(()=>t.style.transform='translate(-50%,-50%) scale(1)',700); }
 burstSnow();
 if(navigator.vibrate) navigator.vibrate(80);
 const s=document.getElementById('snowText'); if(s){ s.textContent='❄️ ❄️ ❄️ ❄️'; setTimeout(()=>s.textContent='',700); }
}
// ОВЕРЛЕЙ АНИМАЦИЯ
function showOverlay(type, reward){
 const overlay=document.getElementById('openingOverlay');
 const crate=document.getElementById('crate');
 const crateIcon=document.getElementById('crateIcon');
 const crateLid=document.getElementById('crateLid');
 const light=document.getElementById('light');
 const area=document.getElementById('rewardArea');
 const closeBtn=document.getElementById('closeOverlay');
 overlay.classList.remove('hidden');
 area.innerHTML='';
 crate.classList.remove('open','shaking');
 light.classList.remove('active');
 closeBtn.classList.add('hidden');
 // иконка
 let icon='📦', lid='📦';
 if(type==='golden'){ icon='🎁'; lid='🎁'; }
 if(type==='fest'){ icon='🎄'; lid='🎄'; }
 if(type==='globe'){ icon='🔮'; lid='🔮'; }
 crateIcon.textContent=icon; crateLid.textContent=lid;
 if(navigator.vibrate) navigator.vibrate([60,40,60]);
 crate.classList.add('shaking');
 // этапы
 clearTimeout(overlayTimer);
 overlayTimer=setTimeout(()=>{ crate.classList.add('open'); light.classList.add('active'); if(navigator.vibrate) navigator.vibrate(120); }, 950);
 overlayTimer=setTimeout(()=>{
   let html='';
   if(Array.isArray(reward)) reward.forEach(r=> html+=cardHtml(r));
   else html=cardHtml(reward);
   area.innerHTML=html;
   closeBtn.classList.remove('hidden');
 }, 1450);
 function cardHtml(r){
   let cls='reward-card';
   if(r.isGold) cls+=' gold';
   if(r.isRed) cls+=' red';
   return '<div class="'+cls+'"><b>'+r.name+'</b><small>'+(r.type||'')+'</small><div style="margin-top:6px;color:#ffcc00;font-weight:900;font-size:12px">+ '+r.comp+' компенсация</div></div>';
 }
 overlay.addEventListener('click', function skip(e){
   if(e.target.id==='closeOverlay') return;
   if(!closeBtn.classList.contains('hidden')) return;
   // пропуск
   clearTimeout(overlayTimer);
   crate.classList.add('open'); light.classList.add('active');
   let html=''; if(Array.isArray(reward)) reward.forEach(r=> html+=cardHtml(r)); else html=cardHtml(reward);
   area.innerHTML=html; closeBtn.classList.remove('hidden');
   overlay.removeEventListener('click', skip);
 }, {once:true});
}
window.closeOverlay=function(){ document.getElementById('openingOverlay').classList.add('hidden'); save(); }

window.buy=function(type){
 if(type==='craft'){
  if(credits<25000) return alert('Не хватает кредитов!');
  credits-=25000;
  let isSnow=Math.random()*100 < (2+Math.min(opened*0.03,1.5));
  let reward;
  if(isSnow){ globeOwned++; reward={name:'🎉 СНЕЖНЫЙ ШАР!', type:'Редкая награда • как в игре', comp:5026, isGold:true}; }
  else { reward={name:'Бустер x3', type:'Расходник', comp:500}; inv.push({name:reward.name,type:reward.type,comp:reward.comp}); }
  showOverlay('craft', reward);
  save(); return;
 }
 if(type==='golden'){
  if(gold<750) return alert('Не хватает золота!');
  gold-=750;
  let isSnow=Math.random()<0.10;
  let reward;
  if(isSnow){ globeOwned++; reward={name:'🎉 СНЕЖНЫЙ ШАР!', type:'10% шанс • Заветная коробка', comp:5026, isGold:true}; }
  else { reward={name:'Премиум день', type:'Бонус', comp:750}; inv.push({name:reward.name,type:reward.type,comp:reward.comp}); }
  showOverlay('golden', reward);
  save(); return;
 }
 if(type==='fest'){
  if(gold<1250) return alert('Не хватает золота!');
  gold-=1250;
  let isSnow=Math.random()<0.04;
  let reward;
  if(isSnow){ globeOwned++; reward={name:'🎉 СНЕЖНЫЙ ШАР!', type:'4% шанс • Фестивальный', comp:5026, isGold:true}; }
  else { reward={name:'Камуфляж Легендарный', type:'Внешний вид', comp:1000}; inv.push({name:reward.name,type:reward.type,comp:reward.comp}); }
  showOverlay('fest', reward);
  save(); return;
 }
}
window.buyGlobe=function(){ if(gold<2500) return alert('Не хватает золота!'); gold-=2500; globeOwned++; save(); alert('Купил Снежный Шар!'); }
window.openGlobe=function(){
 if(globeOwned<=0) return alert('Нет шаров! Купи в магазине');
 globeOwned--; opened++; level=opened>=10?2:1;
 let pool=level==1? tanksI : JSON.parse(JSON.stringify(tanksII));
 let chanceMS=1; if(opened<4) chanceMS=1; else if(opened<7) chanceMS=3; else if(opened<10) chanceMS=5; else if(opened<13) chanceMS=7.5; else chanceMS=10;
 if(level==2) pool[0].chance=chanceMS;
 let r=Math.random()*100, acc=0, win=pool[pool.length-1];
 for(let t of pool){ acc+=t.chance; if(r<acc){ win=t; break; } }
 let isDup=false; for(let i=0;i<inv.length;i++) if(inv[i].name==win.name) isDup=true;
 charms++;
 if(charms>=10){ win={name:"Vickers Mk.3 X (ГАРАНТ 10 талисманов)",comp:7500}; charms=0; }
 inv.push({name:win.name, type:'Танк '+level+' ур. • из шара', comp:win.comp});
 if(isDup){ gold+=win.comp; }
 let reward={name:'🎉 '+win.name, type:(isDup?'Дубликат +'+win.comp+' золота':'Новый танк')+' • Шар '+level+' ур.', comp:win.comp, isGold:true};
 if(win.name.includes('МС-11')) reward.isRed=true;
 showOverlay('globe', reward);
 document.getElementById('result').innerHTML='';
 save(); shake();
}
window.sell=function(i){ let it=inv[i]; let price=Math.floor(it.comp/2); if(confirm('Продать '+it.name+' за '+price+' золота?')){ inv.splice(i,1); gold+=price; if(it.type.indexOf('Танк')!==-1) credits+=150000; save(); } }
window.clearInv=function(){ if(confirm('Очистить инвентарь?')){ inv=[]; save(); } }
document.addEventListener('DOMContentLoaded', function(){
 updateUI(); initSnow();
 document.querySelectorAll('.tab-btn').forEach(function(btn){
  btn.addEventListener('click', function(){
   const id=this.getAttribute('data-tab');
   document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active')});
   const t=document.getElementById(id); if(t) t.classList.add('active');
   document.querySelectorAll('.tab-btn').forEach(function(b){b.classList.remove('active')});
   this.classList.add('active');
  });
 });
});
setTimeout(()=>{ updateUI(); if(!ctx) initSnow(); },120);