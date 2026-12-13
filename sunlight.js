// Local axes in feet: +X east, +Y up, +Z south. Sirhind coordinates rounded for publication.
// NOAA fractional-year series, non-leap year, India Standard Time.
function solarPosition(day,minute){
 const rad=Math.PI/180,lat=30.62*rad,lon=76.37
 const g=2*Math.PI/365*(day-1+minute/1440-.5),{sin,cos,asin,atan2}=Math
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const hour=(minute+eq+4*lon-330-720)*rad/4
 const up=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(hour)
 const east=-cos(dec)*sin(hour),north=cos(lat)*sin(dec)-sin(lat)*cos(dec)*cos(hour)
 const az=(atan2(east,north)/rad+360)%360,alt=asin(up)/rad
 const bearing=(az-3)*rad
 const x=cos(alt*rad)*sin(bearing),z=-cos(alt*rad)*cos(bearing)
 // Kasten–Young air mass, empirical direct normal irradiance at sea level.
 const am=alt>0?1/(up+.50572*(alt+6.07995)**-1.6364):Infinity
 const dni=1353*.7**(am**.678)
 return {x,y:up,z,az,alt,dni}
}
function daylight(day){
 let a=300,b=1230
 while(solarPosition(day,a).alt<-.833)a++
 while(solarPosition(day,b).alt<-.833)b--
 return [a,b]
}
if(typeof document!=='undefined' && new URLSearchParams(location.search).has('sun')){
 document.body.classList.add('solar')
 $('sunControls').hidden=false
 $('sunPanel').hidden=false
 views['Front foyer']=[16.3,50.5,5.25,16,39,3.9]
 views['Foyer · living']=[15.7,50.4,5.25,8,38,3.8]
 views['Foyer · dining']=[17,49.2,5.25,24,42,3.7]
 views['Foyer · stairs']=[15.3,49,5.25,6,57,7]
 let photoMode=false
 const still=document.createElement('img')
 still.id='sunStill';still.alt='Front foyer looking toward the living and dining rooms';still.hidden=true
 views['Living → dining']=[11,38,5.25,24,42,3.75]
 views['Living → stairs']=[10,43.5,5.25,8.5,56,6.4]
 const selector=$('photoAngle')
 const images={foyer:'studies/foyer-sun.jpg',dining:'studies/dining-sun.jpg',stairs:'studies/stairs-sun.jpg'}
 selector.onchange=camera
 still.onload=()=>{if(photoMode)still.hidden=false}
 still.onerror=()=>switchMode(false)
 const dark=new T.Color(0)
 const mask=new T.MeshLambertMaterial({color:0xffffff})
 const original=new Map()
 function switchMode(on){
  if(on===photoMode)return
  photoMode=on
  keys.clear();drag=null
  if(on){
   const match=Array.from(selector.options).find(o=>o.text===$('angle').value)
   if(match)selector.value=match.value
   canvas.before(still)
   for(const m of S.children)if(m.isMesh&&!windows.some(o=>o.m===m)){
    original.set(m,m.material)
    m.material=mask
   }
  }else{
   for(const [m,material] of original)m.material=material
   original.clear()
   still.remove()
   const url=new URL(location.href)
   url.searchParams.delete('photo')
   if(location.protocol!=='file:')history.replaceState(null,'',url)
  }
  document.body.classList.toggle('still',on)
  selector.parentElement.hidden=$('stillNote').hidden=!on
  $('angle').parentElement.hidden=on
  $('stillMode').setAttribute('aria-pressed',on)
  $('modelMode').setAttribute('aria-pressed',!on)
  camera();updateSun()
 }
 $('stillMode').onclick=()=>switchMode(true)
 $('modelMode').onclick=()=>switchMode(false)
 function camera(){
  if(photoMode){
   const name=selector.selectedOptions[0].text
   $('angle').value=name
   go(name)
   if(still.getAttribute('src')!==images[selector.value]){
    still.hidden=true
    still.alt=name
    still.src=images[selector.value]
   }
   const url=new URL(location.href)
   url.searchParams.set('photo',selector.value)
   if(location.protocol!=='file:')history.replaceState(null,'',url)
   const w=Math.min(canvas.parentElement.clientWidth,canvas.parentElement.clientHeight*1.5)
   C.aspect=1.5;C.fov=selector.value==='foyer'?80:75;C.updateProjectionMatrix()
   R.setSize(w,w/1.5)
   still.style.width=w+'px';still.style.height=w/1.5+'px'
   return
  }
  go($('angle').value)
  C.fov=Math.min(111,2*Math.atan(Math.tan(56*Math.PI/180)/C.aspect)*180/Math.PI+10)
  resize()
 }
 $('angle').onchange=camera
 onresize=camera
 camera()
 S.updateMatrixWorld(true)
 S.fog=null
 const fill=S.children.find(m=>m.isHemisphereLight)
 const screens=[],solid=[],windows=[]
 for(const m of S.children){
  if(m.isPointLight)m.visible=false
  if(!m.isMesh)continue
  const {x,y,z}=m.position
  if(m.material===mat(glass)){
   if(x>3.6 && z<62.5 && z>11.5)continue
   const group=x<3.6&&z>33&&z<44?(y>12?'upper':'lower'):z>49&&(x<3.6||x<12)?(x<3.6?'stairW':'stairS'):'other'
   windows.push({m,group,box:new T.Box3().setFromObject(m)})
   continue
  }
  const box=new T.Box3().setFromObject(m)
  if(m.castShadow && box.max.y>.079)solid.push({m,box})
 }
 const ray=new T.Raycaster(),hits=[]
 function blocked(o){
  if(!ray.ray.intersectsBox(o.box))return false
  if(o.m.geometry===cube&&!o.m.rotation.x&&!o.m.rotation.y&&!o.m.rotation.z)return true
  hits.length=0
  o.m.raycast(ray,hits)
  return hits.length>0
 }
 const zones=[[],[],[],[]]
 function grid(i,x,z,w,d,h,n){
  for(let a=0;a<w*n;a++)for(let b=0;b<d*n;b++)
   zones[i].push(new T.Vector3(x+(a+.5)/n,h,z+(b+.5)/n))
 }
 grid(0,3.5,30.5,15,14,.08,2)
 grid(1,18.5,37,12,11,.08,2)
 grid(2,22,39.5,3,6,2.57,4)
 grid(3,3.5,58.5,8.5,4,12*rise+.01,4)
 function coverage(points){
  let count=0
  for(const pt of points){
   ray.ray.origin.copy(pt)
   if(windows.some(o=>!o.m.castShadow&&ray.ray.intersectsBox(o.box))&&!solid.some(blocked)&&!screens.some(blocked))count++
  }
  return count/points.length
 }
 const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
 const slider=$('minute'),season=$('season')
 const target=sun.target.position.set(16,8,46)
 Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,near:1,far:170})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.000035
 sun.shadow.normalBias=.009
 sun.shadow.mapSize.set(2048,2048)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 function updateSun(){
  const t=+slider.value,p=solarPosition(+season.value,t)
  const v=new T.Vector3(p.x,p.y,p.z)
  const tau=+$('transmit').value/100
  $('glassValue').textContent=Math.round(tau*100)+'%'
  screens.length=0
  for(const o of windows){
   const source=$('source').value
   const off=source!=='all'&&source!==o.group&&!(source==='stairs'&&o.group.startsWith('stair'))
   o.m.castShadow=off
   o.m.material=off?mat('#817d70'):mat(glass)
   if(off)screens.push(o)
  }
  if(photoMode){
   for(const o of windows)o.m.material=mat('#000000')
   still.style.filter='brightness('+(.34+.51*Math.sqrt(Math.max(0,p.y)))+')'
  }
  sun.position.copy(target).addScaledVector(v,85)
  sun.intensity=p.dni*tau/420
  sun.color.set(p.alt<12?0xffc689:0xfff4df)
  const light=Math.sqrt(Math.max(0,p.y))
  fill.intensity=.12+.53*light
  S.background.setRGB(.08+.6*light,.1+.7*light,.17+.83*light)
  if(photoMode){
   fill.intensity=0
   S.background.copy(dark)
   sun.intensity=p.dni*tau/740
   sun.color.set(p.alt<18?0xff983f:0xffd68c)
  }
  R.shadowMap.needsUpdate=true;dirty=true
  ray.ray.direction.copy(v)
  const watts=p.dni*tau*Math.max(0,p.y)
  $('timeNow').textContent=clock(t)+' IST'
  $('direction').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(p.az/45)%8]+' '+p.az.toFixed(1)+'°  ·  altitude '+p.alt.toFixed(1)+'°'
  $('needle').style.transform='rotate('+(p.az-3)+'deg)'
  $('power').textContent=Math.round(watts)+' W/m²'
  $('westFace').textContent=Math.round(p.dni*tau*Math.max(0,-p.x))
  $('southFace').textContent=Math.round(p.dni*tau*Math.max(0,p.z))
  zones.forEach((points,i)=>{
   const f=watts>0?coverage(points):0
   $('bar'+i).value=f
   $('area'+i).textContent=(100*f).toFixed(1)+'%'
   $('mean'+i).textContent=Math.round(f*watts)
  })
 }
 let timer
 function pause(){clearInterval(timer);timer=null;$('animate').textContent='▶ Play'}
 function dates(){
  pause()
  const [a,b]=daylight(+season.value)
  slider.min=a;slider.max=b
  $('dawn').textContent=clock(a);$('dusk').textContent=clock(b)
  updateSun()
 }
 season.onchange=dates
 slider.oninput=()=>{pause();updateSun()}
 $('source').onchange=updateSun
 $('transmit').oninput=updateSun
 $('animate').onclick=()=>{
  if(timer)return pause()
  if(+slider.value>=+slider.max)slider.value=slider.min
  $('animate').textContent='Ⅱ Pause'
  timer=setInterval(()=>{
   slider.value=+slider.value+5;updateSun()
   if(+slider.value>=+slider.max)pause()
  },180)
 }
 $('noon').onclick=()=>{pause();slider.value=750;updateSun()}
 $('late').onclick=()=>{pause();slider.value=960;updateSun()}
 $('details').onclick=()=>{pause();$('method').showModal()}
 addEventListener('keydown',e=>{if(photoMode||e.target.matches('input,select')||$('method').open)e.stopImmediatePropagation()},true)
 dates()
 const requested=new URLSearchParams(location.search).get('photo')
 if(requested!==null){
  if(Object.hasOwn(images,requested))$('angle').value=Array.from(selector.options).find(o=>o.value===requested).text
  switchMode(true)
 }
 document.title='Sunlight simulator · Sirhind'
}
