"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

type Props = { garment: string; color: string; previewUrl: string; placement: string; position: number; width: number; height: number; rotation: number; horizontal: number };
function garmentMesh(long: boolean, hoodie: boolean) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xeeeeeb, roughness: .95, side: THREE.DoubleSide });
  // Open, elliptical cross-sections with soft folds, not a flat silhouette.
  function tube(rings: number[][], material = mat) {
    const n=64, vertices:number[]=[], indices:number[]=[];
    for (let j=0;j<rings.length;j++) {
      const [y,rx,rz]=rings[j];
      for(let i=0;i<=n;i++) {
        const a=i/n*Math.PI*2;
        const fold=1+.016*Math.sin(a*7+j*.6)+.012*Math.cos(a*11-j*.8);
        vertices.push(rx*Math.sin(a)*fold,y,rz*Math.cos(a)*fold);
      }
    }
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<n;i++) {
      const a=j*(n+1)+i,b=a+n+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    return new THREE.Mesh(geo,material);
  }
  const body=tube([[-.72,.49,.20],[-.65,.50,.22],[-.42,.51,.23],[-.12,.52,.24],[.18,.53,.24],[.40,.53,.22],[.55,.47,.19],[.62,.24,.14],[.60,.19,.12]]);
  group.add(body);
  for(const s of [-1,1]) {
    const len=long?.83:.39;
    const sleeve=tube([[0,.23,.20],[-len*.25,.22,.19],[-len*.75,long?.14:.20,.15],[-len,long?.12:.19,.14]]);
    sleeve.position.set(s*.48,.43,0);sleeve.rotation.z=s*.62;group.add(sleeve);
  }
  const neck=tube([[.60,.19,.12],[.65,.20,.13],[.67,.20,.13]]);
  group.add(neck);
  if(hoodie){
    const hood=tube([[.47,.26,.20],[.65,.31,.25],[.85,.30,.23],[1.02,.22,.17],[1.12,.05,.05]]);
    hood.position.z=-.14;group.add(hood);
    const pocket=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),mat);
    pocket.scale.set(.32,.15,.035);pocket.position.set(0,-.43,.235);group.add(pocket);
  }
  return group;
}
function dispose(root:THREE.Object3D){root.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose());}});}
export function Garment3D(props:Props){
  const host=useRef<HTMLDivElement>(null);
  const sceneRef=useRef<{scene:THREE.Scene;camera:THREE.PerspectiveCamera;controls:OrbitControls;model:THREE.Group;print:THREE.Mesh;texture:THREE.Texture|null}|null>(null);
  const [failed,setFailed]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:none";
    el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(0,.15,3.8);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.minDistance=2;controls.maxDistance=5.5;controls.target.set(0,.15,0);
    scene.add(new THREE.HemisphereLight(0xffffff,0x555566,2.1));
    const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(2,4,4);scene.add(key);
    const rim=new THREE.DirectionalLight(0xffffff,1.5);rim.position.set(-3,2,-3);scene.add(rim);
    const model=new THREE.Group();scene.add(model);
    const print=new THREE.Mesh(new THREE.PlaneGeometry(1,1,24,24),new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2}));
    print.visible=false;scene.add(print);
    sceneRef.current={scene,camera,controls,model,print,texture:null};
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    let frame=0;const draw=()=>{frame=requestAnimationFrame(draw);controls.update();renderer.render(scene,camera);};draw();setReady(true);
    const lost=(e:Event)=>{e.preventDefault();setFailed(true);};renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();renderer.domElement.removeEventListener("webglcontextlost",lost);sceneRef.current?.texture?.dispose();dispose(scene);renderer.dispose();renderer.domElement.remove();sceneRef.current=null;};
  },[]);
  useEffect(()=>{const s=sceneRef.current;if(!s)return;for(const child of [...s.model.children]){s.model.remove(child);dispose(child);}s.model.add(garmentMesh(props.garment!=="Футболка",props.garment==="Худи"));},[ready,props.garment]);
  useEffect(()=>{sceneRef.current?.model.traverse(o=>{if(o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial)o.material.color.set(props.color);});},[ready,props.color,props.garment]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s)return;const m=s.print.material as THREE.MeshStandardMaterial;
    let active=true;s.print.visible=false;s.texture?.dispose();s.texture=null;m.map=null;m.needsUpdate=true;
    if(props.previewUrl)new THREE.TextureLoader().load(props.previewUrl,t=>{if(!active){t.dispose();return;}t.colorSpace=THREE.SRGBColorSpace;s.texture=t;m.map=t;m.needsUpdate=true;s.print.visible=true;},undefined,()=>{if(active)s.print.visible=false;});
    return()=>{active=false;};
  },[ready,props.previewUrl]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s)return;
    const back=props.placement==="Спина", sleeve=props.placement.includes("плече")||props.placement==="На рукаве";
    const side=props.placement==="На правом плече"?1:-1;
    const w=props.width/50,h=props.height/50;
    s.print.scale.set(w,h,1);
    s.print.position.set(sleeve?side*.64:(props.placement==="Слева на груди"?-.20:0)+props.horizontal/200,(50-props.position)/65,sleeve?.19:back?-.25:.25);
    s.print.rotation.set(0,back?Math.PI:0,props.rotation*Math.PI/180);
  },[ready,props.placement,props.position,props.width,props.height,props.rotation,props.horizontal]);
  useEffect(()=>{const s=sceneRef.current;if(!s)return;const back=props.placement==="Спина";s.camera.position.set(0,.15,back?-3.8:3.8);s.controls.update();},[ready,props.placement]);
  return <div style={{position:"relative",width:"100%",height:340,minHeight:280}}>
    <div ref={host} aria-label="Интерактивная 3D-модель одежды" style={{width:"100%",height:"100%"}}/>
    {failed?<p role="alert" style={{position:"absolute",inset:"35% 12%",textAlign:"center"}}>3D недоступно на этом устройстве. Параметры принта можно настроить ниже.</p>:<span style={{position:"absolute",bottom:8,left:0,right:0,textAlign:"center",fontSize:11,pointerEvents:"none"}}>Вращай пальцем · масштаб двумя пальцами</span>}
  </div>;
}
