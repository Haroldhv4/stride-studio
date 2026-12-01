import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.glb':'model/gltf-binary','.wasm':'application/wasm','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');const name=decodeURIComponent(u.pathname).replace(/^\/+/,''),target=path.resolve(root,name||'index.html');if(!target.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return}let p=target,s=await stat(p);if(s.isDirectory()){p=path.join(p,'index.html');s=await stat(p)}if(!s.isFile())throw Error();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('Content-Length',s.size);res.setHeader('Cache-Control','no-cache');if(req.method==='HEAD')res.end();else createReadStream(p).pipe(res)}catch{res.writeHead(404,{'Content-Type':'text/plain'}).end('Archivo no encontrado')}});server.listen(Number(process.env.PORT||5173),'127.0.0.1',()=>console.log(`STRIDE — http://localhost:${process.env.PORT||5173}`));
