let gold = parseInt(localStorage.getItem('gold')) || 5000;
let credits = parseInt(localStorage.getItem('credits')) || 150000;
let inv = JSON.parse(localStorage.getItem('inv') || '[]');
let charms = parseInt(localStorage.getItem('charms')) || 0;
let opened = parseInt(localStorage.getItem('opened')) || 0;
let globeOwned = parseInt(localStorage.getItem('globeOwned')) || 1;
let level = opened >= 10 ? 2 : 1;
const tanksI = [{name:"Vickers Mk.3 X",chance:2,comp:7500},{name:"M60 X",chance:2.5,comp:7500},{name:"Concept 1B X",chance:2.5,comp:7500},{name:"Объект 260 X",chance:2.5,comp:7500},{name:"Strv K X",chance:2.5,comp:7500}];
const tanksII = [{name:"МС-11 X",chance:0,comp:15000},{name:"Super Conqueror X",chance:4.07,comp:7500},{name:"M60 X",chance:4.07,comp:7500},{name:"XM57 X",chance:4.07,comp:7500}];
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
  if(inv.length==0) invEl.innerHTML='<p style="opacity:.5;text-align:center;grid-column:1/3;padding:20px">Пусто — открой Снежный Шар!</p>';
  else {
   let html='';
   for(let i=0;i<inv.length;i++){ html+='<div class="inv-item"><b>'+inv[i].name+'</b><small>'+inv[i].type+'</small><button type="button" onclick="sell('+i+')">Продать '+Math.floor(inv[i].comp/2)+' 💰</button></div>'; }
   invEl.innerHTML=html;
  }
 }
}
window.buy=function(type){
 if(type=='craft'){
  if(credits<25000) return alert('Не хватает кредитов!');
  credits-=25000;
  let drop=Math.random()*100 < (2+Math.min(opened*0.03,1.5));
  if(drop){ globeOwned++; alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!'); } else { inv.push({name:'Бустер x3',type:'Расходник',comp:500}); alert('Выпал Бустер x3'); }
 }
 if(type=='golden'){
  if(gold<750) return alert('Не хватает золота!');
  gold-=750;
  if(Math.random()<0.10){ globeOwned++; alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!'); } else { inv.push({name:'Премиум день',type:'Бонус',comp:750}); alert('Выпал Премиум день'); }
 }
 if(type=='fest'){
  if(gold<1250) return alert('Не хватает золота!');
  gold-=1250;
  if(Math.random()<0.04){ globeOwned++; alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!'); } else { inv.push({name:'Камуфляж Легендарный',type:'Внешний вид',comp:1000}); alert('Выпал Камуфляж'); }
 }
 save();
}
window.buyGlobe=function(){ if(gold<2500) return alert('Не хватает золота!'); gold-=2500; globeOwned++; save(); alert('Купил Снежный Шар!'); }
window.shake=function(){
 const g=document.getElementById('snowGlobe'); if(!g) return;
 g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
 const t=document.getElementById('tankInGlobe'); if(t){ t.style.transform='translate(-50%,-50%) scale(1.15)'; setTimeout(()=>t.style.transform='translate(-50%,-50%) scale(1)',700); }
 if(navigator.vibrate) navigator.vibrate(80);
 const s=document.getElementById('snow'); if(s){ s.textContent='❄️ ❄️ ❄️ ❄️'; s.style.opacity='1'; setTimeout(function(){s.textContent='';},750); }
}
window.openGlobe=function(){
 if(globeOwned<=0) return alert('Нет шаров! Купи в магазине');
 globeOwned--; opened++; level = opened>=10?2:1;
 let pool = level==1? tanksI : JSON.parse(JSON.stringify(tanksII));
 let chanceMS=1; if(opened<4) chanceMS=1; else if(opened<7) chanceMS=3; else if(opened<10) chanceMS=5; else if(opened<13) chanceMS=7.5; else chanceMS=10;
 if(level==2) pool[0].chance=chanceMS;
 let r=Math.random()*100, acc=0, win=pool[pool.length-1];
 for(let t of pool){ acc+=t.chance; if(r<acc){ win=t; break; } }
 let isDup=false; for(let i=0;i<inv.length;i++) if(inv[i].name==win.name) isDup=true;
 charms++;
 if(charms>=10){ win={name:"Vickers Mk.3 X (ГАРАНТ)",comp:7500}; charms=0; alert('⭐ 10 ТАЛИСМАНОВ! ГАРАНТИРОВАННЫЙ ТАНК!'); }
 inv.push({name:win.name, type:'Танк '+level+' ур.', comp:win.comp});
 if(isDup){ gold+=win.comp; alert('Дубликат! +'+win.comp+' золота компенсации'); }
 const res=document.getElementById('result');
 if(res) res.innerHTML='<div style="background:linear-gradient(90deg,#ffcc00,#ff9900);color:#000;padding:16px;border-radius:16px;margin-top:16px;text-align:center;box-shadow:0 6px 18px rgba(255,204,0,.5)"><h3 style="margin:0;font-family:Russo One">🎉 '+win.name+'!</h3><p style="margin:6px 0 0;font-weight:700">Компенсация дубликата: '+win.comp+' золота</p></div>';
 save();
 shake();
}
window.sell=function(i){
 let it=inv[i]; let price=Math.floor(it.comp/2);
 if(confirm('Продать '+it.name+' за '+price+' золота?')){ inv.splice(i,1); gold+=price; if(it.type.indexOf('Танк')!==-1) credits+=150000; save(); }
}
window.clearInv=function(){ if(confirm('Очистить инвентарь?')){ inv=[]; save(); } }
document.addEventListener('DOMContentLoaded', function(){
 updateUI();
 document.querySelectorAll('.tab-btn').forEach(function(btn){
  btn.addEventListener('click', function(){
   const id=this.getAttribute('data-tab');
   document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active')});
   const target=document.getElementById(id); if(target) target.classList.add('active');
   document.querySelectorAll('.tab-btn').forEach(function(b){b.classList.remove('active')});
   this.classList.add('active');
  });
 });
});
setTimeout(updateUI, 80);