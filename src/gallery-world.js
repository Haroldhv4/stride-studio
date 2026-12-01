import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');const d=ctx.createImageData(512,512);let seed=961;
 function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){let i=(y*512+x)*4;const n=(rnd()-.5)*19+Math.sin(x*.052+y*.014)*2+Math.sin(y*.033)*2;const base=kind==='floor'?57:62;d.data[i]=base+n;d.data[i+1]=base+n+5;d.data[i+2]=base+n+8;d.data[i+3]=255}ctx.putImageData(d,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='floor'?6:8,kind==='floor'?6:4);t.anisotropy=4;return t
}
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,95,0,128,128,127);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.25,'rgba(255,255,255,.27)');g.addColorStop(.60,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
function single(gltf){const source=gltf.scene.getObjectByName('Right_Shoe')||gltf.scene;source.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(source),center=b.getCenter(new THREE.Vector3()),ext=b.getSize(new THREE.Vector3());const root=new THREE.Group();source.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;const m=new THREE.Mesh(o.geometry,o.material);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.position.sub(center);m.castShadow=true;m.receiveShadow=false;root.add(m)});const k=Math.min(1.65/Math.max(ext.x,ext.z),1.13/Math.max(.1,ext.y));root.scale.setScalar(k);root.userData.height=ext.y*k;return root}
export async function mountGallery(host,products,buttons){
 const renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#0e1419');scene.fog=new THREE.Fog('#0e1419',14,28);
 const camera=new THREE.PerspectiveCamera(34,1,.1,60),pmrem=new THREE.PMREMGenerator(renderer),env=new RoomEnvironment(),envMap=pmrem.fromScene(env,.08);scene.environment=envMap.texture;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#d3e3f4','#14171b',.62));
 const key=new THREE.DirectionalLight('#e8eefb',2.4);key.position.set(-3,7,6);scene.add(key);
 const fill=new THREE.DirectionalLight('#a5c4d7',.7);fill.position.set(5,1,5);scene.add(fill);
 const wallMap=texture('wall'),floorMap=texture('floor');
 const wallMat=new THREE.MeshStandardMaterial({map:wallMap,roughness:.88,metalness:.08,color:'#a5b6c1'});
 const floorMat=new THREE.MeshStandardMaterial({map:floorMap,roughness:.32,metalness:.28,color:'#85959f'});
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(24,12),wallMat);wall.position.set(0,3.6,-.38);scene.add(wall);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(28,27),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.06,9);scene.add(floor);
 const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(28,26),new THREE.MeshStandardMaterial({color:'#202b32',roughness:.8}));ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,6.2,8);scene.add(ceiling);
 const frameMat=new THREE.MeshStandardMaterial({color:'#252d32',metalness:.78,roughness:.28});
 for(const x of [-7.3,7.3]){const side=new THREE.Mesh(new THREE.BoxGeometry(.16,6.3,18),frameMat);side.position.set(x,3,8.4);scene.add(side)}
 const glow=glowTexture(),slots=[],loader=new GLTFLoader();
 const amber=new THREE.Color('#ff9a41'),off=new THREE.Color('#9caeb7');
 const shelfMat=new THREE.MeshStandardMaterial({color:'#36434b',metalness:.72,roughness:.27});
 const edgeMat=new THREE.MeshStandardMaterial({color:'#a4b1b6',metalness:.6,roughness:.24});
 for(let i=0;i<products.length;i++){
  const x=(i%5-2)*2.32,y=i<5?3.30:1.42;
  const group=new THREE.Group();group.position.set(x,y,0);scene.add(group);
  const slab=new THREE.Mesh(new THREE.BoxGeometry(1.92,.085,.91),shelfMat);slab.position.z=.43;group.add(slab);
  const edge=new THREE.Mesh(new THREE.BoxGeometry(1.91,.028,.025),edgeMat.clone());edge.position.set(0,-.019,.89);group.add(edge);
  const strip=new THREE.Mesh(new THREE.BoxGeometry(1.83,.018,.022),new THREE.MeshBasicMaterial({color:off,transparent:true,opacity:.25}));strip.position.set(0,-.049,.9);group.add(strip);
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(2.17,2.35),new THREE.MeshBasicMaterial({map:glow,color:'#c8e3f7',transparent:true,depthWrite:false,opacity:.65,blending:THREE.AdditiveBlending}));halo.position.set(0,.95,-.35);group.add(halo);
  const under=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.72),new THREE.MeshBasicMaterial({map:glow,color:amber,transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending}));under.position.set(0,-.29,-.33);group.add(under);
  const top=new THREE.Mesh(new THREE.BoxGeometry(.7,.022,.20),new THREE.MeshBasicMaterial({color:'#d8e8ff',transparent:true,opacity:.38}));top.position.set(0,1.53,.05);group.add(top);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.73),new THREE.MeshBasicMaterial({map:glow,color:'#000000',transparent:true,depthWrite:false,opacity:.86}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.046,.42);group.add(shadow);
  slots.push({group,edge,strip,halo,under,top,shadow,shoe:null,hover:0,target:0,x,y});
 }
 let active=false,raf=0,progress=0,dirty=true,lastTime=0,disposed=false,loaded=0,hover=-1;
 function mark(){dirty=true;if(active&&!raf)raf=requestAnimationFrame(render)}
 const v=new THREE.Vector3();
 function project(x,y,z){v.set(x,y,z).project(camera);return [(v.x*.5+.5)*host.clientWidth,(-v.y*.5+.5)*host.clientHeight]}
 function placeButtons(){
  slots.forEach((s,i)=>{const left=project(s.x-1.04,s.y+1.3,.5),right=project(s.x+1.04,s.y-.38,.5);const b=buttons[i];if(!b)return;b.style.left=left[0]+'px';b.style.top=left[1]+'px';b.style.width=Math.max(45,right[0]-left[0])+'px';b.style.height=Math.max(50,right[1]-left[1])+'px'});
 }
 function cameraPose(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  const horizontalFit=12.4/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect);
  const distance=Math.max(10.2,horizontalFit+1.15);
  const q=clamp((progress-.48)/.52,0,1);const e=q*q*(3-2*q);
  camera.position.set(0,2.73+.18*(1-e),distance+5.8*(1-e));camera.lookAt(0,2.80,-.1);camera.updateMatrixWorld();placeButtons();
 }
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cameraPose();mark()}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function render(now){
  raf=0;if(!active||disposed)return;
  const dt=Math.min(.05,Math.max(.001,(now-lastTime)/1000||.016));lastTime=now;
  let anim=false;for(const s of slots){s.hover+=(s.target-s.hover)*(reduced?1:1-Math.exp(-dt*8));if(Math.abs(s.target-s.hover)>.003)anim=true;
   s.strip.material.color.copy(off).lerp(amber,s.hover);s.strip.material.opacity=.26+.74*s.hover;s.edge.material.emissive.copy(amber);s.edge.material.emissiveIntensity=.72*s.hover;
   s.under.material.opacity=.82*s.hover;s.halo.material.opacity=.58+.3*s.hover;s.shadow.material.opacity=.84-.35*s.hover;
   if(s.shoe){s.shoe.position.y=.053+s.shoe.userData.height/2+.14*s.hover;s.shoe.rotation.y=-.10+.14*s.hover}
  }
  if(dirty||anim){renderer.render(scene,camera);dirty=false}
  if(anim)raf=requestAnimationFrame(render)
 }
 function setHover(i){hover=i;slots.forEach((s,j)=>s.target=j===i?1:0);mark()}
 buttons.forEach((b,i)=>{b.addEventListener('pointerenter',()=>setHover(i));b.addEventListener('pointerleave',()=>setHover(-1));b.addEventListener('focus',()=>setHover(i));b.addEventListener('blur',()=>setHover(-1))});
 const p=await Promise.allSettled(products.map(async(item,i)=>{const g=await loader.loadAsync(new URL('../'+item.model,import.meta.url).href);const shoe=single(g);shoe.rotation.y=-.10;shoe.position.set(0,.053+shoe.userData.height/2,.42);slots[i].group.add(shoe);slots[i].shoe=shoe;loaded++;mark()}));
 if(loaded!==products.length){ro.disconnect();renderer.dispose();host.replaceChildren();throw Error('No se cargaron los diez modelos de la galería: '+loaded)}
 host.dataset.loaded=String(loaded);
 return {setActive(value){active=value;if(!active){cancelAnimationFrame(raf);raf=0}else{resize();mark()}},progress(p){progress=p;cameraPose();mark()},get loaded(){return loaded}};
}
