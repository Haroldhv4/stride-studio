import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {prepareShoe} from './shoe-space.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAGE=10;
export async function mountGallery(host,products,buttons,onPoster=()=>{}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;renderer.setClearColor(0,0);host.replaceChildren(renderer.domElement);host.classList.add('live');
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-8,8,5,-5,.1,50);camera.position.set(0,0,18);camera.lookAt(0,0,0);
 const pmrem=new THREE.PMREMGenerator(renderer),env=new RoomEnvironment(),map=pmrem.fromScene(env,.08);scene.environment=map.texture;scene.environmentIntensity=.65;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#e6ecf7','#3b3027',.32));
 const key=new THREE.DirectionalLight('#fff0da',1.8);key.position.set(-2,5,6);scene.add(key);
 const fill=new THREE.DirectionalLight('#d7e8ff',.55);fill.position.set(4,2,3);scene.add(fill);
 const rim=new THREE.DirectionalLight('#f3cf92',1);rim.position.set(0,5,-3);scene.add(rim);
 const spot=new THREE.SpotLight('#ffe6c0',0,3.6,Math.PI/5,.85,1.65);scene.add(spot,spot.target);let spotlightTarget=0;
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const slots=products.map((p,i)=>({p,i,group:new THREE.Group(),shoe:null,hover:0,target:0,base:0,fit:1,extent:new THREE.Vector3(),state:'idle',poster:false}));
 const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.scale(1,.25);const g=ctx.createRadialGradient(128,128,5,128,128,126);g.addColorStop(0,'#000c');g.addColorStop(.55,'#0006');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);const shadowMap=new THREE.CanvasTexture(c);
 slots.forEach(s=>{scene.add(s.group);s.group.visible=false;s.shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.24),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.75}));s.shadow.position.set(0,.018,-.1);s.shadow.visible=false;s.group.add(s.shadow)});
 let active=false,raf=0,last=0,dirty=true,page=0,epoch=0,failed=false;
 const inPage=s=>Math.floor(s.i/PAGE)===page;
 function mark(){dirty=true;if(active&&!raf&&!failed)raf=requestAnimationFrame(render)}
 function layout(){const w=host.clientWidth,h=host.clientHeight;if(w<1||h<1)return;const W=10*w/h;camera.left=-W/2;camera.right=W/2;camera.top=5;camera.bottom=-5;camera.updateProjectionMatrix();const old=renderer.getSize(new THREE.Vector2());if(old.x!==w||old.y!==h)renderer.setSize(w,h,false);
 for(const s of slots){const {x,y}=window.STRIDE_SHELF_POSITION(s.i,products.length);s.group.position.set((x-.5)*W,(.5-y)*10,0);if(s.shoe){s.fit=Math.min(W*.142/Math.max(.001,s.extent.x),1.75/Math.max(.001,s.extent.y));s.base=s.extent.y*s.fit/2+.025;s.shoe.scale.setScalar(s.fit);s.shoe.position.y=s.base;s.shadow.scale.x=(s.extent.x*s.fit)/2.1}}
 mark()}
 const ro=new ResizeObserver(layout);ro.observe(host);layout();
 function render(now){raf=0;if(!active||failed)return;const dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;let anim=false;
 for(const s of slots){if(!inPage(s)||!s.shoe)continue;s.hover+=(s.target-s.hover)*(reduced?1:1-Math.exp(-dt*9));if(Math.abs(s.hover-s.target)>.002)anim=true;s.shadow.material.opacity=.78-.36*s.hover;s.shoe.position.y=s.base+.11*s.hover;s.shoe.rotation.y=-.08+.18*s.hover;s.shoe.rotation.x=.055-.07*s.hover}
 spot.intensity+=(spotlightTarget-spot.intensity)*(reduced?1:1-Math.exp(-dt*11));if(Math.abs(spotlightTarget-spot.intensity)>.01)anim=true;
 if(dirty||anim){renderer.render(scene,camera);dirty=false;
 // Verify actual alpha coverage per product, not just a successful GLB fetch.
 const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 if(w&&h){for(const s of slots){if(!inPage(s)||s.state!=='ready'||buttons[s.i].classList.contains('model-drawn'))continue;const {x,y}=window.STRIDE_SHELF_POSITION(s.i,products.length);const rw=Math.max(1,Math.floor(w*.155)),rh=Math.max(1,Math.floor(h*.215)),rx=Math.max(0,Math.floor(w*x-rw/2)),ry=Math.max(0,Math.floor(h*(1-y-.012)));const pixels=new Uint8Array(rw*rh*4);gl.readPixels(rx,ry,rw,rh,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let count=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k]>35)count++;if(count>Math.max(30,rw*rh*.012)){buttons[s.i].classList.add('model-drawn');if(!s.poster){s.poster=true;try{const out=document.createElement('canvas');out.width=rw;out.height=rh;const cc=out.getContext('2d'),im=cc.createImageData(rw,rh);for(let row=0;row<rh;row++)im.data.set(pixels.subarray((rh-1-row)*rw*4,(rh-row)*rw*4),row*rw*4);cc.putImageData(im,0,0);onPoster(s.p,out.toDataURL('image/webp',.94))}catch{}}}}}
 host.dataset.loaded=String(slots.filter(s=>inPage(s)&&buttons[s.i].classList.contains('model-drawn')).length);
 }if(anim)raf=requestAnimationFrame(render)
 }
 const setHover=i=>{slots.forEach(s=>s.target=s.i===i?1:0);const s=slots[i];spotlightTarget=s&&inPage(s)?4.4:0;if(s){spot.position.copy(s.group.position).add(new THREE.Vector3(-.08,1.85,1.1));spot.target.position.copy(s.group.position).add(new THREE.Vector3(0,.55,0));}mark()};
 buttons.forEach((b,i)=>{b.addEventListener('pointerenter',()=>setHover(i));b.addEventListener('pointerleave',()=>setHover(-1));b.addEventListener('focus',()=>setHover(i));b.addEventListener('blur',()=>setHover(-1))});
 async function loadSlot(s){
 if(s.state==='ready'||s.state==='loading')return;
 s.state='loading';try{const gltf=await loader.loadAsync(new URL('../'+s.p.model,import.meta.url).href);const shoe=prepareShoe(gltf,s.p,2.55);shoe.rotation.y=-.08;shoe.rotation.x=.055;shoe.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(shoe);if(bounds.isEmpty())throw Error('Modelo vacío');s.extent=bounds.getSize(new THREE.Vector3());s.shoe=new THREE.Group();s.shoe.add(shoe);s.group.add(s.shoe);s.shadow.visible=true;s.state='ready';layout();mark()}catch(e){s.state='failed';console.warn('STRIDE modelo de estante',s.p.id,e);buttons[s.i].classList.remove('model-drawn')}
 }
 async function loadPage(id){const token=++epoch;const queue=slots.filter(s=>Math.floor(s.i/PAGE)===id);for(let i=0;i<queue.length;i+=2){if(token!==epoch||failed)return;await Promise.all(queue.slice(i,i+2).map(loadSlot));await new Promise(r=>setTimeout(r,20))}}
 function setPage(n){page=n;spotlightTarget=0;spot.intensity=0;host.dataset.loaded='0';for(const s of slots){s.group.visible=inPage(s);s.target=s.hover=0;buttons[s.i].classList.remove('model-drawn')}layout();void loadPage(n)}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;cancelAnimationFrame(raf);raf=0;host.classList.remove('live');buttons.forEach(b=>b.classList.remove('model-drawn'));host.dataset.loaded='0'});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{failed=false;host.classList.add('live');layout();mark()});
 return{setActive(on){active=on;if(!on){cancelAnimationFrame(raf);raf=0}else{layout();mark()}},setPage,progress(){if(!active)return;if(slots.some(s=>inPage(s)&&s.state==='loading'))mark()},get loaded(){return Number(host.dataset.loaded||0)}};
}
