import * as THREE from 'three';
// One normalized shoe coordinate system shared by the exhibition and viewer.
export function prepareShoe(gltf,p,maxLength=2.55){
 const src=gltf.scene.getObjectByName('Right_Shoe')||gltf.scene;src.updateWorldMatrix(true,true);
 const box=new THREE.Box3().setFromObject(src),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());if(box.isEmpty())throw Error('Modelo vacío: '+p.id);
 const root=new THREE.Group();src.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;const m=new THREE.Mesh(o.geometry,o.material);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.position.sub(center);root.add(m)});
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
