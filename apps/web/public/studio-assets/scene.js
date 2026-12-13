const T=THREE, {sin,cos,sqrt,PI,abs,exp}=Math
const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,W/H,1,6000)
camera.position.z=3070
const garment=new T.Group()
scene.add(garment,new T.HemisphereLight(0xfffaf5,0xe2dfef,1.12))
function light(x,y,z,p){let l=new T.DirectionalLight(0xffffff,p);l.position.set(x,y,z);scene.add(l)}
light(-4,6,5,1.72);light(4,3,-2,1.32);light(3,0,4,.35)
const half=960,loop=1920,radius=160,flat=480-radius*PI/2
const wrap=x=>((x%loop)+loop)%loop
const artwork=document.createElement('canvas')
artwork.width=loop;artwork.height=H
const ink=new T.CanvasTexture(artwork)
ink.colorSpace=T.SRGBColorSpace
ink.wrapS=T.RepeatWrapping
ink.anisotropy=4
const loader=new GLTFLoader()
const cache=new Map()
let yaw=-.62,pitch=.04,side=0,long=false,classic=true,fit='tee'
const options={
 tee:{width:.51,depth:.41,center:-.025,ratio:.92},
 hoodie:{width:.457,depth:.37,center:0,ratio:.83},
 sweatshirt:{width:.52,depth:.37,center:-.015,ratio:.9}
}
function printScale(){return options[fit].ratio}
// Preserve the garment's original texture coordinates. Sample a second, continuous
// wrap around the torso for artwork, with the join on the left side.
function printable(mesh,key){
 const m=mesh.material,profile=options[key]
 m.metalness=0;m.roughness=1;m.side=T.DoubleSide
 m.onBeforeCompile=shader=>{
  shader.uniforms.designMap={value:ink}
  shader.uniforms.profile={value:new T.Vector3(profile.width,profile.depth,profile.center)}
  shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
  shader.fragmentShader='varying vec3 localPoint; uniform sampler2D designMap; uniform vec3 profile;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 radial=vec2(localPoint.x,localPoint.z-profile.z)/profile.xy;
   float theta=atan(radial.x,radial.y);
   float u=.25+(theta+.05*sin(2.*theta))/6.28318530718;
   float v=.5+localPoint.y/2.09;
   vec4 layer=texture2D(designMap,vec2(u,v));
   float mask=1.-smoothstep(1.035,1.10,abs(radial.x));
   diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,layer.a*mask);
  `)
 }
}
async function loadFit(key){
 if(!cache.has(key))cache.set(key,loader.loadAsync('/models/'+key+'.glb').then(({scene:root})=>{
  root.traverse(o=>{if(o.isMesh)printable(o,key)})
  const bounds=new T.Box3().setFromObject(root)
  const scale=1090/bounds.getSize(new T.Vector3()).y
  root.scale.setScalar(scale)
  root.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
  return root
 }))
 return cache.get(key)
}
async function changeFit(key){
 const select=$('#fit')
 select.disabled=true
 $('#msg').textContent='Загружаем модель…'
 try{
  const root=await loadFit(key)
  garment.clear();garment.add(root)
  fit=key;classic=key==='tee';long=!classic
  select.value=key;$('#msg').textContent=''
  render()
 }catch(err){
  cache.delete(key);select.value=fit;console.error(err)
  $('#msg').textContent='Не удалось загрузить модель. Обновите страницу.'
 }finally{select.disabled=false}
}
function paint(){
 garment.rotation.set(pitch,yaw,0,'XYZ')
 renderer.render(scene,camera)
}
function update3d(){
 let c=artwork.getContext('2d')
 c.clearRect(0,0,loop,H)
 drawLayers(c)
 if(grid)guides(c)
 ink.needsUpdate=true
 garment.traverse(o=>{if(o.isMesh)o.material.color.set(state.color)})
 paint()
 document.querySelectorAll('.angles button').forEach((el,i)=>el.classList.toggle('on',i===side))
}
function face(i){side=i;yaw=i*PI;pitch=0;if(mode===7){render();return}idx=-1;openTool(0)}
let hold,frame
view.onpointerdown=e=>{if(mode===7||drag||hold||e.isPrimary===false)return;view.setPointerCapture(e.pointerId);hold=[e.clientX,e.clientY,yaw,pitch]}
view.onpointermove=e=>{if(!hold||mode===7)return
 yaw=hold[2]+(e.clientX-hold[0])*6/view.clientWidth;pitch=clamp(hold[3]+(e.clientY-hold[1])*4/view.clientHeight,-1.2,1.2)
 if(!frame)frame=requestAnimationFrame(()=>{frame=null;paint()})}
view.onlostpointercapture=()=>{if(!hold)return;hold=null;let i=cos(yaw)<0?1:0;if(i!==side){side=i;idx=-1;openTool(0)}}
const initial=new URLSearchParams(location.search).get('garment')
changeFit(Object.hasOwn(options,initial)?initial:'tee')

function copies(l,fn){
 const span=(abs(cos(l.a))*l.w+abs(sin(l.a))*height(l))/2+120
 for(let x=l.x-loop*Math.floor((l.x+span)/loop);x<loop+span;x+=loop)fn({...l,x})
}
function drawLayers(c){
 for(let layer of state.items)copies(layer,l=>{
 c.save();c.translate(l.x,l.y);c.scale(1,printScale());c.rotate(l.a);if(l.flip)c.scale(-1,1)
 let h=height(l);c.drawImage(images[l.src],-l.w/2,-h/2,l.w,h);c.restore()
 })
}
function guides(c){
 c.save();c.strokeStyle='#8888';c.lineWidth=3;c.setLineDash([14,12])
 for(let x=240;x<loop;x+=240)c.strokeRect(x,0,0,H)
 for(let y=240;y<H;y+=240)c.strokeRect(0,y,loop,0)
 c.setLineDash([]);c.fillStyle='#ff623c'
 for(let x of [0,960,1920])c.fillRect(x-5,0,10,H)
 c.restore()
}
function focusPrint(l){
 l.x=wrap(l.x);l.side=Number(l.x>=half)
 let d=wrap(l.x)-480
 if(d>960)d-=loop
 yaw=-Math.sign(d)*Math.min(PI,Math.max(0,(abs(d)-flat)/radius))
 pitch=0
}
function place(x){
 let l=current();l.x=x
 if(x%half===0)l.y=clamp(l.y,800,900)
 focusPrint(l);side=l.side;record()
}
