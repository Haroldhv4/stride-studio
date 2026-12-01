import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const server=spawn(process.execPath,['scripts/server.mjs'],{env:{...process.env,PORT:'5178'},stdio:'inherit'});
let browser;try{
 for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:5178')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'no-preference'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await mkdir('test-results',{recursive:true});
 await page.goto('http://127.0.0.1:5178',{waitUntil:'networkidle'});
 await page.screenshot({path:'test-results/01-exterior.png'});
 await page.mouse.move(600,420);await page.mouse.wheel(0,540);await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>scrollY),0);await page.screenshot({path:'test-results/01b-umbral.png'});await page.mouse.wheel(0,780);await page.waitForFunction(()=>!document.getElementById('gallery').inert);await page.waitForFunction(()=>document.getElementById('galleryWorld').dataset.loaded==='10',null,{timeout:90000});await page.waitForTimeout(850);
 assert.equal(await page.locator('.slot').count(),10);assert.equal(await page.locator('#galleryWorld').getAttribute('data-loaded'),'10');
 const box=await page.locator('#gallery').boundingBox();assert.ok(box.y>=-2&&box.y+box.height<=902,'Galería fuera del encuadre');assert.equal(await page.evaluate(()=>scrollY),0);
 await page.screenshot({path:'test-results/02a-estantes.png'});await page.locator('.slot').nth(0).hover();await page.waitForTimeout(450);await page.screenshot({path:'test-results/02-estantes.png'});
 for(let i=0;i<10;i++){
  await page.locator('.slot').nth(i).click();
  await page.waitForFunction(()=>!document.getElementById('modelView').hidden||(!document.getElementById('modelStatus').hidden&&document.getElementById('modelStatus').textContent.includes('no disponible')),{},{timeout:90000});
  assert.equal(await page.locator('#modelView').isVisible(),true,'GLB no visible: '+i+' '+await page.locator('#modelStatus').textContent());
  assert.equal(await page.locator('#modelView canvas').count(),1);
  await page.waitForFunction(()=>!busy&&viewer?.hasPixels(),null,{timeout:60000});await page.waitForTimeout(300);
  await page.screenshot({path:'test-results/producto-'+i+'.png'});console.log('Modelo visible:',i,await page.locator('#name').textContent());
  if(i===0){await page.locator('[data-mode="orbit"]').click();await page.waitForFunction(()=>!busy&&viewer?.hasPixels(),null,{timeout:60000});await page.mouse.move(550,420);await page.mouse.down();await page.mouse.move(680,440,{steps:8});await page.mouse.up();await page.waitForTimeout(350);await page.screenshot({path:'test-results/03-orbita.png'});await page.locator('[data-mode="layers"]').click();await page.waitForFunction(()=>document.getElementById('partLegend').textContent.length>0,{},{timeout:60000});assert.ok((await page.locator('#partLegend').textContent()).includes('·'),'Modelo sin dos grupos identificados');await page.waitForFunction(()=>viewer?.hasPixels(),null,{timeout:60000});await page.waitForTimeout(300);await page.screenshot({path:'test-results/04-anatomia.png'});await page.locator('#reassemble').click();await page.waitForFunction(()=>!busy,null,{timeout:60000});await page.locator('[data-mode="macro"]').click();console.log('Macro solicitado');await page.waitForFunction(()=>!busy&&viewer?.hasPixels(),null,{timeout:60000});console.log('Macro visible');await page.waitForTimeout(300);await page.screenshot({path:'test-results/05-macro.png'});await page.locator('#sizes button').nth(3).click();await page.locator('#add').click();assert.equal(await page.locator('#bagCount').textContent(),'1');await page.locator('#close').click();await page.locator('[data-mode="hero"]').click();await page.waitForFunction(()=>!busy&&viewer?.hasPixels(),null,{timeout:60000});await page.locator('#next').click();await page.waitForFunction(()=>!busy&&document.getElementById('productNumber').textContent.trim().startsWith('02')&&viewer?.hasPixels(),null,{timeout:90000});await page.screenshot({path:'test-results/05b-siguiente.png'});await page.locator('#prev').click();await page.waitForFunction(()=>!busy&&document.getElementById('productNumber').textContent.trim().startsWith('01')&&viewer?.hasPixels(),null,{timeout:90000});}
  await page.waitForFunction(()=>!busy,null,{timeout:60000});await page.locator('#back').click();await page.locator('#product').waitFor({state:'hidden'});
 }
 assert.deepEqual(errors,[]);
 await page.reload();assert.equal(await page.locator('#bagCount').textContent(),'1');
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await phone.goto('http://127.0.0.1:5178/?collection=photo',{waitUntil:'networkidle'});await phone.locator('#enter').click();await phone.waitForFunction(()=>!document.getElementById('gallery').inert);await phone.waitForTimeout(700);await phone.screenshot({path:'test-results/06-movil.png'});assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await phone.locator('.slot').nth(2).click();await phone.locator('#product').waitFor({state:'visible'});assert.equal(await phone.locator('#name').textContent(),'Court 07');assert.equal(await phone.locator('[data-mode="orbit"]').isDisabled(),true);
 console.log('10 modelos, exposición, órbita, anatomía, macro, bolsa, persistencia y móvil: prueba completa.');
}finally{if(browser)await browser.close();server.kill()}
