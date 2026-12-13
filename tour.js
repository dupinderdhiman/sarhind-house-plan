const $=id=>document.getElementById(id),T=THREE,S=new T.Scene(),C=new T.PerspectiveCamera(65,1,.045,320)
T.ColorManagement.legacyMode=false
const canvas=$('scene'),R=new T.WebGLRenderer({canvas,antialias:true})
R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
S.background=new T.Color(0xc9dfed);S.fog=new T.FogExp2(0xe2e8e4,.0018)
S.add(new T.HemisphereLight(0xfff9ea,0xffebd5,.71))
const sun=new T.DirectionalLight(0xffefd6,.78)
sun.position.set(-20,59,72);sun.target.position.set(16,0,39);S.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:135});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025
const mats={},cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,9),ivory='#f4ebd9',oak='#bc8757',black='#263031',stone='#e1d6c5',white='#fffaf1',green='#708663',brass='#c69962',glass='#9ac3d1'
function mat(c){
 if(mats[c])return mats[c]
 const m=new T.MeshStandardMaterial({color:c,roughness:.78})
 if(c===glass)Object.assign(m,{transparent:true,opacity:.31,depthWrite:false,roughness:.13})
 if([oak,stone,ivory,green].includes(c)){
 const el=document.createElement('canvas');el.width=el.height=256;const g=el.getContext('2d');g.fillStyle='white';g.fillRect(0,0,256,256)
 for(let i=0;i<9000;i++){g.fillStyle='rgba(77,51,31,'+Math.random()*(c===ivory?.019:.055)+')';g.fillRect(Math.random()*256,Math.random()*256,c===oak?14:3,1)}
 const tex=new T.CanvasTexture(el);tex.encoding=T.sRGBEncoding;m.map=tex
 }
 return mats[c]=m
}
// x east, z south, h above finished floor, feet.
function B(x,z,h,w,d,t,c=ivory,geo=cube){
 let m=new T.Mesh(geo,mat(c));m.position.set(x+w/2,h+t/2,z+d/2);m.scale.set(w,d===0?.01:t,d);m.castShadow=c!==glass;m.receiveShadow=true;S.add(m);return m
}
function O(x,z,h,w,d,t,c){return B(x-w/2,z-d/2,h-t/2,w/2,d/2,t/2,c,ball)}
function wall(x,z,n,axis,holes=[],lo=0,hi=12,th=.5){
 const panel=(a,h,w,t,c=ivory,depth=th)=>{if(w<.001||t<.001)return;let off=(th-depth)/2;return axis?B(x+off,z+a,h,depth,w,t,c):B(x+a,z+off,h,w,depth,t,c)}
 let prev=0
 for(const [a,w,b,h,type='window',cols=1] of holes){
 panel(prev,lo,a-prev,hi-lo);prev=a+w;panel(a,lo,w,b-lo);if(z===62.5&&x===12&&a<6)panel(a,10,w,hi-10)
 else panel(a,b+h,w,hi-h-b)
 if(type==='open')continue
 for(let q of [a,a+w-.09])panel(q,b,.09,h,black,.27)
 panel(a,b+h-.1,w,.1,black,.28)
 if(type==='door'){panel(a,b,w,h-.12,oak,.17);panel(a+.3,b+3,.09,1.6,brass,.37);continue}
 panel(a,b,w,.09,black,.26);panel(a,b,w,h,type==='frost'?'#bdd2d2':glass,.05)
 for(let j=1;j<cols;j++)panel(a+w*j/cols,b,.075,h,black,.19)
 if(h===9){for(let j of [3,6])panel(a,b+j,w,.08,black,.22)}
 else if(h>5)panel(a,b+h-2,w,.08,black,.22)
 }
 panel(prev,lo,n-prev,hi-lo)
}
B(-70,-55,-.42,180,185,.2,'#ccd2bc');B(-22,-15,-.22,22,117,.08,'#878e8d');B(-20,79,-.22,100,21,.08,'#878e8d')
B(0,0,-.16,32,79,.13,stone);B(3,11,-.03,29,52,.03,'#eee5d8')
for(let x=4;x<32;x+=4)B(x,11,.002,.012,52,.002,'#d0c6b7')
for(let z=11;z<63;z+=4)B(3,z,.002,29,.012,.002,'#d0c6b7')
wall(3,62.5,9,0,[[1.25,7,9.5,9,'window',3]],0,22)
wall(12,62.5,20,0,[[1,2,2,6],[3,3,0,8,'door'],[12.5,3,3.5,6.5,'window',2]],0,16.5)
B(13,62.7,8,5,.06,2,glass);for(let h of [8,10])B(13,62.45,h,5,.6,.1,black)
wall(3,11,29,0,[[2.5,3,6,3,'frost'],[8,3.5,3,7,'window',2],[12,3,0,7.5,'door'],[15,2,2,6],[17.5,3.5,3,7,'window',2],[23.5,3,6,3,'frost']],0,16.5)
wall(31.5,11,52,1,[],0,16.5)
wall(3,11,21,1,[[2,2,6,3,'frost'],[13,3,3,7]],0,16.5)
wall(3,32,13,1,[[1.5,10,2,8,'window',3]],0,12)
wall(3,32,13,1,[[1.5,10,16,5,'window',3]],12,25)
wall(3,45,4.833,1,[],0,16.5)
wall(3,49.833,13.167,1,[[3.5837,6,9.5,9,'window',2]],0,22)
for(let z of [32,44.5])wall(3,z,11,0,[],12,25)
wall(13.5,32,13,1,[],12,25);B(3,32,24,11,13,1)
wall(3,49.833,9,0,[],12,22);wall(11.5,49.833,13.167,1,[[2,3,13,7.5,'door']],12,22);B(3,49.833,9+12,9,13.167,1)
for(let [x,z,w,d] of [[3,11,29,21],[14,32,18,13],[3,45,29,4.833],[12,49.833,20,13.167]])B(x,z,12,w,d,1)
for(let [x,z,w,d] of [[3,11,29,.55],[31.5,11,.55,52],[12,62.5,20,.55],[3,11,.55,21],[3,45,.55,4.83]])B(x-.03,z-.03,16.48,w+.06,d+.06,.15,stone)
B(3,32,25,11,13,.14,stone);B(3,49.833,22,9,13.167,.14,stone)
for(let x of [12.4,18.45])B(x,62.99,0,.5,.22,10.4,oak)
B(12.4,62.99,10.15,6.55,.42,.25,oak)
B(0,64,-.06,16,14,.07,green);B(0,11,-.06,3,52,.07,green)
for(let i=0;i<26;i++)B(.38,11.3+i*2,.02,2.2,1.38,.03,stone)
for(let i=0;i<6;i++)B(16.1,63.3+2.6*i,0,3.7,2.5,.04,'#e9dfcb')
function plant(x,z,h,r=1){
 B(x-.25,z-.25,h,.5,.5,r,oak)
 for(let i=0;i<12;i++){let a=i*2.4;O(x+Math.cos(a)*r*.4,z+Math.sin(a)*r*.4,h+r*(1+.65*Math.sin(i)),r*.92,r*.85,r*1.3,[green,'#587055','#94a770'][i%3])}
}
for(let j=0;j<10;j++)plant(1.5+1.45*j,77,0,.8)
plant(4,69,0,3.4);plant(11,65,0,1);plant(21,2,0,1.7)

