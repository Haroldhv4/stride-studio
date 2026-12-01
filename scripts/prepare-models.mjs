import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../modelos/',import.meta.url));await mkdir(root,{recursive:true});
const names=['running-shoe','court-sneaker','canvas-high-top','basketball-shoe','slip-on-shoe','trail-shoe','oxford-shoe','monk-strap-shoe','penny-loafer','ballet-flat'];
const base='https://vinish-models.pages.dev/shoes/';
function valid(b,ext){return ext==='glb'?b.length>20&&b.subarray(0,4).toString()==='glTF'&&b.readUInt32LE(4)===2&&b.readUInt32LE(8)===b.length:b.length>12&&b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP'}
async function get(name,ext){const f=path.join(root,`${name}.${ext}`);try{if(valid(await readFile(f),ext))return}catch{}const r=await fetch(`${base}${name}.${ext}`,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error(`${r.status} ${name}.${ext}`);const b=Buffer.from(await r.arrayBuffer());if(!valid(b,ext))throw Error(`Formato inválido: ${name}.${ext}`);await writeFile(f+'.tmp',b);await rename(f+'.tmp',f);console.log(`✓ ${name}.${ext} (${Math.round(b.length/1024)} KB)`)}
let errors=[];let cursor=0;const jobs=names.flatMap(n=>['glb','webp'].map(ext=>[n,ext]));await Promise.all(Array.from({length:3},async()=>{while(cursor<jobs.length){const [n,e]=jobs[cursor++];try{await get(n,e)}catch(err){errors.push(`${n}.${e}: ${err.message}`)}}}));if(errors.length){console.error('No se pudieron instalar algunos recursos:\n'+errors.join('\n'));process.exitCode=1}else console.log('Colección de diez GLB instalada correctamente.');
