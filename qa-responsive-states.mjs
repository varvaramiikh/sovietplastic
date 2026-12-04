import { spawn } from 'node:child_process';
import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('.qa-tools/reports/qa-responsive', { recursive: true });
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5176'],{env:{...process.env,VITE_STATIC_DEMO:'false',VITE_PUBLIC_BASE:'/'},stdio:'ignore'});
const base='http://127.0.0.1:5176';
let browser;
try {
 for(let i=0;i<40;i++){try{await fetch(base);break;}catch{await new Promise(r=>setTimeout(r,250));}}
 browser=await chromium.launch({headless:true,executablePath:'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'});
 const page=await browser.newPage();
 await page.route(url => url.pathname.startsWith('/api/'),r=>r.fulfill({json:{user:null,db:null}}));
 await page.goto(base); await page.locator('h1').waitFor();
 const db=await page.evaluate(async()=> (await import('/src/data/demoDb.ts')).seedDemoDb());
 await page.unroute(url => url.pathname.startsWith('/api/'));
 const user={id:1,name:'Проверка длинного имени пользователя',email:'layout@example.invalid',isAdmin:true};
 await page.route(url => url.pathname.startsWith('/api/'),r=>r.fulfill({json:r.request().url().includes('/auth/')?{user}:r.request().url().includes('/collection')?{collection:{userId:1,entries:{}}}:{db}}));
 const results=[];
 async function check(name) {
  for(const width of [320,375,480,768,1024,1280,1920]) {
   await page.setViewportSize({width,height:800}); await page.waitForTimeout(80);
   const scroll=await page.evaluate(()=>document.documentElement.scrollWidth);
   results.push({name,width,scroll,passed:scroll<=width+1});
   if(width===320)await page.screenshot({path:`.qa-tools/reports/qa-responsive/${name}-320.png`,fullPage:true,animations:'disabled'});
  }
 }
 await page.goto(base+'/admin/figures'); await page.locator('.workspaceToolbar').waitFor(); await check('admin-list');
 await page.getByRole('button',{name:/Добавить/}).first().click(); await page.locator('.workspaceField').first().waitFor(); await check('admin-form');
 await page.goto(base+'/account'); await page.getByRole('button',{name:'Редактировать профиль',exact:true}).click(); await page.locator('.siteDrawer').waitFor(); await check('profile-drawer');
 await page.unroute(url => url.pathname.startsWith('/api/'));
 await page.route(url => url.pathname.startsWith('/api/'),r=>r.fulfill({status:r.request().url().includes('/auth/')?401:200,json:r.request().url().includes('/auth/')?{message:'Требуется вход'}:{db}}));
 await page.goto(base+'/catalog'); await page.locator('.figureCard').first().waitFor();
 await page.getByRole('button',{name:'Хочу купить',exact:true}).first().click(); await page.getByRole('dialog').waitFor(); await check('guest-modal');
 writeFileSync('.qa-tools/reports/qa-responsive/states-report.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify({checks:results.length,failed:results.filter(x=>!x.passed)},null,2));
} finally {await browser?.close();server.kill();}
