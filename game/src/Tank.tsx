import {useEffect,useRef} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

export const tanks=[{name:'Рысь',type:'Лёгкий танк',tier:'V',paint:0x78915c},{name:'Барс',type:'Средний танк',tier:'VII',paint:0x547993},{name:'Бастион',type:'Тяжёлый танк',tier:'IX',paint:0xaa8247},{name:'Иней',type:'Средний танк',tier:'VIII',paint:0x8bbccc},{name:'Полюс',type:'Тяжёлый танк',tier:'X',paint:0xdddddf}]
export function buildTank(id:number){
 const i=id>=3?id-2:id
 const obj=new T.Group(),turret=new T.Group();obj.add(turret)
 const mat=(color:number)=>new T.MeshStandardMaterial({color,metalness:.48,roughness:.54,flatShading:true})
 const armor=mat(tanks[id].paint),steel=mat(0x475159),dark=mat(0x171d22),rubber=mat(0x272b2e),white=mat(0xf3dfb5),glass=mat(0x3299bb)
 function add(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,p=obj){const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a}
 function box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,p=obj,r=.04){return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,p)}
 function cyl(m:T.Material,x:number,y:number,z:number,r:number,h:number,p=obj){return add(new T.CylinderGeometry(r,r,h,20),m,x,y,z,p)}
 const w=1.72+i*.22,len=4.1+i*.32
 box(steel,0,.65,0,w,1.03,len,obj,.22);box(armor,0,1.14,-.14,w+.46,.66,len-.32,obj,.18)
 box(armor,0,1.08,len/2-.27,w+.24,.34,1.05).rotation.x=.54
 for(let j=0;j<8;j++)box(dark,0,1.48,-len/2+.23+j*.1,w*.8,.05,.055)
 for(const s of [-1,1]){
 const x=s*(w/2+.09)
 box(dark,x,.54,0,.51,1.03,len+.17,obj,.25)
 for(let k=0;k<6+i;k++){
 const z=(k/(5+i)-.5)*(len-.54)
 for(const [offset,r,m] of [[.26,.324,rubber],[.29,.25,armor],[.32,.122,steel],[.34,.062,armor]] as const)cyl(m,x+s*offset,.49,z,r,.065).rotation.z=Math.PI/2
 }
 for(let k=0;k<23;k++)for(const y of [.05,1.02])box(steel,x,y,(k/22-.5)*len,.6,.095,.129)
 for(const end of [-1,1])for(let k=0;k<5;k++)box(steel,x,.17+k*.18,end*(len/2+.072),.58,.115,.11)
 box(armor,x,1.14,0,.72,.145,len+.35)
 if(i>0)for(let j=0;j<6;j++)box(armor,x+s*.34,1.01,(j/5-.5)*(len-.64),.12,.31+i*.1,.68)
 box(steel,x,1.28,len/2-.1,.3,.22,.22);box(white,x,1.29,len/2+.02,.21,.13,.045)
 box(steel,x,1.28,-len/2+.41,.54,.19,.79)
 }
 turret.position.set(0,1.45,.06);turret.rotation.y=-.14
 cyl(steel,0,.04,0,.78,.18,turret)
 const tw=1.63+i*.31
 box(armor,0,.48,-.16,tw,.82+i*.07,1.96+i*.19,turret,i===0?.35:.22)
 for(const s of [-1,1]){
 box(armor,s*(tw/2-.092),.49,.65,.27,.65,.96,turret).rotation.y=-s*.44
 box(steel,s*(tw/2),.47,-.64,.16,.44,.72,turret)
 for(let k=0;k<3;k++)cyl(dark,s*(tw/2+.08),.54,-.81+k*.19,.067,.34,turret).rotation.x=.65
 box(white,s*(tw/2+.005),.53,.027,.018,.37,.082,turret).rotation.x=s*.64
 }
 cyl(armor,-.32,.95+i*.06,-.42,.36,.18,turret);cyl(steel,-.32,1.06+i*.06,-.42,.3,.055,turret)
 box(steel,.34,.94+i*.07,.13,.45,.28,.39,turret);box(glass,.34,.97+i*.07,.33,.35,.1,.025,turret)
 cyl(dark,.56,1.36,-.83,.014,1.23,turret).rotation.x=-.13
 box(steel,0,.5,1,.65,.62,.55,turret,.15)
 for(const s of [-1,1]){
 const sx=s*w*.35
 add(new T.TorusGeometry(.101,.028,6,16),steel,sx,.87,len/2+.23)
 cyl(dark,s*w*.48,1.34,len/2-.2,.126,.19).rotation.x=Math.PI/2
 cyl(new T.MeshBasicMaterial({color:0xffebb1}),s*w*.48,1.34,len/2-.094,.095,.03).rotation.x=Math.PI/2
 for(let j=0;j<4;j++){
 const px=s*(.14+j*.24)
 box(armor,px,1.15,len/2-.014,.223,.13,.49,obj,.01).rotation.x=.54
 for(const delta of [-.064,.064])cyl(steel,px+delta,1.205,len/2+.035,.021,.034).rotation.x=.54
 }
 for(let j=0;j<6;j++)box(steel,s*(w/2+.397),1.04,(j/5-.5)*(len-.64),.042,.08,.24)
 for(let j=0;j<3;j++)box(armor,s*(.31+j*.22),.61,1.005-j*.084,.202,.46,.145,turret).rotation.y=s*.38
 }
 const reach=3.61+i*.38
 for(const [z,r,l,m] of [[(reach+1)/2,.085+i*.027,reach-1,armor],[1.46,.195,.53,steel],[2.22,.17,.43,armor],[reach,.164+i*.025,.45,steel],[reach+.23,.102+i*.024,.025,dark]] as const)cyl(m,0,.52,z,r,l,turret).rotation.x=Math.PI/2
 if(id>=3){const frost=mat(0xe7faff),band=mat(id===4?0xb12c26:0x325178)
 for(const side of [-1,1]){
 for(let j=0;j<6;j++)box(j===2?band:frost,side*(w/2+.44),.96,(j/5-.5)*(len-.64),.09,.54,.63).rotation.z=side*.12
 for(let j=0;j<3;j++)box(j===1?band:frost,side*tw/2,.57,-.83+j*.34,.3,.54,.28,turret)
 }
 for(const z of [2.61,2.76])cyl(band,0,.52,z,.16,.1,turret).rotation.x=Math.PI/2
 if(id===4){box(steel,0,1.19,-.49,.24,.27,.7,turret);cyl(steel,0,1.21,.2,.048,1.1,turret).rotation.x=Math.PI/2}
 }
 obj.position.y=-1.27;return obj
}
export default function Tank({id}:{id:number}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const el=ref.current!,renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(renderer.domElement)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,2,-2,.1,80),model=buildTank(id);scene.add(model)
 const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=gen.fromScene(room);scene.environment=env.texture;gen.dispose();room.dispose()
 const key=new T.DirectionalLight(0xfff0d5,2.4),rim=new T.DirectionalLight(0xbceaff,3);key.position.set(4,7,5);rim.position.set(-4,5,-4);scene.add(key,rim)
 let yaw=-.87,pitch=.27,x=0,y=0,drag=false
 function draw(){camera.position.set(-Math.sin(yaw)*10,Math.tan(pitch)*10,Math.cos(yaw)*10);camera.lookAt(0,0,.57);renderer.render(scene,camera)}
 const ro=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.right=Math.max(3.45+(id>=3?id-2:id)*.33,2.12*w/h);camera.left=-camera.right;camera.top=camera.right*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();draw()});ro.observe(el)
 el.onpointerdown=e=>{drag=true;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId)};el.onlostpointercapture=()=>drag=false;el.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-x)*.014;pitch=T.MathUtils.clamp(pitch+(e.clientY-y)*.01,.04,1.35);x=e.clientX;y=e.clientY;draw()}
 return()=>{ro.disconnect();model.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}});env.dispose();renderer.dispose();el.removeChild(renderer.domElement)}
 },[id]);return <div className="tank-view" ref={ref} aria-label="Перетаскивайте, чтобы вращать танк"/>
}
