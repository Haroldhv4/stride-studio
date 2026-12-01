window.STRIDE_PHOTOS=[
['retro-01','Retro 01','HERITAGE','Marfil / arena',89,'Ante y piel sintética','Una silueta retro de proporciones suaves y acabado natural.','#8c765e','#e6cba1','#fff1cd'],
['velocity','Velocity','PERFORMANCE','Grafito / negro',119,'Malla técnica','Volumen dinámico, textura técnica y suela de perfil atlético.','#263f44','#678084','#ddf49b'],
['court-07','Court 07','URBAN','Burdeos / crema',105,'Piel sintética','El carácter de la cancha, reinterpretado para la ciudad.','#622329','#ac565c','#ffdbb7'],
['suede','Suede Studio','LIFESTYLE','Taupe',95,'Ante','Una expresión esencial de la comodidad cotidiana.','#62534d','#a98e7f','#f6dbbb'],
['noir','Noir','FORMAL','Negro',139,'Piel','Un mocasín de líneas precisas y contraste sutil.','#242932','#5a616c','#eceff0'],
['terrain','Terrain','OUTDOOR','Cacao',149,'Ante y goma','Una bota robusta con textura cálida y suela marcada.','#543423','#a17450','#f8d5ac'],
['retro-olive','Retro Moss','HERITAGE','Oliva / crema',89,'Ante y piel sintética','La misma silueta Retro 01 en una combinación verde oliva.','#455232','#8d9d65','#e9f0b1'],
['court-ocean','Court Ocean','URBAN','Azul / crema',105,'Piel sintética','Una variante azul del Court 07.','#233e66','#557fb0','#daebff'],
['suede-ash','Suede Ash','LIFESTYLE','Ceniza',95,'Ante','La silueta Suede Studio en gris frío.','#424b59','#8795a6','#e0e9f4'],
['velocity-sand','Velocity Sand','PERFORMANCE','Arena / grafito',119,'Malla técnica','Una interpretación cálida de la silueta Velocity.','#695642','#b8a07d','#fff2c5']
].map((p,i)=>({id:p[0],name:p[1],category:p[2],color:p[3],price:p[4],material:p[5],desc:p[6],bg:p[7],light:p[8],accent:p[9],n:i+1}));

// Los diseños GLB y las fotografías editoriales son colecciones diferentes.
window.STRIDE_MODELS=[
['running-shoe','AERO','Running / 01','Turquesa técnico','Malla de punto, perfil ligero y base de espuma.',119,'#103c43','#367f83','#9ff5df'],
['court-sneaker','COURT','Urban / 02','Marfil y verde','Perfil clásico de cancha con paneles contrastantes.',105,'#273c30','#6a8760','#d9f5ad'],
['canvas-high-top','CANVAS','Street / 03','Azul noche','Caña alta de lona, puntera y suela de goma.',89,'#142b50','#45689e','#d9e8ff'],
['basketball-shoe','RISE','Court / 04','Rojo y negro','Silueta de baloncesto con cuello acolchado.',135,'#551a22','#9d3d47','#ffd0c4'],
['slip-on-shoe','DRIFT','Lifestyle / 05','Mostaza','Lona y ante, con un perfil sin cordones.',85,'#55431b','#a47f36','#ffe7a3'],
['trail-shoe','TERRAIN','Outdoor / 06','Verde oliva','Malla y base de tacos para una estética de montaña.',129,'#303c1e','#68783d','#e4f69e'],
['oxford-shoe','NOIR','Formal / 07','Negro','Zapato de vestir con puntera definida y costuras.',139,'#22282d','#56616b','#e8edf4'],
['monk-strap-shoe','MONK','Formal / 08','Marrón','Diseño de piel con hebilla lateral y tacón bajo.',145,'#533526','#a36b48','#ffe0bf'],
['penny-loafer','PENNY','Heritage / 09','Vino','Mocasín de perfil clásico con correa frontal.',125,'#482630','#925265','#ffe1ea'],
['ballet-flat','BALLET','Studio / 10','Rojo','Silueta plana con lazo y borde ribeteado.',85,'#6a202b','#c64f5f','#ffe0df']
].map((x,i)=>({id:x[0],name:x[1],category:x[2],color:x[3],desc:x[4],material:'Componentes del modelo 3D',price:x[5],bg:x[6],light:x[7],accent:x[8],model:'modelos/'+x[0]+'.glb',poster:'modelos/'+x[0]+'.webp',n:i+1}));

window.STRIDE_ARCHIVE=window.STRIDE_MODELS;
const original=Object.fromEntries(window.STRIDE_ARCHIVE.map(p=>[p.id,p]));
const premium=[
 ['air-force-1','AIR FORCE 1','Court','Blanco','Piel, costuras y suela de goma.',115,'#555951','#b9c1b0','#e9f2c4',true],
 ['dunk-low','DUNK LOW','Court','Contraste','Paneles de piel y suela de perfil bajo.',115,'#372747','#8662a7','#dfd1ff',true],
 ['gazelle','GAZELLE','Terrace','Verde','Modelo escaneado, exterior de ante y tres franjas.',100,'#253e29','#71995d','#dcffba',false],
 ['air-jordan-1','JORDAN 1','Basketball','Contraste','Silueta de caña alta con paneles y cordones.',145,'#63282a','#bb4a4b','#ffe1cb',true],
 ['chuck-taylor','CHUCK TAYLOR','Canvas','Lona y goma','Caña alta con puntera y base vulcanizada.',75,'#282d36','#7e8caa','#e0e7ff',true],
 ['old-skool','OLD SKOOL','Skate','Neutro','Silueta clásica de skate con suela de goma.',80,'#3a3531','#95877a','#f0d7bc',true],
].map(x=>({id:x[0],name:x[1],category:x[2],color:x[3],desc:x[4],price:x[5],bg:x[6],light:x[7],accent:x[8],anatomy:x[9],material:'Modelo de exhibición · materiales del GLB',model:'modelos/'+x[0]+'.glb',poster:'modelos/'+x[0]+'.webp',premium:true}));
window.STRIDE_MODELS=[premium[0],premium[1],premium[2],premium[3],original['running-shoe'],original['trail-shoe'],premium[4],premium[5],original['basketball-shoe'],original['court-sneaker']].map((p,i)=>({...p,n:i+1}));
// Dos paredes sin duplicados: los seis originales restantes recuperan su lugar.
const displayedIds=new Set(window.STRIDE_MODELS.map(p=>p.id));
window.STRIDE_MODELS=[...window.STRIDE_MODELS,...window.STRIDE_ARCHIVE.filter(p=>!displayedIds.has(p.id))].map((p,i)=>({...p,n:i+1}));
window.STRIDE_IS_PHOTO=new URLSearchParams(location.search).get('collection')==='photo';
window.STRIDE_PRODUCTS=window.STRIDE_IS_PHOTO?window.STRIDE_PHOTOS:window.STRIDE_MODELS;

window.STRIDE_SHELF_POSITION=function(i,total){
 const start=Math.floor(i/10)*10,count=Math.min(10,total-start),j=i-start,columns=Math.ceil(count/2);
 const col=j%columns+Math.floor((5-columns)/2),row=Math.floor(j/columns);
 return {x:[.137,.321,.505,.690,.876][col],y:[.423,.625][row]};
};
