let gold = +localStorage.getItem('gold') || 5000
let credits = +localStorage.getItem('credits') || 150000
let inv = JSON.parse(localStorage.getItem('inv')||'[]')
let charms = +localStorage.getItem('charms')||0
let opened = +localStorage.getItem('opened')||0
let globeOwned = +localStorage.getItem('globeOwned')||1
let level = opened >=10 ? 2 : 1
const tanksI = [
 {name:"Vickers Mk.3 X", chance:2, comp:7500},
 {name:"M60 X", chance:2.5, comp:7500},
 {name:"Concept 1B X", chance:2.5, comp:7500},
 {name:"Объект 260 X", chance:2.5, comp:7500},
 {name:"Strv K X", chance:2.5, comp:7500},
]
const tanksII = [
 {name:"МС-11 X", chance:0, comp:15000},
 {name:"Super Conqueror X", chance:4.07, comp:7500},
 {name:"M60 X", chance:4.07, comp:7500},
 {name:"XM57 X", chance:4.07, comp:7500},
]
function save(){localStorage.setItem('gold',gold);localStorage.setItem('credits',credits);localStorage.setItem('inv',JSON.stringify(inv));localStorage.setItem('charms',charms);localStorage.setItem('opened',opened);localStorage.setItem('globeOwned',globeOwned);updateUI()}
function updateUI(){
 document.getElementById('gold').innerText=gold
 document.getElementById('credits').innerText=credits
 document.getElementById('charms').innerText=charms
 document.getElementById('globeLvl').innerText=level
 document.getElementById('globeOpened').innerText=opened
 document.getElementById('globeOwn').innerText=globeOwned
 document.getElementById('invCount').innerText=inv.length
 document.getElementById('lvl2').innerText=level
 let chance = level==2 ? (opened<4?1: opened<7?3: opened<10?5: opened<13?7.5:10) : 1
 document.getElementById('chance').innerText=chance+'%'
 document.getElementById('inventory').innerHTML=inv.map((it,i)=>`
  <div class="inv-item"><b>${it.name}</b><br><small>${it.type}</small><br>
  <button onclick="sell(${i})">Продать ${Math.floor(it.comp/2)}💰</button></div>`).join('')||'<p style="opacity:0.5;text-align:center;grid-column:1/3">Пусто - открой шар!</p>'
}
function tab(id){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.tabs button').forEach((b,i)=>b.classList.toggle('active', ['shop','globe','inv'][i]==id))}
function buy(type){
 if(type=='craft' && credits>=25000){credits-=25000; let drop=Math.random()*100 < (2+Math.min(opened*0.03,1.5)); if(drop){globeOwned++;alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!')} else {inv.push({name:'Бустер x3',type:'Расходник',comp:500});}}
 else if(type=='golden' && gold>=750){gold-=750; if(Math.random()<0.10){globeOwned++;alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!')} else {gold+=100; inv.push({name:'Премиум день',type:'Бонус',comp:750});}}
 else if(type=='fest' && gold>=1250){gold-=1250; if(Math.random()<0.04){globeOwned++;alert('🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!')} else {inv.push({name:'Камуфляж Легендарный',type:'Внешний вид',comp:1000});}}
 else if(credits<25000 || gold<750){alert('Не хватает валюты!')}
 save()
}
function buyGlobe(){if(gold>=2500){gold-=2500; globeOwned++; save()}else alert('Не хватает золота')}
function shake(){
 const g=document.getElementById('snowGlobe'); g.classList.remove('shake');void g.offsetWidth; g.classList.add('shake');
 if(navigator.vibrate) navigator.vibrate(80)
 document.getElementById('snow').innerText='❄️❄️❄️'; setTimeout(()=>document.getElementById('snow').innerText='',700)
}
function openGlobe(){
 if(globeOwned<=0) return alert('Нет шаров! Купи в магазине')
 globeOwned--; opened++; level = opened>=10?2:1
 let pool = level==1? tanksI : tanksII
 let chanceMS = opened<4?1: opened<7?3: opened<10?5: opened<13?7.5:10
 if(level==2) pool[0].chance = chanceMS
 let r=Math.random()*100, acc=0, win=pool[pool.length-1]
 for(let t of pool){acc+=t.chance; if(r<acc){win=t;break}}
 let isDup = inv.some(i=>i.name==win.name)
 charms++
 if(charms>=10){win={name:"Vickers Mk.3 X (ГАРАНТ 10 талисманов)",chance:100,comp:7500}; charms=0; alert('⭐ 10 ТАЛИСМАНОВ! ГАРАНТИРОВАННЫЙ ТАНК!')}
 inv.push({name:win.name, type:'Танк '+level+' ур.', comp:win.comp})
 if(isDup) {gold+= win.comp; alert(`Дубликат! Компенсация +${win.comp} золота`)}
 document.getElementById('result').innerHTML=`<div style="background:linear-gradient(90deg,#ffcc00,#ff9900);color:#000;padding:16px;border-radius:16px;margin-top:16px;text-align:center"><h3 style="margin:0">🎉 ${win.name}!</h3><p style="margin:6px 0 0">Компенсация дубликата: ${win.comp} золота</p></div>`
 save()
}
function sell(i){
 let it=inv[i]; let price=Math.floor(it.comp/2)
 if(confirm(`Продать ${it.name} за ${price} золота?`)){inv.splice(i,1); gold+=price; if(it.type.includes('Танк')) credits+=150000; save()}
}
updateUI()