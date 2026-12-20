import {buildTank,tanks} from './Tank'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

export const colors=['#2989ed','#a24cef','#ffae12']
function paint(draw:(c:CanvasRenderingContext2D)=>void){const a=document.createElement('canvas');a.width=a.height=512;draw(a.getContext('2d')!);const m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
function badge(n:number){return paint(c=>{
 c.translate(256,256);c.fillStyle='#eeeae0';
 function poly(points:number[][]){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()}
 for(const s of [-1,1]){c.save();c.scale(s,1);for(let i=0;i<=n;i++){const y=-94+53*i;poly([[108,y],[255-i*24,y-21],[225-i*24,y+25],[108,y+39]])}c.restore()}
 poly([[-120,-128],[0,-161],[120,-128],[120,59],[0,156],[-120,59]]);c.globalCompositeOperation='destination-out';poly([[-98,-110],[0,-137],[98,-110],[98,49],[0,128],[-98,49]]);c.globalCompositeOperation='source-over';poly(Array.from({length:10},(_,i)=>[Math.sin(i*Math.PI/5)*(i%2?39:87),-Math.cos(i*Math.PI/5)*(i%2?39:87)-10]))
 for(let i=0;i<3000;i++)c.clearRect(Math.random()*512-256,Math.random()*512-256,Math.random()*4,1)
})}
function model(n:number,wear:T.Texture){
 const root=new T.Group(),lid=new T.Group();root.add(lid);lid.position.set(0,.55,-1.3)
 const mat=(color:string,metalness=.59,roughness=.48)=>new T.MeshStandardMaterial({color,map:wear,metalness,roughness,bumpMap:wear,bumpScale:.012})
 const steel=mat('#434d59'),black=mat('#151b24'),panel=mat('#2b333c'),trim=mat(colors[n],.36,.39),silver=mat('#9ba3a9',.78,.32),edge=mat('#616976'),light=new T.MeshBasicMaterial({color:colors[n]})
 function box(p:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.035){const b=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m);b.position.set(x,y,z);p.add(b);return b}
 function decal(p:T.Group,map:T.Texture,x:number,y:number,z:number,w:number,h:number){const b=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false}));b.position.set(x,y,z);p.add(b);return b}
 const logo=badge(n),stripes=paint(c=>{c.fillStyle=colors[n];c.fillRect(0,0,512,512);c.fillStyle='#16191c';for(let i=-1;i<7;i++){c.beginPath();c.moveTo(i*92,0);c.lineTo(i*92+46,0);c.lineTo(i*92+90,512);c.lineTo(i*92+44,512);c.fill()}})
 const serial=paint(c=>{c.fillStyle='#dad9ce';c.font='bold 94px monospace';c.fillText('BX-0'+(n+1),14,411);for(let i=12;i<280;i+=9)c.fillRect(i,167,Math.random()*8,134)})
 box(root,black,0,-.34,0,4.45,1.78,2.6,.12);box(root,trim,0,-1.055,0,4.65,.26,2.77,.055);box(root,steel,0,-1.19,0,4.56,.12,2.69);box(root,steel,0,.36,0,4.63,.22,2.76);box(root,light,0,.505,0,4.48,.034,2.63)
 box(lid,black,0,.29,1.3,4.55,.55,2.7,.08);box(lid,trim,0,.35,1.3,4.66,.45,2.79,.075);box(lid,steel,0,.59,1.3,4.35,.12,2.58);box(lid,panel,0,.66,1.3,2.22,.05,2.19)
 for(let i=-3;i<=3;i++)box(lid,black,0,.688,1.3+i*.25,1.78,.012,.075)
 for(const s of [-1,1]){
 box(root,steel,0,-.34,s*1.307,3.89,1.24,.12,.06);box(root,black,0,-.34,s*1.374,2.21,1.17,.045);box(root,panel,0,-.34,s*1.405,2.1,1.08,.05)
 decal(root,logo,0,-.32,s*1.434,1.62,1.62).rotation.y=s<0?Math.PI:0
 decal(lid,stripes,0,.334,1.3+s*1.398,1.68,.145).rotation.y=s<0?Math.PI:0
 for(const a of [-1,1]){
 box(root,black,a*1.39,-.32,s*1.38,.55,1.57,.16);box(root,trim,a*1.39,-.33,s*1.457,.4,1.54,.105);box(root,black,a*1.39,-.63,s*1.515,.23,.43,.025);box(root,steel,a*1.39,-.63,s*1.53,.17,.35,.025)
 box(lid,black,a*1.39,.38,1.3+s*1.385,.56,.65,.19);box(lid,edge,a*1.39,.43,1.3+s*1.47,.43,.47,.09);box(lid,silver,a*1.39,.32,1.3+s*1.523,.37,.1,.08)
 box(root,black,a*1.39,.19,s*1.53,.48,.65,.14);box(root,silver,a*1.39,.2,s*1.61,.35,.52,.09);box(root,steel,a*1.39,.23,s*1.66,.24,.27,.04);box(root,light,a*1.39,.25,s*1.689,.15,.06,.02)
 box(root,black,a*2.095,-.3,s*1.22,.54,1.95,.51,.09);box(root,steel,a*2.11,-.3,s*1.29,.44,1.89,.44,.08);box(root,trim,a*2.1,-.34,s*1.51,.28,1.03,.055);box(root,black,a*2.1,-.34,s*1.54,.12,.66,.025)
 box(lid,steel,a*2.1,.35,1.3+s*1.2,.55,.71,.63,.1);box(lid,trim,a*2.1,.37,1.3+s*1.51,.34,.36,.05)
 for(const y of [-1.03,.34]){const bolt=new T.Mesh(new T.CylinderGeometry(.071,.071,.032,6),silver);bolt.rotation.x=Math.PI/2;bolt.position.set(a*2.1,y,s*1.522);root.add(bolt)}
 for(const y of [-.76,.09])box(root,edge,a*.94,y,s*1.44,.06,.06,.025)
 }
 box(lid,black,s*1.39,.64,1.3,.56,.17,2.86);box(lid,trim,s*1.39,.71,1.3,.4,.105,2.78);box(lid,panel,s*1.39,.76,1.3,.2,.035,1.84)
 box(root,steel,s*2.25,-.34,0,.14,1.28,1.97);box(root,black,s*2.33,-.33,0,.04,1.04,1.65);for(let i=0;i<3;i++)box(root,panel,s*2.36,-.7+i*.13,0,.055,.075,1.31)
 box(root,edge,s*2.38,-.09,0,.1,.37,1.19);box(root,black,s*2.44,-.09,0,.08,.24,1);box(root,silver,s*2.51,-.07,0,.14,.13,.99);for(const a of [-1,1])box(root,steel,s*2.46,-.07,a*.48,.24,.25,.18)
 decal(lid,serial,s*2.334,.34,1.3,.86,.52).rotation.y=s*Math.PI/2
 }
 box(root,light,0,.549,0,4.25,.025,2.44);return {root,lid}
}
export default function Case({selected,open,reset,thumbs}:{selected:number,open:boolean,reset:number,thumbs:(urls:string[])=>void}){
 const ref=useRef<HTMLDivElement>(null),state=useRef({selected,open,reset});state.current={selected,open,reset}
 useEffect(()=>{
 const el=ref.current!,renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});el.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,100);camera.position.set(0,4,14);camera.lookAt(0,0,0)
 const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=gen.fromScene(room);scene.environment=env.texture;scene.environmentIntensity=.65;room.dispose();gen.dispose()
 function sun(x:number,y:number,z:number,col:number,i:number){const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)}sun(-4,6,5,0xfff4dd,2.35);sun(3,4,-5,0xd9edff,4);sun(5,1,2,0xffdcb6,1.1)
 const wear=paint(c=>{c.fillStyle='#f4f4f4';c.fillRect(0,0,512,512);for(let i=0;i<48000;i++){c.fillStyle=`rgba(20,18,16,${Math.random()*.28})`;let x=Math.random()*512,y=Math.random()*512;c.fillRect(x,y,Math.random()*3,1);if(i%140===0){c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*40-20,y+Math.random()*24);c.stroke()}}})
 const models=colors.map((_,i)=>model(i,wear));renderer.setSize(360,240);const images=models.map(({root})=>{scene.add(root);root.rotation.y=-.48;renderer.render(scene,camera);scene.remove(root);return renderer.domElement.toDataURL()})
 camera.zoom=.75;camera.updateProjectionMatrix();camera.lookAt(0,0,.5)
 tanks.forEach((_,i)=>{const tank=buildTank(i);tank.rotation.y=-1.02;tank.position.x=.55;scene.add(tank);renderer.render(scene,camera);images.push(renderer.domElement.toDataURL());scene.remove(tank);tank.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})})
 camera.zoom=1;camera.lookAt(0,0,0);thumbs(images)
 const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h);camera.top=Math.max(3.95,3.2*h/w);camera.bottom=-camera.top;camera.right=camera.top*w/h;camera.left=-camera.right;camera.updateProjectionMatrix()};const ro=new ResizeObserver(resize);ro.observe(el);resize()
 let angle=-.51,pitch=0,last=-1,r=-1,frame=0,drag=false,x=0,y=0,progress=0
 el.onpointerdown=e=>{drag=true;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId)};el.onlostpointercapture=()=>drag=false;el.onpointermove=e=>{if(!drag||state.current.open)return;angle+=(e.clientX-x)*.011;pitch=T.MathUtils.clamp(pitch+(e.clientY-y)*.008,-.24,.68);x=e.clientX;y=e.clientY}
 function tick(){const {selected:i,open,reset}=state.current;const {root,lid}=models[i];if(last!==i||r!==reset){if(last!==i){if(last>=0)scene.remove(models[last].root);scene.add(root);root.rotation.y=-.86;last=i}angle=-.51;pitch=0;r=reset}
 progress+=(Number(open)-progress)*.09;root.rotation.order='YXZ';root.rotation.y+=((open?-.34:angle)-root.rotation.y)*.14;root.rotation.x+=((open?.06:pitch)-root.rotation.x)*.14;lid.rotation.x=-1.62*progress;renderer.render(scene,camera);frame=requestAnimationFrame(tick)}tick()
 return()=>{cancelAnimationFrame(frame);ro.disconnect();el.removeChild(renderer.domElement);models.forEach(({root})=>root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}}));env.dispose();renderer.dispose()}
 },[thumbs]);return <div className="scene" ref={ref} aria-label="Вращайте контейнер перетаскиванием"/>}
