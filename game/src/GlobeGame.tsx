import {useEffect,useRef,useState} from 'react'
import {Snowflake,Hammer,ChevronLeft,ChevronRight} from 'lucide-react'
import {start} from './globeScene'

export default function GlobeGame({onDone,onSound}:{onDone:()=>void,onSound:(hit:boolean)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),game=useRef<ReturnType<typeof start>|null>(null),hpRef=useRef(5)
 const [hp,setHp]=useState(5),cb=useRef({onDone,onSound})
 cb.current={onDone,onSound}
 function strike(x?:number,y?:number){
  if(hpRef.current<1)return
  game.current?.strike(x,y);hpRef.current--;setHp(hpRef.current)
  cb.current.onSound(hpRef.current>0)
  if(!hpRef.current)setTimeout(()=>cb.current.onDone(),1250)
 }
 function skip(){let n=hpRef.current;for(let k=0;k<n;k++)setTimeout(()=>strike(),k*260)}
 useEffect(()=>{
  const s=start(canvas.current!,(x,y)=>strike(x,y));game.current=s
  const key=(e:KeyboardEvent)=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')s.turn(e.key==='ArrowLeft'?-1:1)
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)strike()}
  }
  window.addEventListener('keydown',key)
  return()=>{s.stop();window.removeEventListener('keydown',key)}
 },[])
 return <div className="gg" role="dialog" aria-modal="true" aria-label="Снежный шар">
  <canvas ref={canvas} aria-label="Снежный шар. Нажмите, чтобы ударить, или перетяните для вращения"/>
  <header><h1><Snowflake/>Разбей шар</h1></header>
  {hp>0&&<><button className="arr l" aria-label="Вращать влево" onClick={()=>game.current?.turn(-1)}><ChevronLeft size={40}/></button><button className="arr r" aria-label="Вращать вправо" onClick={()=>game.current?.turn(1)}><ChevronRight size={40}/></button>
  <div className="ggfoot">
   <div className="hp" aria-label={`Прочность ${hp} из 5`}>{[0,1,2,3,4].map(k=><i key={k} className={k<hp?'on':''}/>)}<b>{hp}/5</b></div>
   <button className="hit" onClick={()=>strike()}><Hammer/>Ударить</button>
   <div className="tip">Тяните, чтобы вращать · пять ударов разобьют шар</div>
   <button className="skip" onClick={skip}>Разбить сразу</button>
  </div></>}
 </div>
}
