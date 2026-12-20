import {useState,useEffect} from 'react'
import {Snowflake,ArrowLeft,Volume2,VolumeX,Plus,X,History,Rotate3D,Star,Shield,ChevronRight,Check} from 'lucide-react'
import Tank,{tanks} from './Tank'
import Case,{colors} from './Case'
import GlobeGame from './GlobeGame'
import snowUrl from './assets/snow.webp'

const types=['Редкий','Эпический','Легендарный','Снежный шар'],names=['Штурм','Фантом','Титан','Снежный шар'],prices=[100,250,500,750]
const palette=[...colors,'#87e4ff','#ffc054']
const fmt=(x:number)=>x.toLocaleString('ru-RU')
type Reward={bonus?:boolean,name:string,value:number,kind:string,index:number,tank?:number,chance:number}
function prizes(i:number,level=1):Reward[]{
 if(i===3)return [4,2,3].map((tank,k)=>({name:tanks[tank].name,value:1,kind:'tank',tank,chance:(level===1?[10,30,60]:[25,40,35])[k],index:i}))
 const m=[1,3,6][i],odds=[[10],[9,6],[8,7,5]][i]
 return [
 ...odds.map((chance,tank)=>({name:tanks[tank].name,value:1,kind:'tank',tank,chance,index:i})).reverse(),
 {name:'Кредиты',value:25000*m,kind:'silver',chance:50-odds.reduce((a,b)=>a+b,0),index:i},
 {name:'Кредиты',value:50000*m,kind:'silver',chance:30,index:i},
 {name:'Золото',value:100*m,kind:'gold',chance:15,index:i},
 {name:'Золото',value:250*m,kind:'gold',chance:5,index:i}]
}
function TankIcon(){return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 10l2-5h6l2 2h8v2h-8v1zM2 11h17l3 3H0z"/><rect x="2" y="16" width="18" height="4" rx="2" fill="none" stroke="currentColor" strokeWidth="2"/></svg>}
function Coin({kind='gold'}:{kind?:string}){return <i className={'coin '+kind}>{kind==='gold'?<Star fill="currentColor"/>:<Shield fill="currentColor"/>}</i>}
function tone(f:number,d=.15){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.35,c.currentTime+d);g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d);o.onended=()=>c.close()}catch{}}
export default function App(){
 const [i,select]=useState(3),[pics,setPics]=useState<string[]>([]),[modal,setModal]=useState(''),[open,opening]=useState(false),[sound,mute]=useState(true),[reset,rotate]=useState(0)
 const [view,inspect]=useState(0),[smash,setSmash]=useState(false),[promoMsg,setPromoMsg]=useState('')
 const [wallet,save]=useState<{snow?:number,promo?:boolean,garage?:number[],gold:number,silver:number,history:Reward[]}>(()=>JSON.parse(localStorage.getItem('arsenal1')||'null')||{gold:12450,silver:1250000,history:[]})
 useEffect(()=>{localStorage.setItem('arsenal1',JSON.stringify(wallet))},[wallet])
 function close(){setModal('');opening(false);setPromoMsg('')}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&modal)close()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[modal])
 const snow=i===3,count=wallet.snow??0,level=count>=10?2:1,featured=snow?4:i
 const title=snow?'Снежный шар '+(level===1?'I':'II'):'Контейнер «'+names[i]+'»'
 function unlock(){if(open)return;if(wallet.gold<prices[i])return setModal('balance');if(snow)setSmash(true);else{opening(true);rotate(reset+1)}if(sound)tone(115,.55);let roll=Math.random()*100;const reward=prizes(i,level).find(r=>(roll-=r.chance)<0)!;const garage=tanks.map((_,j)=>wallet.garage?.[j]??0);if(reward.tank!==undefined)garage[reward.tank]++;if(snow&&count===9){garage[4]++;reward.bonus=true}save({snow:count+Number(snow),garage,gold:wallet.gold-prices[i]+(reward.kind==='gold'?reward.value:0),silver:wallet.silver+(reward.kind==='silver'?reward.value:0),history:[reward,...wallet.history].slice(0,30)});if(!snow)setTimeout(()=>{setModal('prize');if(sound)tone(550,.6)},950)}
 const reward=wallet.history[0]
 const listing=modal==='list',catalog=listing||modal==='garage'
 const items:Reward[]=listing?prizes(i,level):tanks.map((t,tank)=>({name:t.name,tank,kind:'tank',chance:0,value:1,index:0}))
 const active=items.find((r,k)=>(r.tank??(k+3))===view)??items[0],tid=active.tank
 const specs=[[42,24,95],[70,57,75],[94,92,35],[78,64,80],[99,97,39]]
 return <main className={snow?'winter':''} style={{'--accent':palette[i]} as React.CSSProperties}>
 <div className="shadowcase"/><div className="dust">{Array.from({length:48},(_,k)=><b key={k} style={{left:`${(k*37)%101}%`,top:`${30+(k*19)%60}%`,animationDelay:`-${k*.67}s`}}/>)}</div>
 <div className={snow?"caseHidden":""}><Case selected={snow?2:i} open={open} reset={reset} thumbs={setPics}/></div>
 {snow&&<div className={'snowPrize '+(open?'burst':'')}><img src={snowUrl} alt="Снежный шар с зимним танком"/></div>}
 {open&&<div className="glow"/>}
 <div className={'ui '+(open?'hiddenUI':'')} inert={open||!!modal||smash}>
 <header><div className="brand"><svg viewBox="0 0 48 48" fill="currentColor"><path d="M2 5h44l-3 10H5zm4 14h11l2 9 5 4 5-4 2-9h11l-4 15-14 10-14-10z"/><path d="M21 19h6l-1 7-2 2-2-2z"/></svg>Контейнеры</div>
 <div className="funds"><span><Coin kind="silver"/>{fmt(wallet.silver)}</span><span><Coin/>{fmt(wallet.gold)}<button aria-label="Пополнить баланс" onClick={()=>setModal('balance')}><Plus size={18} strokeWidth={3}/></button></span></div><button className="sound" aria-label={sound?'Выключить звук':'Включить звук'} onClick={()=>{if(!sound)tone(400);mute(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button></header>
 <nav>{[3,0,1,2].map(j=><button key={j} aria-pressed={j===i} style={{'--c':palette[j]} as React.CSSProperties} onClick={()=>{select(j);rotate(reset+1);if(sound)tone(255+j*55)}}>{j===3?<img className="orbIcon" src={snowUrl} alt=""/>:pics[j]&&<img src={pics[j]} alt=""/>}<strong>{types[j]}</strong>{i===j&&<ChevronRight className="arrow"/>}</button>)}</nav>
 <aside><button className="highlight" onClick={()=>{inspect(featured);setModal('list')}}><img src={pics[featured+3]} alt=""/><b>{tanks[featured].tier} · {tanks[featured].name}</b>Содержимое</button><button onClick={()=>setModal('history')}><span><History/></span>История</button><button onClick={()=>{inspect(Math.max(0,wallet.garage?.findIndex(n=>n>0)??0));setModal('garage')}}><span><TankIcon/></span>Ангар</button></aside>
 {snow?<button className="progressSnow" onClick={()=>setModal('rules')}><Snowflake size={18}/> {count}{level===1?'/10':''} <span>Талисманы</span> <ChevronRight size={15}/></button>:<button className="rotate" title="Вращайте мышью или пальцем. Нажмите, чтобы сбросить ракурс" aria-label="Сбросить ракурс" onClick={()=>rotate(reset+1)}><Rotate3D/></button>}
 <footer><div className="rarity">{snow?'Танк VIII–X уровня':types[i]}</div><h1>{title}</h1><button className="cta" onClick={unlock}>Открыть <span><Coin/>{prices[i]}</span></button></footer>
 </div>
 {smash&&<GlobeGame onSound={hit=>{if(sound)tone(hit?140:900,hit?.2:.5)}} onDone={()=>{setSmash(false);setModal('prize');if(sound)tone(550,.6)}}/>}
 {catalog&&<div role="dialog" aria-modal="true" aria-label={listing?'Содержимое':'Ангар'} className="showroom">
  <header><button className="back" aria-label="Назад" onClick={close}><ArrowLeft/></button><div className="brand">{listing?title:'Мой ангар'}</div><div className="funds"><span><Coin kind="silver"/>{fmt(wallet.silver)}</span><span><Coin/>{fmt(wallet.gold)}</span></div></header>
  <div className="vehicle" key={view}>{tid!==undefined?<Tank id={tid}/>:<div className="money"><Coin kind={active.kind}/><Coin kind={active.kind}/><Coin kind={active.kind}/></div>}</div>
  <div className="identity"><small>{tid!==undefined?tanks[tid].type:active.name}</small><h1>{tid!==undefined?<><b>{tanks[tid].tier}</b> {active.name}</>:fmt(active.value)}</h1>{listing?<p>Шанс выпадения: <b>{active.chance}%</b></p>:<p>{tid!==undefined&&wallet.garage?.[tid]?'В ангаре: '+wallet.garage[tid]:'Ещё не получен'}</p>}</div>
  {tid!==undefined&&<div className="stats">{['Огневая мощь','Броня','Подвижность'].map((name,k)=><div key={k}>{name}<strong>{specs[tid][k]}</strong><div><div style={{width:specs[tid][k]+'%'}}/></div></div>)}<small><Rotate3D size={18}/> Вращайте танк</small></div>}
  <div className="dock"><div className="strip">{items.map((r,k)=><button key={k} aria-pressed={r===active} style={{'--tone':r.tank!==undefined?palette[r.tank]:r.kind==='gold'?'#fdbc39':'#95acc2'} as React.CSSProperties} onClick={e=>{inspect(r.tank??(k+3));e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});if(sound)tone(300)}}><small>{listing?r.chance+'%':r.tank!==undefined&&wallet.garage?.[r.tank]?'× '+wallet.garage[r.tank]:'Не получен'}</small>{r.tank!==undefined?<img src={pics[r.tank+3]} alt=""/>:<Coin kind={r.kind}/>}<strong>{r.tank!==undefined?tanks[r.tank].tier+' · '+r.name:fmt(r.value)}</strong></button>)}</div>
  {listing?<button className="cta" onClick={()=>{setModal('');unlock()}}>Открыть <span><Coin/>{prices[i]}</span></button>:<button className="backlink" onClick={close}>К контейнерам</button>}</div>
  </div>}
  {modal&&!catalog&&<div className="overlay" onClick={close}><section  role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="close" onClick={close} aria-label="Закрыть"><X/></button>
 <h2>{{rules:'Снежный шар',garage:'Мой ангар',history:'История открытий',list:'Содержимое',balance:'Игровой баланс',prize:'Ваша награда'}[modal]}</h2>
 {modal==='rules'?<><p>Откройте шар и разбейте стекло пятью ударами. В каждом шаре — один из трёх танков и один снежный талисман. Повторные машины остаются в ангаре.</p><p>За первые 10 талисманов вы дополнительно получите танк X уровня «Полюс». Шар перейдёт на уровень II, и шанс получить «Полюс» вырастет с 10% до 25%.</p><p>Талисманы: {count} · Уровень {level}</p><button className="cta" onClick={()=>{inspect(4);setModal('list')}}>Содержимое</button></>:modal==='balance'?<><p>Пополните запас золота бесплатно. Валюта используется только в этом симуляторе.</p><button className="cta" onClick={()=>{save({...wallet,gold:wallet.gold+5000});close()}}>Получить <span><Coin/>5 000</span></button><form className="promo" onSubmit={e=>{e.preventDefault();const v=new FormData(e.currentTarget).get('code')?.toString().trim().toUpperCase();if(v==='SNOW2027'&&!wallet.promo){save({...wallet,promo:true,gold:wallet.gold+20000});setPromoMsg('Промокод принят: +20 000 золота')}else setPromoMsg(v==='SNOW2027'?'Промокод уже использован':'Неверный промокод')}}><input name="code" placeholder="Промокод" autoComplete="off"/><button>ОК</button></form>{promoMsg&&<p>{promoMsg}</p>}</>:modal==='prize'?<>{reward.tank!==undefined?<><Tank id={reward.tank}/><h3>{tanks[reward.tank].tier} · {reward.name}</h3><p>Танк добавлен в ангар</p>{reward.index===3&&<p className="iceText">+1 снежный талисман · {count}{reward.bonus&&<><br/>Бонус: X «Полюс» · Открыт шар II</>}</p>}</>:<div className="prize"><Coin kind={reward.kind}/>{fmt(reward.value)}<small>{reward.name}</small></div>}<button className="cta" onClick={close}><Check/>Забрать</button></>:modal==='history'?<>{!wallet.history.length&&<p>Вы ещё не открывали контейнеры.</p>}<div className="rows">{wallet.history.map((r,k)=><div key={k}>{r.tank!==undefined?<><TankIcon/>{tanks[r.tank].tier} · {r.name}{r.bonus?" + Полюс":""}</>:<><Coin kind={r.kind}/>{fmt(r.value)} · {r.name}</>}<em style={{color:palette[r.index]}}>{names[r.index]}</em></div>)}</div></>:null}</section></div>}
 </main>
}
