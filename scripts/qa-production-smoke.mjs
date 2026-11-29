import {spawn} from 'node:child_process';
import {chromium} from '../.qa-tools/node_modules/playwright/index.mjs';
import {mkdirSync, writeFileSync} from 'node:fs';
mkdirSync('.qa-tools/reports/qa-2026-11-27', { recursive: true });
import assert from 'node:assert/strict';
const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1'],{stdio:'ignore'});
const base='http://127.0.0.1:4173',results=[],errors=[];
let browser;
try {
 let ready=false;
 for(let i=0;i<60;i++){try{const r=await fetch(base);if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}
 assert.ok(ready,'Production preview did not start');
 const response=await fetch(base+'/api/catalog');assert.equal(response.status,200);const {db}=await response.json();
 browser=await chromium.launch({headless:true,executablePath:'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'});
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 const routes=(process.env.QA_ROUTE?[process.env.QA_ROUTE]:['/','/catalog','/figurine?id='+db.figures[0].id,'/articles','/article?id='+db.infos[0].id,'/carbolite','/login','/login?mode=register','/account','/admin','/missing-qa-route']);
 for(const route of routes){
  const started=Date.now();
  try {
   await page.goto(base+route);
   const ready=route==='/account'?page.getByText('Вы не вошли в аккаунт',{exact:true}):page.locator('h1').first();
   await ready.waitFor();
   const heading=await ready.innerText();
   for(const width of [320,375,768,1024,1440,1920]){
    await page.setViewportSize({width,height:900});
    const scroll=await page.evaluate(()=>document.documentElement.scrollWidth);
    const item={route,width,heading,scroll,passed:scroll<=width+1};
    if(!item.passed){
     item.overflow=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.height&&(r.right>innerWidth+1||r.left < -1)}).map(el=>({tag:el.tagName,class:el.className,text:el.textContent.slice(0,100),right:el.getBoundingClientRect().right})).slice(0,15));
     await page.screenshot({path:'.qa-tools/reports/qa-2026-11-27/production-overflow-'+width+'.png',fullPage:true});
    }
    results.push(item);
   }
   await page.reload();await ready.waitFor();
   console.log('PASS',route,Date.now()-started+'ms');
  }catch(e){results.push({route,passed:false,error:e.message});console.log('FAIL',route,e.message);}
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();child.kill();writeFileSync('.qa-tools/reports/qa-2026-11-27/'+(process.env.QA_ROUTE?'production-repro':'production')+'.json',JSON.stringify({mode:'Normal production build; real PostgreSQL API; guest session',results,errors},null,2));}
process.exitCode=results.some(r=>!r.passed)||errors.length?1:0;
