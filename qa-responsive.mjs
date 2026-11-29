import { spawn } from 'node:child_process';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5175'],{env:{...process.env,VITE_STATIC_DEMO:'true',VITE_PUBLIC_BASE:'/'},stdio:'ignore'});
process.on('exit',()=>server.kill());
for(let i=0;i<40;i++){try {await fetch('http://127.0.0.1:5175');break;}catch{await new Promise(r=>setTimeout(r,250));}}
import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const out = '.qa-tools/reports/qa-responsive'; mkdirSync(out,{recursive:true});
const browser = await chromium.launch({headless:true,executablePath:'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'});
const page = await browser.newPage();
const results=[]; const errors=[]; page.on('pageerror',e=>errors.push(e.message));
const widths=[320,375,480,600,768,900,1024,1100,1280,1440,1920,2560];
const routes=['/','/catalog','/figurine?id=1','/articles','/article','/carbolite','/login?mode=register','/account','/admin'];
for(const route of routes) {
 await page.setViewportSize({width:1440,height:900});
 console.log('Checking',route);
 await page.goto('http://127.0.0.1:5175'+route); await page.locator('#root > div').first().waitFor(); await page.evaluate(()=>document.fonts.ready);
 for(const width of widths) {
  await page.setViewportSize({width,height:900});
  await page.waitForTimeout(70);
  const result=await page.evaluate(()=>{
   const w=innerWidth;
   const bad=[...document.querySelectorAll('body *')].filter(el=>{
    const r=el.getBoundingClientRect(); if(!r.width||!r.height||r.right<=w+1&&r.left>=-1) return false;
    if(el.closest('[aria-hidden="true"],.slideTrack,.workspaceTableWrap,.adminTbl')) return false;
    for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement) if(['hidden','auto','scroll','clip'].includes(getComputedStyle(p).overflowX)) return false;
    return true;
   }).slice(0,12).map(el=>({tag:el.tagName,cls:el.className,text:el.textContent?.trim().slice(0,60),width:Math.round(el.getBoundingClientRect().width)}));
   return {scroll:document.documentElement.scrollWidth,overflow:bad};
  });
  results.push({route,width,...result});
  writeFileSync(out+'/report.json',JSON.stringify({results,errors},null,2));
  if([320,768,1440,1920].includes(width)&&['/','/catalog','/figurine?id=1'].includes(route)) await page.screenshot({path:`${out}/${route==='/'?'main':route.startsWith('/catalog')?'catalog':'figurine'}-${width}.png`,fullPage:true,animations:'disabled'});
 }
}
await browser.close(); server.kill(); writeFileSync(out+'/report.json',JSON.stringify({results,errors},null,2));
const failed=results.filter(r=>r.scroll>r.width+1||r.overflow.length); console.log(JSON.stringify({checks:results.length,errors,failed},null,2));
