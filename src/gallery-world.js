import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {prepareShoe} from './shoe-space.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const centers=[.137,.321,.505,.69,.876], levels=[.423,.625];
export async function mountGallery(host,products,buttons){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.84;renderer.setClearColor(0,0);host.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-8,8,5,-5,.1,50);camera.position.set(0,0,18);camera.lookAt(0,0,0);
 const pmrem=new THREE.PMREMGenerator(renderer),env=new RoomEnvironment(),map=pmrem.fromScene(env,.08);scene.environment=map.texture;scene.environmentIntensity=.62;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#e6ecf7','#3b3027',.32));
 const key=new THREE.DirectionalLight('#ffe6bf',2.05);key.position.set(-2,5,6);scene.add(key);
 const fill=new THREE.DirectionalLight('#d7e8ff',.48);fill.position.set(4,2,3);scene.add(fill);
 const rim=new THREE.DirectionalLight('#f3cf92',1.0);rim.position.set(0,5,-3);scene.add(rim);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),slots=products.map((p,i)=>({p,i,group:new THREE.Group(),shoe:null,hover:0,target:0,base:0,fit:1,extent:new THREE.Vector3()}));
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=64;const ctx=shadowCanvas.getContext('2d');ctx.save();ctx.scale(1,.25);const g=ctx.createRadialGradient(128,128,6,128,128,126);g.addColorStop(0,'rgba(0,0,0,.83)');g.addColorStop(.55,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);ctx.restore();const shadowMap=new THREE.CanvasTexture(shadowCanvas);
 slots.forEach(s=>{scene.add(s.group);s.shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.24),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.8}));s.shadow.position.set(0,.018,-.1);s.group.add(s.shadow)});
 let active=false,raf=0,last=0,dirty=true,loaded=0;
 function mark(){dirty=true;if(active&&!raf)raf=requestAnimationFrame(render)}
 function layout(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const aspect=w/h,W=10*aspect;camera.left=-W/2;camera.right=W/2;camera.top=5;camera.bottom=-5;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 slots.forEach(s=>{const x=centers[s.i%5],y=levels[Math.floor(s.i/5)];s.group.position.set((x-.5)*W,(.5-y)*10,0);
  if(s.shoe){s.fit=Math.min(W*.141/Math.max(.001,s.extent.x),1.63/Math.max(.001,s.extent.y));s.base=s.extent.y*s.fit/2+.022;s.shoe.scale.setScalar(s.fit);s.shoe.position.y=s.base;s.shadow.scale.x=(s.extent.x*s.fit)/2.1;}
  const b=buttons[s.i];b.style.left=(x*100-7.6)+'%';b.style.width='15.2%';b.style.top=(y*100-17.8)+'%';b.style.height='21.4%';b.style.setProperty('--shelf-baseline','83%')
 });mark()}
 const ro=new ResizeObserver(layout);ro.observe(host);layout();
 function render(now){raf=0;if(!active)return;const dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;let anim=false;
 for(const s of slots){s.hover+=(s.target-s.hover)*(reduced?1:1-Math.exp(-dt*9));if(Math.abs(s.hover-s.target)>.002)anim=true;if(s.shoe){s.shadow.material.opacity=.78-.36*s.hover;s.shoe.position.y=s.base+.12*s.hover;s.shoe.rotation.y=-.08+.20*s.hover;s.shoe.rotation.x=.055-.08*s.hover}}
 if(dirty||anim){renderer.render(scene,camera);dirty=false}if(anim)raf=requestAnimationFrame(render)
 }
 const setHover=i=>{slots.forEach(s=>s.target=s.i===i?1:0);mark()};
 buttons.forEach((b,i)=>{b.addEventListener('pointerenter',()=>setHover(i));b.addEventListener('pointerleave',()=>setHover(-1));b.addEventListener('focus',()=>setHover(i));b.addEventListener('blur',()=>setHover(-1))});
 const results=await Promise.allSettled(slots.map(async s=>{const gltf=await loader.loadAsync(new URL('../'+s.p.model,import.meta.url).href);const shoe=prepareShoe(gltf,s.p,2.55);shoe.rotation.y=-.08;shoe.rotation.x=.055;shoe.updateWorldMatrix(true,true);s.extent=new THREE.Box3().setFromObject(shoe).getSize(new THREE.Vector3());s.shoe=new THREE.Group();s.shoe.add(shoe);s.group.add(s.shoe);loaded++}));
 if(loaded!==products.length){ro.disconnect();renderer.dispose();host.replaceChildren();throw Error('No se cargaron los diez modelos: '+loaded)}
 layout();host.dataset.loaded=String(loaded);
 return{setActive(on){active=on;if(!on){cancelAnimationFrame(raf);raf=0}else{layout();mark()}},progress(){mark()},get loaded(){return loaded}}
}