// Room partitions and built-ins.
for(const x of [14.5,20])wall(x,11.5,19,1,[[15.5,3,0,7.5,'open']])
for(const x of [3.5,20.5])wall(x,30,11,0)
function cabinet(x,z,w,d,h,axis=false,c=oak){
 B(x,z,0,w,d,h,c)
 const n=Math.ceil((axis?d:w)/2)
 for(let i=1;i<n;i++)axis?B(x-.01,z+d*i/n,0,w+.02,.018,h,'#735438'):B(x+w*i/n,z-.01,0,.018,d+.02,h,'#735438')
}
function light(x,z,y=11.7,p=.32){
 B(x-.22,z-.22,y,.44,.44,.08,'#fff0bd')
 const l=new T.PointLight(0xffe5c6,p,19,1.5);l.position.set(x,y-1,z);S.add(l)
}
function chair(x,z,sign){
 B(x-.74,z-.66,1.32,1.48,1.32,.34,'#d7c5a9')
 B(x+sign*.66,z-.66,1.55,.12,1.32,1.5,oak)
 for(let u of [-.58,.58])for(let v of [-.48,.48])B(x+u,z+v,0,.09,.09,1.4,oak)
}
function sink(x,z,h){
 B(x-.69,z-.54,h,1.38,1.08,.07,white);B(x-.6,z-.45,h+.07,1.2,.9,.02,'#abbcbe')
 B(x-.58,z,h+.1,.07,.07,.86,black);B(x-.58,z,h+.94,.54,.07,.07,black)
}
function wc(x,z){B(x-.7,z-.88,0,1.4,.5,2.6,white);O(x,z+.16,1,1.55,2.16,1.14,white);O(x,z+.24,1.5,1,1.44,.18,'#bac6c5')}
for(let left of [true,false]){
 let x=left?3.5:24.5,a=left?13.25:20.5,b=left?3.5:24.75
 wall(left?10.5:24,11.5,5.5,1)
 wall(x,16.5,7,0,[[left?4:.5,2.5,0,7.5,'open']])
 wc(x+5.86,12.65)
 B(x+.1,13.98,0,2.7,.05,7,glass)
 B(x+1,11.52,6,.08,.45,1,black)
 let sx=left?5.1:30.1
 B(sx-.85,15.1,0,1.7,1.35,2.7,oak);sink(sx,15.7,2.7)
 B(a,12.4,2.5,1.25,3.6,.24,oak)
 O(a+(left?1.2:.04),14,4.8,.12,2.3,2.4,'#adc4c7')
 O(a+.62,16.56,.84,1.25,1.25,1.66,'#ceb18d')
 for(let i=0;i<4;i++)B(a+.46,12.7+i*.28,2.74,.18,.18,.37+i*.04,i%2?white:brass)
 cabinet(left?3.5:24.5,28,7,2,8.5)
 B(b,20.5,0,6.75,5,1.22,oak);B(b,20.5,1.22,6.75,5,.92,white)
 B(b+(left?0:6.57),20.5,0,.18,5,3.5,'#aa947b')
 B(b+(left?4.6:.74),20.48,2.14,1.4,5.04,.16,green)
 for(let z of [21.75,24.2])O(b+(left?.92:5.82),z,2.37,1.37,2.1,.55,white)
 for(let z of [19.22,25.8]){let u=left?3.6:30.2;B(u,z,0,1.23,1.16,1.8,oak);O(u+.61,z+.58,2.39,.74,.74,.76,'#f9d99b')}
 light(b+3.5,23)
}
wall(25,30.5,5.5,1,[[1.5,3,0,7.5,'open']]);wall(25,35.5,6.5,0)
cabinet(29.9,31,1.5,4,2.3,true);B(31.18,31,2.3,.22,4,6,oak)
for(let z of [31.5,33,34.5])O(30.6,z,2.85,.55,.56,1,brass)
B(27.6,31.5,.02,1.7,3,.04,'#bd854d')
cabinet(25.5,36,6,1,2.7)
for(let y=3;y<=7;y+=1.3){B(25.5,36,y,6,1,.08,oak);for(let i=0;i<6;i++)O(26+i,36.5,y+.23,.68,.68,.34,white)}
B(25.5,36.99,2.7,6,.03,4.9,glass)
B(23,39.9,0,1,5.2,2.36,oak);B(22,39.5,2.36,3,6,.2,oak)
for(let z of [40.6,42.6,44.6]){chair(21.05,z,-1);chair(25.95,z,1)}
plant(23.5,42.5,2.56,.46);cabinet(30.5,39,1,7,1.6,true);B(31,40,3,.17,5,2.82,black)
wall(19,48,14.5,1);wall(19.5,48,12,0,[[2.5,4,0,8,'open']])
for(let [x,z,w,d] of [[19.5,49,2,13.5],[29.5,50.5,2,12],[21.5,60.5,8,2]]){
 cabinet(x,z,w,d,2.9,d>w);B(x,z,2.9,w,d,.14,white)
}
cabinet(26,48.5,5.5,2,9);sink(20.6,51,3.05);B(29.75,54,3.05,1.55,2.46,.1,black)
for(let x of [19.5,30.17])B(x,52,5.25,1.3,8,3.38,'#d9c7aa')
light(25,55);light(24,43)
B(5.05,34,.01,10.3,8.7,.06,'#d6bea0')
cabinet(5,30.5,9,1.5,1.4);B(5.25,30.51,1.4,8.5,.21,7.5,oak)
B(6.5,30.76,2.86,6,.17,3.4,'#151d22')
for(let x of [5.8,13.2])plant(x,31.5,1.4,.49)
// Upholstered sectional, 10′ wide with a 6′6″ return. Dimensions in feet.
function sectional(){
 const weave=document.createElement('canvas');weave.width=weave.height=128
 const g=weave.getContext('2d')
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const n=218+((i*37+j*19+i*j)%21)+((i+j)%2)*16
  g.fillStyle='rgb('+[n,n,n].join(',')+')';g.fillRect(i,j,1,1)
 }
 const fabrics=new Map()
 function pad(x,z,h,w,d,t,r,color,tilt=0,lean=0){
  const geo=new T.BoxGeometry(w,t,d,9,9,9),pos=geo.attributes.position
  const half=new T.Vector3(w/2,t/2,d/2),core=half.clone().addScalar(-r)
  const pt=new T.Vector3(),normal=new T.Vector3(),colors=[]
  for(let i=0;i<pos.count;i++){
   pt.fromBufferAttribute(pos,i)
   // Concentrate subdivisions around the upholstery edges.
   for(const a of ['x','y','z'])pt[a]=half[a]*Math.sin(Math.PI*.5*pt[a]/half[a])
   const center=pt.clone().clamp(core.clone().negate(),core)
   normal.subVectors(pt,center).normalize()
   pt.copy(center).addScaledVector(normal,r)
   pos.setXYZ(i,pt.x,pt.y,pt.z)
   geo.attributes.normal.setXYZ(i,normal.x,normal.y,normal.z)
   const shade=.8+.19*pt.y/half.y+.07*normal.y
   colors.push(shade,shade,shade)
   geo.attributes.uv.setXY(i,geo.attributes.uv.getX(i)*w,geo.attributes.uv.getY(i)*Math.max(t,d))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!fabrics.has(color)){
   const tex=new T.CanvasTexture(weave);tex.wrapS=tex.wrapT=T.RepeatWrapping
   fabrics.set(color,new T.MeshStandardMaterial({color,map:tex,roughness:1,vertexColors:true}))
  }
  const m=new T.Mesh(geo,fabrics.get(color))
  m.position.set(x+w/2,h+t/2,z+d/2);m.rotation.set(tilt,0,lean)
  m.castShadow=m.receiveShadow=true;S.add(m)
 }
 const base='#626972',seat='#a0a6ae',back='#888f99'
 B(5.22,39.69,.08,9.56,2.59,.26,'#343637');B(5.22,36.22,.08,2.56,3.5,.26,'#343637')
 pad(5,39.5,.31,10,3,.79,.095,base)
 pad(5,36,.31,3,3.5,.79,.095,base)
 for(let i=0;i<4;i++)pad(5+i*2.5,42.08,1.05,2.49,.42,1.49,.105,'#777e88')
 for(let i=0;i<4;i++){
  const x=5.48+i*2.27
  pad(x,39.52,1.1,2.24,2.48,.52,.145,seat)
  pad(x,41.42,1.51,2.24,.59,1.49,.195,back,.15)
 }
 for(let z of [36.02,37.76])pad(5.48,z,1.1,2.5,1.71,.52,.14,seat)
 pad(5,36,1.05,.45,6.1,1.19,.14,back)
 pad(14.57,39.5,1.05,.43,2.6,1.19,.14,back)
 for(let i=0;i<3;i++)pad(5.48,36.05+1.77*i,1.53,.55,1.73,1.39,.18,back,0,.12)
 pad(6.04,40.93,1.66,1.34,.47,1.32,.21,'#566861',.23,.16)
 pad(12.94,40.97,1.65,1.4,.47,1.28,.21,'#d5c2a7',.26,-.15)
}
sectional()
B(8.4,36.36,.08,3.2,1.28,1,oak);B(8,36,1.08,4,2,.24,stone);plant(10.9,37,1.32,.37)
for(let i=0;i<7;i++){let x=9+Math.sin(i*4)*1.87,z=37+Math.cos(i*4)*1.6,h=10+i*.8;B(x,z,h,.033,.033,24-h,brass);O(x,z,h,.92,.92,.92,'#fff2ce')}
light(10,37,15,.45);light(16,51)
cabinet(12,54,.82,4,2.7,true);B(12,54,2.7,.14,4,4,'#b7caca')
const rise=13/21
for(let j=0;j<11;j++){
 B(3.5,49+1/3+j*5/6,0,4,5/6,rise*(j+1)-.08,white);B(3.5,49+1/3+j*5/6,rise*(j+1)-.08,4,.84,.08,oak)
}
for(let j=0;j<8;j++){
 let z=58.5-(j+1)*5/6,h=(13+j)*rise;B(8,z,h-.78,4,.84,.72,white);B(8,z,h-.06,4,.84,.06,oak)
}
for(let [x,n,h,z,dir] of [[7.55,11,1,49.333,1],[8,8,13,58.5,-1],[11.95,8,13,58.5,-1]]){
 for(let j=0;j<n*2;j++){let y=(h+j*.5)*rise;B(x,z+j*dir*5/12,y-.23,.055,.055,3.4,black)}
 let m=B(x-.06,z+(dir<0?-n*5/6:0),(h+n/2)*rise+3,.14,n*Math.hypot(5/6,rise),.13,oak)
 m.rotation.x=-dir*Math.atan2(rise,5/6)
}
B(3.5,58.5,12*rise-2/3,8.5,4,2/3,oak)
wall(3.5,58,8.5,0,[[5,2.5,0,6.5,'open']],0,12*rise-2/3)
wall(11.5,58,4.5,1,[],0,12*rise-2/3)
B(3.5,59.7,.1,.56,1.6,2.7,white)
O(4.84,60.5,.95,2.08,1.5,1.24,white);O(4.93,60.5,1.48,1.45,1,.18,'#c1ced0')
B(10.34,60.79,.75,1.12,1.65,1.94,oak);sink(10.73,61.52,2.71)
B(11.42,60.66,3.25,.055,1.72,2.42,'#98b3bc')
B(8.5,58.5,0,.1,2.5,6.48,oak);B(8.6,60.67,3,.24,.09,.1,brass)
for(let ax of [8.43,11])B(ax,57.93,0,.08,.59,6.56,oak)
B(8.43,57.94,6.47,2.65,.59,.1,oak)
B(7.5,49.34,0,.5,9.16,3.24,ivory)
B(7.5,53.36,0,.5,5.14,6.67,ivory)
light(6.92,60.4,6.57,.53)
B(12.85,54.5,3.2,.035,2.9,3.8,'#98b3bc')
B(14.24,54,.01,2.66,5.1,.025,'#c6b396')
for (let x of [14.48,20.43]){
 B(x,26.91,0,.58,.1,7.58,oak);B(x,29.98,0,.58,.1,7.58,oak);B(x,27,7.46,.58,3,.12,oak)
}
for(let z of [17,22,27])B(17.24,z,11.92,.48,.48,.07,white)
light(17.5,20,11.8,.3)
wall(23,0,9,0);wall(23,6.5,9,0);wall(23,0,7,1,[[3,3,0,7.5,'open']]);wall(31.5,0,7,1)
for(let x of [26,28.6]){B(x,.55,0,2.5,2.4,3.2,white);O(x+1.24,2.95,1.6,1.84,.14,1.84,black)}
const views={
South:[17,96,6,17,62,10],West:[-46,38,9,3,38,11],North:[17,-23,9,17,13,10],East:[82,38,10,32,38,11],
'Front approach':[16.5,72,5.3,15.5,63,4],'Rear entrance':[18,3,5.3,17,11,3],'Front corner':[ -14,89,10,14,49,9],Garden:[12,75,5.3,15,60,7],
'Entry foyer':[15.6,52.4,5.3,15.6,62.5,4.75],'Entry · looking in':[16,61,5.3,15,35,5],Living:[18.4,41.7,5.3,9,35,5.6],'Living · looking up':[12,41,5,6,35,16],
'Sofa view':[10,40.2,3.65,9,31,4.6],Dining:[16.4,42.4,5.25,29,42.5,3.7],Kitchen:[24.4,49.6,5.35,26,61,4],
'Kitchen · sink':[27,55,5.35,20,51,3.3],Pantry:[26,55,5.3,29,49,4],Mandir:[23,33.5,5,31,33,4],
'Rear foyer':[17.5,29,5.3,17.5,14,4.5],'West bedroom':[13.5,27.5,5.25,6,22,3.2],'West dressing':[12,22,5.2,13.3,13.7,3.9],'West bath':[8.5,15.6,5.1,5,12,3],
'East bedroom':[21.6,27.6,5.25,29,22,3.2],'East dressing':[23,22,5.2,21,14,4],'East bath':[25.7,15.55,5.1,29,12,3.15],
Stairs:[7.55,45.56,5.1,7.6,59,6.4],'WC entrance':[9.62,52.6,4.9,9.7,59,3.6],Landing:[6,61,12.55,9,52,14],'Landing glass':[10,57,13.9,5,62,14],'Powder room':[9.6,60.2,5,4,60.4,2.4],
'Rear parking':[16.5,11.8,5.2,9,6,3],'West passage':[1.5,12,5.2,1.5,33,3],Terrace:[22,57,18.3,10,37,17],'Rear court':[17.5,2.1,5.25,17.5,13,6],Laundry:[24,5,5,28,2,3.5],'West path':[1.52,61,5,1.6,20,5],
'Roof overview':[44,88,69,15,39,3]}
const photos={'Rear parking':'rear-parking',Laundry:'laundry','West passage':'west-passage',South:'south',West:'west',North:'north',East:'east',Living:'living',Kitchen:'kitchen','West bedroom':'bedroom','West dressing':'west-dressing','West bath':'west-bath','East bedroom':'east-bedroom','East dressing':'east-dressing','East bath':'east-bath',Stairs:'stairs',Dining:'dining',Mandir:'mandir','Entry foyer':'entry','Rear foyer':'foyer','Powder room':'wc'}
const fig=document.querySelector('figure'),map=$('map'),keys=new Set()
for(let name in views)$('places').add(new Option(name,name))
for(let name in photos)$('gallery').add(new Option(name,name))
let yaw=0,pitch=0,dirty=true,drag,last=0
function resize(){let w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;C.aspect=w/h;C.updateProjectionMatrix();R.setSize(w,h,false);dirty=true}
function go(name){
 const [x,z,h,u,v,y]=views[name];C.position.set(x,h,z);yaw=Math.atan2(x-u,z-v);pitch=Math.atan2(y-h,Math.hypot(u-x,v-z));C.fov=Object.keys(views).indexOf(name)<4?Math.min(112,Math.max(53,2*Math.atan(.62/C.aspect)*180/Math.PI)):76
 $('places').value=name;$('tag').textContent=name;dirty=true;resize()
}
function showPhoto(name){
 fig.hidden=!name;$('walk').classList.toggle('on',!name);$('photos').classList.toggle('on',!!name)
 if(name){$('gallery').value=name;document.querySelector('img').src='studies/'+photos[name]+'.jpg'}
}
$('gallery').onchange=e=>{go(e.target.value);showPhoto(e.target.value)}
$('photos').onclick=()=>showPhoto(photos[$('places').value]?$('places').value:({'WC entrance':'Powder room','Entry · looking in':'Entry foyer',Landing:'Stairs','Kitchen · sink':'Kitchen','East bedroom':'West bedroom'}[$('places').value]||'Living'))
$('walk').onclick=()=>showPhoto(null)
$('places').onchange=e=>{go(e.target.value);showPhoto(null)}
$('reset').onclick=()=>{go($('places').value);showPhoto(null)}
$('toggle').onclick=()=>{showPhoto(null);map.hidden=!map.hidden}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-1.55,Math.min(1.55,pitch-(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];dirty=true}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();C.fov=Math.max(30,Math.min(115,C.fov+e.deltaY*.04));resize()}
onkeydown=e=>{if(!fig.hidden)return;if(/^(Arrow|[wasdqe]$)/i.test(e.key)){keys.add(e.key.toLowerCase());e.preventDefault()}}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
for(let btn of document.querySelectorAll('[data-k]')){btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.k.toLowerCase())};btn.onlostpointercapture=()=>keys.delete(btn.dataset.k.toLowerCase())}
const marker=$('marker')
map.onclick=e=>{const b=map.querySelector('svg').getBoundingClientRect(),x=(e.clientX-b.left)*32/b.width,z=(e.clientY-b.top)*79/b.height;C.position.set(x,5.25,z);pitch=0;yaw=Math.atan2(x-16,z-39);dirty=true;$('tag').textContent='Custom viewpoint'}
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000)*5;last=ms
 if(keys.size&&fig.hidden){
 const k=(a,b)=>Number(keys.has(a)||keys.has(b)),f=k('w','arrowup')-k('s','arrowdown'),r=k('d','arrowright')-k('a','arrowleft')
 C.position.x+=dt*(r*Math.cos(yaw)-f*Math.sin(yaw));C.position.z-=dt*(f*Math.cos(yaw)+r*Math.sin(yaw))
 if(f&&C.position.x>3.5&&C.position.x<12&&C.position.z>49.33&&C.position.z<62.5){
 let {x,z,y}=C.position
 if(z>=58.5&&y>7)C.position.y=5.25+12*rise
 else if(z<58.5&&x<7.5)C.position.y=5.25+rise*Math.min(12,1+(z-49.33)*1.2)
 else if(x>8&&z<58.5&&y>9)C.position.y=5.25+rise*Math.min(21,12+(58.5-z)*1.2)
 }
 C.position.y=Math.max(.55,C.position.y+dt*(k('e')-k('q')));dirty=true
 }
 if(dirty&&fig.hidden){C.rotation.set(pitch,yaw,0,'YXZ');R.render(S,C);dirty=false;marker.setAttribute('transform','translate('+C.position.x+' '+C.position.z+') rotate('+(-yaw*180/Math.PI)+')')}
 requestAnimationFrame(frame)
}
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
onresize=resize;go(views[decodeURIComponent(location.hash.slice(1))]?decodeURIComponent(location.hash.slice(1)):'South');if(location.hash==='#photos')showPhoto('South')
window.onhashchange=()=>{const n=decodeURIComponent(location.hash.slice(1));if(views[n]){showPhoto(null);go(n)}else if(n==='photos')showPhoto('South')}
requestAnimationFrame(frame)
