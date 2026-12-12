"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";

type PrintLayer = {previewUrl:string;placement:string;position:number;width:number;height:number;rotation:number;horizontal:number};
type Props = { prints?:PrintLayer[]; garment: string; color: string; previewUrl: string; placement: string; position: number; width: number; height: number; rotation: number; horizontal: number };
const assetPath: Record<string,string> = {"Футболка":"/models/tee.glb","Худи":"/models/hoodie.glb","Свитшот":"/models/sweatshirt.glb"};
function normalize(root:THREE.Object3D){
  const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=1.65/Math.max(size.y,size.x);
  const wrapper=new THREE.Group();wrapper.add(root);wrapper.scale.setScalar(scale);wrapper.position.copy(center.multiplyScalar(-scale));wrapper.updateMatrixWorld(true);return wrapper;
}
function tint(root:THREE.Object3D,color:string){
  root.traverse(o=>{if(o instanceof THREE.Mesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m instanceof THREE.MeshStandardMaterial){m.color.set(color);m.roughness=Math.max(.75,m.roughness);m.metalness=0;}}});
}
function dispose(root:THREE.Object3D){root.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{for(const v of Object.values(m))if(v instanceof THREE.Texture)v.dispose();m.dispose();});}});}
export function Garment3D(props:Props){
  const host=useRef<HTMLDivElement>(null);
  const sceneRef=useRef<{scene:THREE.Scene;camera:THREE.PerspectiveCamera;controls:OrbitControls;model:THREE.Group;print:THREE.Mesh;texture:THREE.Texture|null;layers:THREE.Group}|null>(null);
  const [failed,setFailed]=useState(false);
  const [ready,setReady]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [assetError,setAssetError]=useState(false);
  const colorRef=useRef(props.color);colorRef.current=props.color;
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
    renderer.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:none";
    el.appendChild(renderer.domElement);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(0,.15,3.8);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.minDistance=2;controls.maxDistance=5.5;controls.target.set(0,.15,0);
    scene.add(new THREE.HemisphereLight(0xffffff,0x777777,2.0));
    const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2,4,4);scene.add(key);
    const rim=new THREE.DirectionalLight(0xffffff,1.2);rim.position.set(-3,2,-3);scene.add(rim);
    const model=new THREE.Group();scene.add(model);
    const print=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2}));
    print.visible=false;scene.add(print);
    const layers=new THREE.Group();scene.add(layers);sceneRef.current={scene,camera,controls,model,print,texture:null,layers};
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    let frame=0;const draw=()=>{frame=requestAnimationFrame(draw);controls.update();renderer.render(scene,camera);};draw();setReady(true);
    const lost=(e:Event)=>{e.preventDefault();setFailed(true);};renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();renderer.domElement.removeEventListener("webglcontextlost",lost);sceneRef.current?.texture?.dispose();dispose(scene);renderer.dispose();renderer.domElement.remove();sceneRef.current=null;};
  },[]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s)return;
    let active=true;setLoaded(false);setAssetError(false);s.print.visible=false;
    for(const child of [...s.model.children]){s.model.remove(child);dispose(child);}
    new GLTFLoader().load(assetPath[props.garment]||assetPath["Футболка"],g=>{
      if(!active){dispose(g.scene);return;}
      const root=normalize(g.scene);s.model.add(root);tint(root,colorRef.current);s.model.updateMatrixWorld(true);setLoaded(true);
    },undefined,()=>{if(active)setAssetError(true);});
    return()=>{active=false;};
  },[ready,props.garment]);
  useEffect(()=>{const s=sceneRef.current;if(s)tint(s.model,props.color);},[ready,loaded,props.color]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s)return;const m=s.print.material as THREE.MeshStandardMaterial;
    let active=true;s.print.visible=false;s.texture?.dispose();s.texture=null;m.map=null;m.needsUpdate=true;
    if(!props.prints&&props.previewUrl)new THREE.TextureLoader().load(props.previewUrl,t=>{if(!active){t.dispose();return;}t.colorSpace=THREE.SRGBColorSpace;s.texture=t;m.map=t;m.needsUpdate=true;s.print.visible=loaded;},undefined,()=>{if(active)s.print.visible=false;});
    return()=>{active=false;};
  },[ready,loaded,props.previewUrl,!!props.prints]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s)return;
    s.print.visible=false;
    if(!loaded||props.prints)return;
    const back=props.placement==="Спина", sleeve=props.placement.includes("плече")||props.placement==="На рукаве";
    const side=props.placement==="На правом плече"?1:-1;
    const sign=back?-1:1;
    const x=(sleeve?side*.57:props.placement==="Слева на груди"?-.19:0)+props.horizontal/200;
    const y=sleeve?.30:(50-props.position)/65-(props.garment==="Худи"?.18:0);
    const ray=new THREE.Raycaster(new THREE.Vector3(x,y,sign*3),new THREE.Vector3(0,0,-sign));
    const hit=ray.intersectObject(s.model,true).find(h=>h.object instanceof THREE.Mesh && h.face);
    s.print.geometry.dispose();s.print.geometry=new THREE.BufferGeometry();
    if(!hit||!(hit.object instanceof THREE.Mesh)||!hit.face)return;
    const normal=hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize();
    if(normal.z*sign<0)normal.negate();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),props.rotation*Math.PI/180));
    const orientation=new THREE.Euler().setFromQuaternion(q);
    s.print.geometry=new DecalGeometry(hit.object,hit.point,orientation,new THREE.Vector3(props.width/50,props.height/50,.12));
    s.print.visible=!!s.texture;
  },[ready,loaded,props.placement,props.position,props.width,props.height,props.rotation,props.horizontal,props.garment]);
  const layerKey=JSON.stringify(props.prints?.map(({previewUrl,placement,position,width,height,rotation,horizontal})=>({previewUrl,placement,position,width,height,rotation,horizontal}))||[]);
  useEffect(()=>{
    const s=sceneRef.current;if(!s||!loaded)return;
    const items=JSON.parse(layerKey) as PrintLayer[];let active=true;
    items.forEach((p,i)=>{
      const back=p.placement==="Спина",sleeve=p.placement.includes("плече")||p.placement==="На рукаве";
      const side=p.placement==="На правом плече"?1:-1,sign=back?-1:1;
      const x=(sleeve?side*.57:p.placement==="Слева на груди"?-.19:0)+p.horizontal/200;
      const y=sleeve?.30:(50-p.position)/65-(props.garment==="Худи"?.18:0);
      const hit=new THREE.Raycaster(new THREE.Vector3(x,y,sign*3),new THREE.Vector3(0,0,-sign)).intersectObject(s.model,true).find(h=>h.object instanceof THREE.Mesh&&h.face);
      if(!hit||!(hit.object instanceof THREE.Mesh)||!hit.face)return;
      const normal=hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize();
      if(normal.z*sign<0)normal.negate();
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
      q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),p.rotation*Math.PI/180));
      const mesh=new THREE.Mesh(new DecalGeometry(hit.object,hit.point,new THREE.Euler().setFromQuaternion(q),new THREE.Vector3(p.width/50,p.height/50,.12)),new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2-i,polygonOffsetUnits:-2-i}));
      mesh.visible=false;mesh.renderOrder=i+1;s.layers.add(mesh);
      new THREE.TextureLoader().load(p.previewUrl,t=>{if(!active){t.dispose();return;}t.colorSpace=THREE.SRGBColorSpace;mesh.material.map=t;mesh.material.needsUpdate=true;mesh.visible=true;});
    });
    return()=>{active=false;for(const child of [...s.layers.children]){s.layers.remove(child);dispose(child);}};
  },[ready,loaded,layerKey,props.garment]);
  useEffect(()=>{const s=sceneRef.current;if(!s)return;const back=props.placement==="Спина";s.camera.position.set(0,.15,back?-3.8:3.8);s.controls.update();},[ready,props.placement]);
  return <div style={{position:"relative",width:"100%",height:"100%",minHeight:0}}>
    <div ref={host} aria-label="Интерактивная 3D-модель одежды" style={{width:"100%",height:"100%"}}/>
    {(failed||assetError)?<p role="alert" style={{position:"absolute",inset:"35% 12%",textAlign:"center"}}>Не удалось загрузить 3D-модель. Параметры принта можно настроить ниже.</p>:!loaded?<p role="status" style={{position:"absolute",inset:"35% 12%",textAlign:"center"}}>Загрузка модели…</p>:<span style={{position:"absolute",bottom:8,left:0,right:0,textAlign:"center",fontSize:11,pointerEvents:"none"}}>Вращай пальцем · масштаб двумя пальцами</span>}
  </div>;
}
