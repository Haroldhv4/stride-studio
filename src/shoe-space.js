import * as THREE from 'three';
// Preserve source PBR maps; only completely untextured dielectric materials receive a subtle
// synthetic micro-grain normal/bump approximation. It is a studio finish, not measured material data.
const materialCache=new WeakMap();
let grainMap=null;
function microGrain(){
 if(grainMap)return grainMap;
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);
 let seed=2491;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,n=128+(rnd()-.5)*33+7*Math.sin(x*1.3+y*.48)+5*Math.cos(y*1.1-x*.31);im.data[i]=im.data[i+1]=im.data[i+2]=n;im.data[i+3]=255}
 ctx.putImageData(im,0,0);grainMap=new THREE.CanvasTexture(c);grainMap.wrapS=grainMap.wrapT=THREE.RepeatWrapping;grainMap.repeat.set(4,4);grainMap.anisotropy=4;return grainMap
}
function studioMaterial(m,geometry){
 if(!m||!m.isMeshStandardMaterial||!geometry.attributes.uv||m.map||m.normalMap||m.bumpMap||m.metalness>.45)return m;
 if(materialCache.has(m))return materialCache.get(m);
 const mat=m.clone();mat.name=m.name;
 if(mat.color.r>.73&&mat.color.g>.73&&mat.color.b>.73)mat.color.multiplyScalar(.86);
 mat.roughness=Math.max(.5,Math.min(.88,mat.roughness));mat.bumpMap=microGrain();mat.bumpScale=.012;mat.needsUpdate=true;materialCache.set(m,mat);return mat
}
// One normalized shoe coordinate system shared by the exhibition and viewer.
export function prepareShoe(gltf,p,maxLength=2.55){
 const src=gltf.scene.getObjectByName('Right_Shoe')||gltf.scene;src.updateWorldMatrix(true,true);
 const box=new THREE.Box3().setFromObject(src),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());if(box.isEmpty())throw Error('Modelo vacío: '+p.id);
 const root=new THREE.Group();src.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;const mats=Array.isArray(o.material)?o.material.map(m=>studioMaterial(m,o.geometry)):studioMaterial(o.material,o.geometry);const m=new THREE.Mesh(o.geometry,mats);m.name=o.name;o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.position.sub(center);root.add(m)});
 if(size.z>size.x)root.rotation.y=Math.PI/2;
 const wrapper=new THREE.Group();wrapper.add(root);wrapper.scale.setScalar(maxLength/Math.max(size.x,size.z,.001));wrapper.updateMatrixWorld(true);return wrapper
}
const rules={
 'air-force-1':{0:['Material.002','Material.010','Material.006'],1:['Material.001','Plane.003__0'],4:['Hex_fabric_Cloth','Metal','Degradable_Metal']},
 'dunk-low':{0:['Material.008'],1:['Material.009'],4:['Material.005','Material']},
 'air-jordan-1':{0:['MAT_Sole_R'],3:['MAT_Shoe_R'],4:['MAT_Laces_R']},
 'chuck-taylor':{0:['soil_bottom'],1:['SOIL','SOIL_BLACK','SOIL_FRONT'],4:['LACE','RINGS']},
 'old-skool':{0:['sole'],3:['upper','laces']}
};
export function partIndex(p,materials,name){
 if(p.anatomy===false)return -1;
 const rule=rules[p.id];if(!rule)return -2;
 for(const [key,values] of Object.entries(rule))if(materials.some(n=>values.includes(n)))return Number(key);
 return 3;
}
