import {readFile,stat} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../src/products.js',import.meta.url),'utf8');const context={window:{},location:{search:''},URLSearchParams};vm.runInNewContext(source,context);
const models=context.window.STRIDE_MODELS,photos=context.window.STRIDE_PHOTOS;
if(models.length!==16||photos.length!==10)throw Error('Catálogo incompleto');
const unique=a=>new Set(a.map(p=>p.id)).size===a.length;if(!unique(models)||!unique(photos))throw Error('ID duplicado');
for(const p of models){const bytes=await readFile(new URL('../'+p.model,import.meta.url));if(bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('GLB inválido: '+p.id);const n=bytes.readUInt32LE(12),g=JSON.parse(bytes.toString('utf8',20,20+n));if(!g.meshes?.length)throw Error('GLB sin mallas: '+p.id);const s=await stat(new URL('../'+p.poster,import.meta.url));if(!s.size)throw Error('Poster vacío: '+p.id);console.log(p.id,g.meshes.length+' mallas')}
for(const p of photos)for(const suffix of ['', '-macro-material','-macro-costura','-macro-suela']){const b=await readFile(new URL('../assets/'+p.id+suffix+'.webp',import.meta.url));if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw Error('WebP inválido: '+p.id+suffix)}
console.log('Catálogos verificados: 16 GLB y 10 diseños editoriales.');
