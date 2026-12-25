// Sirhind, IST. NOAA fractional-year equations. Coordinates in feet, x east, y south, z up.
function sun(day,minute,bearing=2.97){
 const rad=Math.PI/180,lat=30.62*rad,t=2*Math.PI/365*(day-1+(minute/60-12)/24),c=Math.cos,s=Math.sin
 const eq=229.18*(.000075+.001868*c(t)-.032077*s(t)-.014615*c(2*t)-.040849*s(2*t))
 const dec=.006918-.399912*c(t)+.070257*s(t)-.006758*c(2*t)+.000907*s(2*t)-.002697*c(3*t)+.00148*s(3*t)
 const ha=((minute+eq+4*76.37-330)/4-180)*rad
 const E=-c(dec)*s(ha),N=c(lat)*s(dec)-s(lat)*c(dec)*c(ha),z=s(lat)*s(dec)+c(lat)*c(dec)*c(ha),b=bearing*rad
 return {x:E*c(b)-N*s(b),y:-N*c(b)-E*s(b),z,az:(Math.atan2(E,N)/rad+360)%360,alt:Math.asin(z)/rad}
}
const solids=[
[15.5,51.5,0,16,62.5,11],[21,48,0,21.5,62.5,11],[21.5,48,0,23.5,48.5,11],[28.5,48,0,31.5,48.5,11],
[21.5,49,0,23.5,62.5,3.15],[23.5,60.5,0,29.5,62.5,3.15],[29.5,52,0,31.5,62.5,3],[28.5,48.5,0,31.5,52,6.5],
[3.5,40.75,0,7.5,47.75,11],[3.5,43.66667,11,7.5,47.75,11.667],[3.5,46.5,11,31.5,63,11.667],[17.25,30.5,11,31.5,46.5,11.667],
[3.5,30.5,0,7.5,34.5,140/276*11],[12.25,37.75,2.36,15.25,43.75,2.5],[25,30.5,0,31.5,36,11],
[4,51.5,.2,10.5,54.5,1.55],[4,51.5,1.55,10.5,52.12,2.71],[4,54.5,.2,7,61.5,1.55],[4,51.5,0,4.6,61.5,2.7],[14,52.25,.35,15.5,60.75,1.57]]
for(let i=0;i<10;i++)solids.push([7.5+i*5/6,30.5,0,7.5+(i+1)*5/6,34.5,(10-i)*140/276])
for(let i=0;i<11;i++)solids.push([3.5,34.5+i*5/6,(11+i)*140/276-.667,7.5,34.5+(i+1)*5/6,(12+i)*140/276])
for(let y of [38.25,40.25,42.25])for(let x of [10.55,15.45]){
 let b=x<11?x:x+1.35
 solids.push([x,y,1.33,x+1.5,y+1.25,1.55],[b,y,1.55,b+.15,y+1.25,3.08])
}
const windows=[[31,34,9.5,16.5],[36,42,14.5,20.5],[50.5,60.5,2,10],[5.75,12.75,2,10],[24,29,3.5,10]]
function trace(S,barrier){
 const dx=S.x||1e-10,dy=S.y||1e-10,dz=S.z||1e-10,ix=1/dx,iy=1/dy,iz=1/dz
 return function(x,y,z){
 if(dz<=0||x<3.49||x>31.51||y<30.49||y>62.51)return 0
 const tx=((dx<0?3.5:31.5)-x)*ix,ty=((dy>0?62.5:30.5)-y)*iy,west=tx<ty,t=west?tx:ty
 if(t<=0||(west?dx>0:dy<0))return 0
 const u=west?y+t*dy:x+t*dx,h=z+t*dz,du=west?dy:dx,thick=.5/Math.abs(west?dx:dy)
 if(west&&z-x*ix*dz<barrier)return 0
 let id=0
 for(let j=west?0:3;j<(west?3:5);j++){
 const w=windows[j]
 if(u>w[0]&&u<w[1]&&h>w[2]&&h+dz*thick<w[3]&&u+du*thick>w[0]&&u+du*thick<w[1]){id=j+1;break}}
 if(!id)return 0
 for(const b of solids){
 if(b[5]<z||b[2]>h)continue
 const ax=(b[0]-x)*ix,bx=(b[3]-x)*ix,ay=(b[1]-y)*iy,by=(b[4]-y)*iy
 if(Math.max(.008,Math.min(ax,bx),Math.min(ay,by),(b[2]-z)*iz)<Math.min(t,Math.max(ax,bx),Math.max(ay,by),(b[5]-z)*iz))return 0
 }
 return id
 }}
