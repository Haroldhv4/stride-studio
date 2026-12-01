import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const root=new URL('../modelos/',import.meta.url),ref='44305cc66454ce9ebc213f4e8cfbdf32e709370e',assets=[['dunk-low','6de593fd7f8524edd22a2dd901786dec5cdcbfdf'],['air-jordan-1','85de6d083d225f2c9b35b99d7e1073ea9fb5cbff']];
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
for(const[id,sha]of assets){const dest=new URL(id+'.glb',root);let b;try{b=await readFile(dest)}catch{}if(b&&hash(b)===sha){console.log(id,'verificado');continue}
const url='https://raw.githubusercontent.com/hardikverma22/shoe-forge/'+ref+'/public/models/'+id+'.glb',response=await fetch(url);if(!response.ok)throw Error('No se pudo recuperar '+id+': '+response.status);b=Buffer.from(await response.arrayBuffer());if(hash(b)!==sha)throw Error('Archivo diferente de la fuente: '+id);await writeFile(dest,b);console.log(id,'descargado y verificado')}
