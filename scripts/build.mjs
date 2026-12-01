import {cp,mkdir,rm,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));const dist=path.join(root,'dist');
const needed=['node_modules/three/build/three.module.js','modelos/running-shoe.glb','modelos/court-sneaker.glb','modelos/canvas-high-top.glb','modelos/basketball-shoe.glb','modelos/slip-on-shoe.glb','modelos/trail-shoe.glb','modelos/oxford-shoe.glb','modelos/monk-strap-shoe.glb','modelos/penny-loafer.glb','modelos/ballet-flat.glb','modelos/air-force-1.glb','modelos/dunk-low.glb','modelos/gazelle.glb','modelos/air-jordan-1.glb','modelos/chuck-taylor.glb','modelos/old-skool.glb'];
for(const x of needed){try{await stat(path.join(root,x))}catch{console.error('Falta '+x+'. Ejecuta npm install y npm run prepare:models.');process.exit(1)}}
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});for(const f of ['index.html','src','assets','3d','modelos','README.md','CREDITOS.md'])await cp(path.join(root,f),path.join(dist,f),{recursive:true});await mkdir(path.join(dist,'node_modules/three'),{recursive:true});for(const f of ['build','examples/jsm','LICENSE'])await cp(path.join(root,'node_modules/three',f),path.join(dist,'node_modules/three',f),{recursive:true});console.log('Compilación estática en dist/');
