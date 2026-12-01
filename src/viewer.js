import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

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
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(36,1,.01,60), pivot=new THREE.Group();scene.add(pivot);
 const pmrem=new THREE.PMREMGenerator(renderer), env=new RoomEnvironment(), target=pmrem.fromScene(env,.05);scene.environment=target.texture;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xfff4e4,0x303744,.85));
 const key=new THREE.DirectionalLight(0xffedd6,2.4);key.position.set(3,5,3);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffffff,1.6);rim.position.set(-3,1,-3);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xd5e4ff,.75);fill.position.set(-3,1,4);scene.add(fill);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=1;orbit.maxDistance=9;orbit.enabled=false;
 const loader=new GLTFLoader();const cache=new Map();let product=null, groups=[], unknown=[], visible=false, frame=0, activeMode='hero', animVersion=0, desiredTilt=[0,0], fraction=0, loadVersion=0;
 const cameraHome=new THREE.Vector3(2.85,1.27,2.35), aimHome=new THREE.Vector3(0,0,0);
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(visible)renderer.render(scene,camera)}}
 const ro=new ResizeObserver(resize);ro.observe(host);
 function get(p){if(!cache.has(p.id)){const promise=loader.loadAsync(new URL('../'+p.model,import.meta.url).href).catch(e=>{cache.delete(p.id);throw e});cache.set(p.id,promise)}return cache.get(p.id)}
 function resetParts(){for(const g of groups)g.position.set(0,0,0);for(const g of unknown)g.position.set(0,0,0);fraction=0}
 function pose(pos,aim){camera.position.copy(pos);orbit.target.copy(aim);camera.lookAt(aim);orbit.update()}
 pose(cameraHome,aimHome);
 function flatten(gltf){const source=gltf.scene.getObjectByName('Right_Shoe')||gltf.scene;source.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(source);if(box.isEmpty())throw Error('El archivo GLB no contiene geometría visible.');
 const center=box.getCenter(new THREE.Vector3()), extent=box.getSize(new THREE.Vector3());const scale=2.3/Math.max(extent.x,extent.y,extent.z);
 const root=new THREE.Group();const slots=Array.from({length:5},()=>new THREE.Group()), other=new THREE.Group();
 slots.forEach(g=>root.add(g));root.add(other);
 const count=[0,0,0,0,0];let unclassified=0;
 source.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;const materials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m?.name||'').join(' ');let kind=classifyMaterial(materials);if(kind<0)kind=classifyMaterial([o.name,o.parent?.name].filter(n=>n&&!/^mesh[\d_.-]*$/i.test(n)).join(' '));
 const m=new THREE.Mesh(o.geometry,o.material);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.position.sub(center).multiplyScalar(scale);m.scale.multiplyScalar(scale);
 (kind<0?other:slots[kind]).add(m);if(kind<0)unclassified++;else count[kind]++;});
 if(count.reduce((a,b)=>a+b,0)+unclassified===0)throw Error('No se encontraron mallas renderizables.');
 return {root,slots,other,count,unclassified};
 }
 async function load(p){const version=++loadVersion;if(product?.id===p.id)return;const g=await get(p);if(version!==loadVersion)return;const f=flatten(g);pivot.clear();pivot.add(f.root);groups=f.slots;unknown=[f.other];product={id:p.id,count:f.count,unclassified:f.unclassified};resetParts();pivot.rotation.set(0,0,0);key.color.set('#fff0d7');rim.color.set(p.accent);desiredTilt=[0,0];}
 function render(){if(!visible)return;frame=requestAnimationFrame(render);if(activeMode==='hero'){pivot.rotation.x+=(desiredTilt[0]-pivot.rotation.x)*.09;pivot.rotation.y+=(desiredTilt[1]-pivot.rotation.y)*.09}if(orbit.enabled)orbit.update();renderer.render(scene,camera)}
 function show(){visible=true;resize();if(!frame)render()}
 function hide(){visible=false;cancelAnimationFrame(frame);frame=0;animVersion++;loadVersion++;orbit.enabled=false}
 function tween(ms,fn){const id=++animVersion;return new Promise(resolve=>{const start=performance.now();function tick(now){if(id!==animVersion){resolve(false);return}const t=reduced?1:Math.min(1,(now-start)/ms),q=t*t*(3-2*t);fn(q);if(t<1)requestAnimationFrame(tick);else resolve(true)}requestAnimationFrame(tick)})}
 function cameraTo(pos,aim,ms=600){const p=camera.position.clone(),t=orbit.target.clone();return tween(ms,q=>pose(p.clone().lerp(pos,q),t.clone().lerp(aim,q)))}
 function explode(amount){fraction=Math.max(0,Math.min(1,amount));const present=product?.count.map((c,i)=>c?i:-1).filter(i=>i>=0)||[];if(present.length<2)return;
 // Only complete, classified mesh groups move. Unidentified geometry stays in place.
 const spacing=.43;const middle=(present.length-1)/2;present.forEach((id,i)=>{groups[id].position.y=(i-middle)*spacing*fraction});}
 async function mode(next){animVersion++;orbit.enabled=false;desiredTilt=[0,0];const previous=activeMode;activeMode=next;const parts=product?.count.map((c,i)=>c?labels[i]:null).filter(Boolean)||[];
 if(fraction>.001){const from=fraction;await tween(400,q=>explode(from*(1-q)));resetParts()}
 pivot.rotation.set(0,0,0);pivot.position.set(0,0,0);
 if(next==='layers'){const side=new THREE.Vector3(4.6,1.08,1.35);const p=camera.position.clone(),a=orbit.target.clone();await tween(650,q=>{pose(p.clone().lerp(side,q),a.clone().lerp(aimHome,q));pivot.position.y=-.19*Math.sin(q*Math.PI);pivot.rotation.y=.15*Math.sin(q*Math.PI)});pivot.position.y=0;pivot.rotation.y=0;if(parts.length>=2)await tween(900,q=>explode(.7*q));resize();renderer.render(scene,camera);return{parts}}
 if(next==='macro'){await macro('material');return{parts}}
 await cameraTo(cameraHome,aimHome,previous===next?250:600);orbit.enabled=next==='orbit';resize();renderer.render(scene,camera);return{parts}}
 async function macro(which){if(!product)return;const views={material:[new THREE.Vector3(2.0,.95,.25),new THREE.Vector3(0,.13,.05)],costura:[new THREE.Vector3(1.5,.68,1.58),new THREE.Vector3(0,.12,.6)],suela:[new THREE.Vector3(1.6,-1.2,.3),new THREE.Vector3(0,-.32,0)]};const [p,a]=views[which]||views.material;orbit.enabled=false;await cameraTo(p,a,740);orbit.enabled=true;resize();renderer.render(scene,camera);}

 // Gallery previews: same mesh and lighting, one shoe only; no external imagery.
 async function preview(p){
  const version=loadVersion;const gltf=await get(p);if(visible||version!==loadVersion)return null;
  const {root}=flatten(gltf),oldSize=renderer.getSize(new THREE.Vector2()),oldRatio=renderer.getPixelRatio(),oldAspect=camera.aspect,oldCamera=camera.position.clone(),oldAim=orbit.target.clone(),wasVisible=pivot.visible;
  try{
   pivot.visible=false;scene.add(root);
   renderer.setPixelRatio(1);renderer.setSize(600,380,false);camera.aspect=600/380;camera.updateProjectionMatrix();
   camera.position.set(3.0,1.45,1.85);camera.lookAt(0,0,0);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/webp',.96);
  }finally{scene.remove(root);pivot.visible=wasVisible;renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);camera.aspect=oldAspect;camera.updateProjectionMatrix();pose(oldCamera,oldAim)}
 }
 // Read the rendered buffer immediately, before it is presented. Used by the smoke test.
 function hasPixels(){if(!visible||!product)return false;renderer.render(scene,camera);const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(w<1||h<1)return false;const data=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);let count=0;for(let i=3;i<data.length;i+=4)if(data[i]>20&&++count>1000)return true;return false}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();hide();host.hidden=true;document.getElementById('hero').hidden=false;const status=document.getElementById('modelStatus');status.hidden=false;status.textContent='Se perdió el contexto WebGL. Puedes continuar con la imagen del producto.'});
 return {load,show,hide,mode,macro,explode,preview,hasPixels,tilt(x,y){if(activeMode==='hero'&&!reduced)desiredTilt=[(.5-y)*.22,(x-.5)*.45]}};
}
