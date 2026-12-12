"use client";
import { useEffect, useState, type CSSProperties } from "react";

type Render = { kind: string; variant: number; url: string };
let cache: Promise<Render[]> | undefined;

async function renderGarments(): Promise<Render[]> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(320, 320, false);
  renderer.setPixelRatio(1);
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, .1, 30);
  camera.position.set(0, .1, 3.65);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(2, 4, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 1.4);
  fill.position.set(-3, 1, -2); scene.add(fill);
  const loader = new GLTFLoader();
  const result: Render[] = [];
  try {
    for (const kind of ["tee", "hoodie", "sweatshirt"]) {
      const gltf = await loader.loadAsync("/models/" + kind + ".glb");
      const root = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(root);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const span = Math.max(size.x, size.y, size.z);
      if (!Number.isFinite(span) || span <= 0) continue;
      const pivot = new THREE.Group();
      pivot.add(root);
      const scale = 1.65 / span;
      root.position.sub(center);
      pivot.scale.setScalar(scale);
      scene.add(pivot);
      try {
        for (const variant of [0, 1, 2, 3]) {
          pivot.rotation.set(.04, [-.35, .48, 2.85, 0][variant], 0);
          root.traverse(obj => {
            if (!(obj instanceof THREE.Mesh)) return;
            for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) {
              if (m instanceof THREE.MeshStandardMaterial) {
                m.color.set(["#dddddd", "#777777", "#a9a9a9", "#eeeeeb"][variant]);
                m.roughness = Math.max(.75, m.roughness);
                m.metalness = 0;
              }
            }
          });
          renderer.render(scene, camera);
          result.push({ kind, variant, url: renderer.domElement.toDataURL("image/png") });
        }
      } finally {
        scene.remove(pivot);
        root.traverse(obj => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.geometry.dispose();
          for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) {
            for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
            m.dispose();
          }
        });
      }
    }
    return result;
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
export function getRenders() {
  if (!cache) cache = renderGarments().catch(error => { cache = undefined; throw error; });
  return cache;
}
export function GarmentBackground() {
  const [images, setImages] = useState<Render[]>([]);
  useEffect(() => {
    let active = true;
    getRenders().then(items => { if (active) setImages(items.filter(item => item.variant !== 3)); }).catch(() => { /* Keep clean dark background if WebGL unavailable. */ });
    return () => { active = false; };
  }, []);
  return <div className="logo-garments realistic-logo-garments" aria-hidden="true">
    {images.length > 0 && Array.from({length: 24}, (_, i) => {
      const col=i%4, row=Math.floor(i/4);
      const item=images[(i*5+row)%images.length];
      const style = {
        "--gx": `${col*29+6+(row%2)*9}%`,
        "--gy": `${row*20+2}%`,
        "--gr": `${[-24,15,-9,24,-15,8][i%6]}deg`,
        "--gs": `${[32,37,29,34][(i+row)%4]}%`,
        "--gd": `${-(i%7)*1.1}s`
      } as CSSProperties;
      return <img key={i} src={item.url} alt="" draggable={false} style={style}/>;
    })}
  </div>;
}
