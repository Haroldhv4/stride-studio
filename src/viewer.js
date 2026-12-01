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
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(37,1,.01,60), pivot=new THREE.Group();scene.add(pivot);
 const pmrem=new THREE.PMREMGenerator(renderer), env=new RoomEnvironment(), target=pmrem.fromScene(env,.05);scene.environment=target.texture;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xfff4e4,0x222b37,.38));
 const key=new THREE.DirectionalLight(0xfff4e8,3.1);key.position.set(-3,4,4);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffffff,3.2);rim.position.set(3,2,-3);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xc6d9ff,.85);fill.position.set(-3,1,4);scene.add(fill);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=1;orbit.maxDistance=9;orbit.enabled=false;
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const cache=new Map();let product=null, groups=[], unknown=[], visible=false, frame=0, activeMode='hero', animVersion=0, desiredTilt=[0,0], fraction=0, loadVersion=0, moving=false, modelExtent=new THREE.Vector3(2.3,1,1);
 const cameraHome=new THREE.Vector3(-.95,.7,3.75), aimHome=new THREE.Vector3(0,0,0);
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(visible)renderer.render(scene,camera)}}
 const ro=new ResizeObserver(resize);ro.observe(host);
 function get(p){if(!cache.has(p.id)){const promise=loader.loadAsync(new URL('../'+p.model,import.meta.url).href).catch(e=>{cache.delete(p.id);throw e});cache.set(p.id,promise)}return cache.get(p.id)}
 function resetParts(){for(const g of groups)g.position.set(0,0,0);for(const g of unknown)g.position.set(0,0,0);fraction=0}
 function pose(pos,aim){camera.position.copy(pos);orbit.target.copy(aim);camera.lookAt(aim);orbit.update()}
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
  const m=new THREE.Mesh(o.geometry,o.material);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);
  (kind<0?other:slots[kind]).add(m);if(kind<0)unclassified++;else count[kind]++;
 });
 const extent=new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
 if(count.reduce((a,b)=>a+b,0)+unclassified===0)throw Error('No se encontraron mallas renderizables.');
 return{root,slots,other,count,unclassified,extent}
 }
 async function load(p){const version=++loadVersion;if(product?.id===p.id)return;const g=await get(p);if(version!==loadVersion)return;const f=flatten(g,p);pivot.clear();pivot.add(f.root);groups=f.slots;unknown=[f.other];modelExtent=f.extent;product={id:p.id,count:f.count,unclassified:f.unclassified};resetParts();pivot.rotation.set(0,0,0);key.color.set('#fff0d7');rim.color.set(p.accent);desiredTilt=[0,0];}
 function render(){if(!visible)return;frame=requestAnimationFrame(render);if(activeMode==='hero'&&!moving){pivot.rotation.x+=(desiredTilt[0]-pivot.rotation.x)*.09;pivot.rotation.y+=(desiredTilt[1]-pivot.rotation.y)*.09}if(orbit.enabled)orbit.update();renderer.render(scene,camera)}
 function show(){visible=true;resize();if(!frame)render()}
 function hide(){moving=false;visible=false;cancelAnimationFrame(frame);frame=0;animVersion++;loadVersion++;orbit.enabled=false}
 function tween(ms,fn){const id=++animVersion;return new Promise(resolve=>{const start=performance.now();function tick(now){if(id!==animVersion){resolve(false);return}const t=reduced?1:Math.min(1,(now-start)/ms),q=t*t*(3-2*t);fn(q);if(t<1)requestAnimationFrame(tick);else resolve(true)}requestAnimationFrame(tick)})}
 function cameraTo(pos,aim,ms=600){const p=camera.position.clone(),t=orbit.target.clone();return tween(ms,q=>pose(p.clone().lerp(pos,q),t.clone().lerp(aim,q)))}
 function explode(amount){fraction=Math.max(0,Math.min(1,amount));const present=product?.count.map((c,i)=>c?i:-1).filter(i=>i>=0)||[];if(present.length<2)return;
 // Only complete, classified mesh groups move. Unidentified geometry stays in place.
 const spacing=.66;const middle=(present.length-1)/2;present.forEach((id,i)=>{groups[id].position.y=(i-middle)*spacing*fraction});}
 async function mode(next){animVersion++;orbit.enabled=false;desiredTilt=[0,0];const previous=activeMode;activeMode=next;const parts=product?.count.map((c,i)=>c?labels[i]:null).filter(Boolean)||[];
 if(fraction>.001){const from=fraction;await tween(400,q=>explode(from*(1-q)));resetParts()}
 pivot.rotation.set(0,0,0);pivot.position.set(0,0,0);
 if(next==='layers'){const side=new THREE.Vector3(-.55,.65,5.25);const p=camera.position.clone(),a=orbit.target.clone();moving=true;await tween(850,q=>{pose(p.clone().lerp(side,q),a.clone().lerp(aimHome,q));pivot.position.y=-.43*Math.sin(q*Math.PI);pivot.rotation.y=.62*Math.sin(q*Math.PI);pivot.rotation.z=-.15*Math.sin(q*Math.PI)});pivot.position.y=0;pivot.rotation.set(0,0,0);if(parts.length>=2)await tween(1250,q=>explode(.7*q));moving=false;resize();renderer.render(scene,camera);return{parts}}
 if(next==='macro'){await macro('material');return{parts}}
 const fit=cameraHome.clone().multiplyScalar(Math.max(.86,1.35/Math.max(.78,camera.aspect)));await cameraTo(fit,aimHome,previous===next?250:600);orbit.enabled=next==='orbit';resize();renderer.render(scene,camera);return{parts}}
 async function macro(which){
 if(!product)return;orbit.enabled=false;moving=true;pivot.rotation.set(0,0,0);pivot.updateMatrixWorld(true);
 const ray=new THREE.Raycaster();
 const targets={material:[new THREE.Vector3(-.35,.12,0),new THREE.Vector3(0,.1,1)],costura:[new THREE.Vector3(.55,.06,0),new THREE.Vector3(.3,.15,1)],suela:[new THREE.Vector3(.20,0,0),new THREE.Vector3(.05,-1,.10)]};
 const [focus,dir]=targets[which]||targets.material;dir.normalize();
 ray.set(focus.clone().addScaledVector(dir,5),dir.clone().negate());
 const hit=ray.intersectObject(pivot,true).find(x=>x.object.isMesh);
 const target=hit?hit.point:focus,position=target.clone().addScaledVector(dir,.87);
 const from=camera.position.clone(),aim=orbit.target.clone();await tween(1150,q=>{const pos=from.clone().lerp(position,q);pos.addScaledVector(dir,.36*Math.sin(q*Math.PI));pose(pos,aim.clone().lerp(target,q))});
 moving=false;orbit.enabled=true;resize();renderer.render(scene,camera);
 }
 // Gallery previews: same mesh and lighting, one shoe only; no external imagery.
 async function preview(p){
  const version=loadVersion;const gltf=await get(p);if(visible||version!==loadVersion)return null;
  const {root}=flatten(gltf,p),oldSize=renderer.getSize(new THREE.Vector2()),oldRatio=renderer.getPixelRatio(),oldAspect=camera.aspect,oldCamera=camera.position.clone(),oldAim=orbit.target.clone(),wasVisible=pivot.visible;
  try{
   pivot.visible=false;scene.add(root);
   renderer.setPixelRatio(1);renderer.setSize(600,380,false);camera.aspect=600/380;camera.updateProjectionMatrix();
   camera.position.set(-.45,.52,4.35);camera.lookAt(0,0,0);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/webp',.96);
  }finally{scene.remove(root);pivot.visible=wasVisible;renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);camera.aspect=oldAspect;camera.updateProjectionMatrix();pose(oldCamera,oldAim)}
 }
 // Read the rendered buffer immediately, before it is presented. Used by the smoke test.
 function hasPixels(){if(!visible||!product)return false;renderer.render(scene,camera);const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(w<1||h<1)return false;const data=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);let count=0;for(let i=3;i<data.length;i+=4)if(data[i]>20&&++count>1000)return true;return false}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();hide();host.hidden=true;document.getElementById('hero').hidden=false;const status=document.getElementById('modelStatus');status.hidden=false;status.textContent='Se perdió el contexto WebGL. Puedes continuar con la imagen del producto.'});

 async function exit(dir){orbit.enabled=false;moving=true;const pos=pivot.position.clone(),rot=pivot.rotation.clone();await tween(460,q=>{pivot.position.set(pos.x-dir*2.1*q,pos.y+.32*q,pos.z-.65*q);pivot.rotation.set(rot.x+.26*q,rot.y-dir*1.65*q,rot.z-dir*.23*q);pivot.scale.setScalar(1-.28*q)});pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1);moving=false}
 async function enter(dir){orbit.enabled=false;moving=true;pivot.position.set(dir*2.0,.25,-.6);pivot.rotation.set(.2,dir*1.35,dir*.15);pivot.scale.setScalar(.72);await tween(760,q=>{pivot.position.set(dir*2*(1-q),.25*(1-q),-.6*(1-q));pivot.rotation.set(.2*(1-q),dir*1.35*(1-q),dir*.15*(1-q));pivot.scale.setScalar(.72+.28*q)});pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1);moving=false}

 return {load,show,hide,mode,macro,explode,preview,hasPixels,exit,enter,tilt(x,y){if(activeMode==='hero'&&!reduced)desiredTilt=[(.5-y)*.22,(x-.5)*.45]}};
}
