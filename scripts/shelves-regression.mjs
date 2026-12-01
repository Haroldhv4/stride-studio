import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:5179',server=spawn(process.execPath,['scripts/server.mjs'],{env:{...process.env,PORT:'5179'},stdio:'inherit'});
let browser;try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({args:['--no-sandbox','--disable-webgl']});
 const page=await browser.newPage({viewport:{width:1365,height:686},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await mkdir('test-results',{recursive:true});
 // Reproduce the URL and dimensions from the reported empty gallery.
 await page.goto(base+'/?collection=photo&enter=1');await page.waitForFunction(()=>!document.getElementById('gallery').inert);
 async function verifyImages(count){
  await page.waitForFunction(expected=>{const slots=[...document.querySelectorAll('.slot:not([hidden])')];return slots.length===expected&&slots.every(b=>{const img=b.querySelector('img'),r=img.getBoundingClientRect();return img.complete&&img.naturalWidth>0&&r.width>40&&r.height>40&&r.top>=0&&r.bottom<=innerHeight&&getComputedStyle(img).opacity==='1'&&getComputedStyle(img).visibility==='visible'})},count);
  assert.equal(await page.locator('.slot-meta:visible').count(),0);assert.equal(await page.evaluate(()=>scrollY),0);
 }
 await verifyImages(10);await page.locator('.slot').nth(2).hover();assert.equal(await page.locator('.slot').nth(2).evaluate(el=>getComputedStyle(el,'::before').opacity),'1');
 await page.screenshot({path:'test-results/regression-editorial.png'});
 await page.locator('#collectionSwitch').click();await page.waitForURL(/collection=3d&enter=1/);await page.waitForFunction(()=>!document.getElementById('gallery').inert);await verifyImages(10);
 await page.screenshot({path:'test-results/regression-3d-sin-webgl.png'});
 await page.locator('#shelfNext').click();await verifyImages(6);assert.equal(await page.locator('#shelfCount').textContent(),'02 / 02');
 await page.screenshot({path:'test-results/regression-segunda.png'});
 await page.locator('.slot:visible').first().click();await page.waitForFunction(()=>opened&&!busy);assert.equal(await page.locator('#hero').isVisible(),true);assert.equal(await page.locator('#modelView').isVisible(),false);
 await page.locator('#back').click();await verifyImages(6);await page.locator('#shelfPrev').click();await verifyImages(10);
 assert.deepEqual(errors,[]);console.log('Galería editorial, cambio a 3D, dos paredes, luces y respaldo sin WebGL: OK');
}finally{if(browser)await browser.close();server.kill()}
