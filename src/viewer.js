import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepareShoe, partIndex} from './shoe-space.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const labels=['Suela','Mediasuela','Plantilla','Exterior','Cordones / ajuste'];
export function classifyMaterial(name){
 const n=name.toLowerCase().replace(/[_-]/g,' ');
 if(/out\s*sole|tread|rubber\s*pad|lug|heel\s*block|stacked\s*heel/.test(n))return 0;
 if(/mid\s*sole|foam|cup\s*sole|welt|cork/.test(n))return 1;
 if(/in\s*sole|footbed|sock\s*liner/.test(n))return 2;
 if(/lace|eyelet|buckle|strap|bow|toggle/.test(n))return 4;
 if(/upper|knit|leather|canvas|mesh|suede|collar|tongue|lining|panel|film|toe\s*cap|heel\s*tab/.test(n))return 3;
 if(/sole|rubber/.test(n))return 0;
 return -1;
}
export function createViewer(host){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})}catch{throw Error('WebGL no está disponible en este navegador.')}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.83;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(37,1,.01,60), pivot=new THREE.Group();scene.add(pivot);
 const pmrem=new THREE.PMREMGenerator(renderer), env=new RoomEnvironment(), target=pmrem.fromScene(env,.05);scene.environment=target.texture;scene.environmentIntensity=.48;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xfff4e4,0x222b37,.28));
 const key=new THREE.DirectionalLight(0xfff4e8,2.15);key.position.set(-3,4,2.4);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffffff,1.18);rim.position.set(3,2,-3);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xc6d9ff,.30);fill.position.set(-3,1,4);scene.add(fill);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=1;orbit.maxDistance=9;orbit.enabled=false;
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const cache=new Map();let product=null, groups=[], unknown=[], visible=false, frame=0, activeMode='hero', animVersion=0, desiredTilt=[0,0], fraction=0, loadVersion=0, moving=false, modelExtent=new THREE.Vector3(2.3,1,1);
 const cameraHome=new THREE.Vector3(-.73,.48,3.45), aimHome=new THREE.Vector3(0,0,0);
 function fittedCamera(ext=modelExtent){const t=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const width=ext.x+ext.z*.20,height=ext.y+ext.z*.12;const distance=Math.max(3.0,Math.max(width/(2*t*Math.max(.55,camera.aspect)),height/(2*t))*1.22+ext.z*.28);return cameraHome.clone().normalize().multiplyScalar(distance)}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){const old=renderer.getSize(new THREE.Vector2());if(old.x!==w||old.y!==h)renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(visible)requestRender()}}
 const ro=new ResizeObserver(resize);ro.observe(host);
 function get(p){if(!cache.has(p.id)){const promise=loader.loadAsync(new URL('../'+p.model,import.meta.url).href).catch(e=>{cache.delete(p.id);throw e});cache.set(p.id,promise)}return cache.get(p.id)}
 function prefetch(...items){for(const p of items)if(p?.model&&!cache.has(p.id))void get(p).catch(()=>{})}
 function resetParts(){for(const g of groups)g.position.set(0,0,0);for(const g of unknown)g.position.set(0,0,0);fraction=0}
 function pose(pos,aim){const damping=orbit.enableDamping;orbit.enableDamping=false;camera.position.copy(pos);orbit.target.copy(aim);camera.lookAt(aim);orbit.update();orbit.enableDamping=damping;}
 pose(cameraHome,aimHome);
 function flatten(gltf,p){
 const source=prepareShoe(gltf,p,2.55);
 const root=new THREE.Group(),slots=Array.from({length:5},()=>new THREE.Group()),other=new THREE.Group();
 slots.forEach(g=>root.add(g));root.add(other);
 const count=[0,0,0,0,0];let unclassified=0;
 source.updateWorldMatrix(true,true);
 source.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;
  const materials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m?.name||'');
  let kind=partIndex(p,materials,o.name);
  if(kind===-2)kind=classifyMaterial(materials.join(' '));
  if(kind<0&&!p.premium)kind=classifyMaterial(o.name);
  const m=new THREE.Mesh(o.geometry,o.material);m.name=o.name;o.matrixWorld.decompose(m.position,m.quaternion,m.scale);
  (kind<0?other:slots[kind]).add(m);if(kind<0)unclassified++;else count[kind]++;
 });
 const extent=new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
 if(count.reduce((a,b)=>a+b,0)+unclassified===0)throw Error('No se encontraron mallas renderizables.');
 return{root,slots,other,count,unclassified,extent}
 }
 async function load(p){const version=++loadVersion;if(product?.id===p.id)return;const g=await get(p);if(version!==loadVersion)return;const f=flatten(g,p);pivot.clear();pivot.add(f.root);groups=f.slots;unknown=[f.other];modelExtent=f.extent;product={id:p.id,count:f.count,unclassified:f.unclassified};resetParts();pivot.position.set(0,0,0);pivot.scale.setScalar(1);pivot.rotation.set(0,0,0);key.color.set('#fff0d7');rim.color.set(p.accent);desiredTilt=[0,0];}
 function requestRender(){if(visible&&!frame)frame=requestAnimationFrame(render)}
 function render(){frame=0;if(!visible)return;let more=false;if(activeMode==='hero'&&!moving){const dx=desiredTilt[0]-pivot.rotation.x,dy=desiredTilt[1]-pivot.rotation.y;pivot.rotation.x+=dx*.12;pivot.rotation.y+=dy*.12;more=Math.abs(dx)+Math.abs(dy)>.001}if(orbit.enabled&&orbit.update())more=true;renderer.render(scene,camera);if(more)requestRender()}
 orbit.addEventListener('change',requestRender);
 function show(){visible=true;resize();requestRender()}
 function hide(){moving=false;visible=false;cancelAnimationFrame(frame);frame=0;animVersion++;loadVersion++;orbit.enabled=false}
 function tween(ms,fn){const id=++animVersion;return new Promise(resolve=>{const start=performance.now();function tick(now){if(id!==animVersion){resolve(false);return}const t=reduced?1:Math.min(1,(now-start)/ms),q=t*t*(3-2*t);fn(q);requestRender();if(t<1)requestAnimationFrame(tick);else resolve(true)}requestAnimationFrame(tick)})}
 function cameraTo(pos,aim,ms=600){const p=camera.position.clone(),t=orbit.target.clone();return tween(ms,q=>pose(p.clone().lerp(pos,q),t.clone().lerp(aim,q)))}
 function explode(amount){fraction=Math.max(0,Math.min(1,amount));const present=product?.count.map((c,i)=>c?i:-1).filter(i=>i>=0)||[];if(present.length<2)return;
 // Only complete, classified mesh groups move. Unidentified geometry stays in place.
 const spacing=Math.min(.68,2.0/Math.max(1,present.length-1));const middle=(present.length-1)/2;present.forEach((id,i)=>{groups[id].position.y=(i-middle)*spacing*fraction});requestRender()}
 async function mode(next){animVersion++;orbit.enabled=false;orbit.minDistance=1;desiredTilt=[0,0];const previous=activeMode;activeMode=next;const parts=product?.count.map((c,i)=>c?labels[i]:null).filter(Boolean)||[];
 if(fraction>.001){const from=fraction;await tween(400,q=>explode(from*(1-q)));resetParts()}
 pivot.rotation.set(0,0,0);pivot.position.set(0,0,0);
 if(next==='layers'){const side=new THREE.Vector3(-.6,.45,Math.max(5.7,5.7/Math.max(.8,camera.aspect)));const p=camera.position.clone(),a=orbit.target.clone();moving=true;await tween(850,q=>{pose(p.clone().lerp(side,q),a.clone().lerp(aimHome,q));pivot.position.y=-.43*Math.sin(q*Math.PI);pivot.rotation.y=.62*Math.sin(q*Math.PI);pivot.rotation.z=-.15*Math.sin(q*Math.PI)});pivot.position.y=0;pivot.rotation.set(0,0,0);if(parts.length>=2)await tween(1250,q=>explode(.7*q));moving=false;resize();renderer.render(scene,camera);return{parts}}
 if(next==='macro'){await macro('material');return{parts}}
 const fit=fittedCamera();await cameraTo(fit,aimHome,previous===next?250:600);orbit.enabled=next==='orbit';resize();renderer.render(scene,camera);return{parts}}
 async function macro(which){
 if(!product)return;orbit.enabled=false;moving=true;orbit.minDistance=.35;pivot.rotation.set(0,0,0);pivot.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(pivot),center=bounds.getCenter(new THREE.Vector3()),ext=bounds.getSize(new THREE.Vector3());
 const direction=which==='suela'?new THREE.Vector3(.12,-1,.1):which==='costura'?new THREE.Vector3(.35,.18,1):new THREE.Vector3(-.12,.18,1);direction.normalize();
 const focus=center.clone();focus.x+=(which==='costura'?.22:which==='suela'?0:-.10)*ext.x;focus.y+=which==='suela'?0:ext.y*.07;
 // Cast against the model from outside its bounding sphere. Use the actual surface hit.
 const ray=new THREE.Raycaster(),origin=focus.clone().addScaledVector(direction,8);ray.set(origin,direction.clone().negate());
 let hit=ray.intersectObject(pivot,true).find(x=>x.object.isMesh);
 if(!hit){ray.set(center.clone().addScaledVector(direction,8),direction.clone().negate());hit=ray.intersectObject(pivot,true).find(x=>x.object.isMesh)}
 const target=hit?hit.point.clone():center.clone();
 const distance=hit?Math.max(.90,ext.x*.43):Math.max(2.3,ext.length()*1.15);
 const position=target.clone().addScaledVector(direction,distance);
 const from=camera.position.clone(),aim=orbit.target.clone();
 // Arc around the shoe before approaching; never travel in a straight line through the mesh.
 const startOffset=from.clone().sub(center),endOffset=position.clone().sub(center);
 const startAngle=Math.atan2(startOffset.x,startOffset.z),endAngle=Math.atan2(endOffset.x,endOffset.z);
 let arc=endAngle-startAngle;while(arc>Math.PI)arc-=2*Math.PI;while(arc< -Math.PI)arc+=2*Math.PI;
 await tween(950,q=>{const angle=startAngle+arc*q,r=Math.max(.4,Math.hypot(startOffset.x,startOffset.z)*(1-q)+Math.hypot(endOffset.x,endOffset.z)*q)+.38*Math.sin(Math.PI*q);const pos=new THREE.Vector3(center.x+Math.sin(angle)*r,from.y+(position.y-from.y)*q,center.z+Math.cos(angle)*r);pose(pos,aim.clone().lerp(target,q))});
 pose(position,target);moving=false;orbit.enabled=true;resize();renderer.render(scene,camera);
 }
 // Gallery previews: same mesh and lighting, one shoe only; no external imagery.
 async function preview(p){
  const version=loadVersion;const gltf=await get(p);if(visible||version!==loadVersion)return null;
  const {root}=flatten(gltf,p),oldSize=renderer.getSize(new THREE.Vector2()),oldRatio=renderer.getPixelRatio(),oldAspect=camera.aspect,oldCamera=camera.position.clone(),oldAim=orbit.target.clone(),wasVisible=pivot.visible;
  try{
   pivot.visible=false;scene.add(root);
   renderer.setPixelRatio(1);renderer.setSize(960,608,false);camera.aspect=960/608;camera.updateProjectionMatrix();
   camera.position.set(-.45,.52,4.0);camera.lookAt(0,0,0);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/webp',.96);
  }finally{scene.remove(root);pivot.visible=wasVisible;renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);camera.aspect=oldAspect;camera.updateProjectionMatrix();pose(oldCamera,oldAim)}
 }
 // Read the rendered buffer immediately, before it is presented. Used by the smoke test.
 function hasPixels(){if(!visible||!product)return false;renderer.render(scene,camera);const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(w<1||h<1)return false;const rw=Math.max(1,Math.floor(w*.8)),rh=Math.max(1,Math.floor(h*.84)),data=new Uint8Array(rw*rh*4);gl.readPixels(Math.floor((w-rw)/2),Math.floor((h-rh)/2),rw,rh,gl.RGBA,gl.UNSIGNED_BYTE,data);let count=0;for(let i=3;i<data.length;i+=4)if(data[i]>20&&++count>Math.max(70,Math.min(1000,rw*rh*.002)))return true;return false}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();hide();host.hidden=true;document.getElementById('hero').hidden=false;const status=document.getElementById('modelStatus');status.hidden=false;status.textContent='Se perdió el contexto WebGL. Puedes continuar con la imagen del producto.'});

 async function exit(dir){orbit.enabled=false;moving=true;const pos=pivot.position.clone(),rot=pivot.rotation.clone();await tween(460,q=>{pivot.position.set(pos.x-dir*2.1*q,pos.y+.32*q,pos.z-.65*q);pivot.rotation.set(rot.x+.26*q,rot.y-dir*1.65*q,rot.z-dir*.23*q);pivot.scale.setScalar(1-.28*q)});moving=false}
 async function enter(dir){orbit.enabled=false;moving=true;pivot.position.set(dir*2.0,.25,-.6);pivot.rotation.set(.2,dir*1.35,dir*.15);pivot.scale.setScalar(.72);await tween(760,q=>{pivot.position.set(dir*2*(1-q),.25*(1-q),-.6*(1-q));pivot.rotation.set(.2*(1-q),dir*1.35*(1-q),dir*.15*(1-q));pivot.scale.setScalar(.72+.28*q)});pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1);moving=false}

 async function switchProduct(p,dir,onSwap){
  // Preload before the outgoing product moves: a slow network never leaves the stage empty.
  await get(p);
  if(activeMode!=='hero'||fraction>.001)await mode('hero');
  await exit(dir);await load(p);activeMode='hero';desiredTilt=[0,0];pose(fittedCamera(),aimHome);
  onSwap();await enter(dir);requestRender();
 }
 return {load,show,hide,mode,macro,explode,preview,hasPixels,exit,enter,switchProduct,prefetch,tilt(x,y){if(activeMode==='hero'&&!reduced){desiredTilt=[(.5-y)*.22,(x-.5)*.45];requestRender()}}};
}
