import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT='.qa-tools/reports/qa-2026-11-25/cards-material-search',BASE='http://localhost:5173';
mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'});
const results=[],errors=[];
async function test(name,run){try{await run();results.push({name,passed:true});console.log('PASS',name);}catch(e){results.push({name,passed:false,error:e.message});console.log('FAIL',name,e.message);}}
try {
 const context=await browser.newContext(),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 await test('Card photograph fills complete frame on desktop and mobile',async()=>{
  for(const width of [1440,390]){
   await p.setViewportSize({width,height:1000});await p.goto(BASE+'/catalog');await p.locator('.figureCard').first().waitFor();
   const box=await p.locator('.figureCardFigure').first().evaluate(el=>{const img=el.querySelector('img'),a=el.getBoundingClientRect(),b=img.getBoundingClientRect();return {frame:{width:a.width,height:a.height,x:a.x,y:a.y},image:{width:b.width,height:b.height,x:b.x,y:b.y},fit:getComputedStyle(img).objectFit};});
   assert.equal(box.fit,'cover');for(const key of ['width','height','x','y'])assert.ok(Math.abs(box.frame[key]-box.image[key])<1,JSON.stringify(box));
   await p.screenshot({path:OUT+'/catalog-'+width+'.png'});
  }
 });
 await test('Public material search matches title and full body, handles empty results',async()=>{
  await context.route('**/api/catalog',async route=>{
   const response=await route.fetch(),data=await response.json();
   data.db.infos=[{id:990001,name:'Ёлочная история',text:'начало '.repeat(80)+'дальний фрагмент',infoDate:'2026-11-25',visible:true},{id:990002,name:'Карболит',text:'Другая статья',infoDate:'2026-11-24',visible:true},{id:990003,name:'Скрытая статья',text:'Только черновик',visible:false}];data.db.materialFiles=[];
   await route.fulfill({response,json:data});
  });
  await p.goto(BASE+'/articles');const search=p.getByRole('searchbox',{name:'Поиск материалов',exact:true});await search.waitFor();
  assert.equal(await p.locator('a.contentRow').count(),2);
  await search.fill('  ЕЛОЧНАЯ  ');assert.equal(await p.locator('a.contentRow').count(),1);assert.match(await p.locator('a.contentRow').innerText(),/Ёлочная/);
  await search.fill('дальний фрагмент');assert.equal(await p.locator('a.contentRow').count(),1);
  await search.fill('TEST_no_matching_material');await p.getByText('Материалы не найдены. Попробуйте другой запрос.').waitFor();assert.equal(await p.locator('a.contentRow').count(),0);
  await search.fill('');assert.equal(await p.locator('a.contentRow').count(),2);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:OUT+'/materials-mobile.png',fullPage:true});
 });
 await test('Admin material search matches title, body and ID without saving',async()=>{
  const admin=await browser.newContext();try{
   const login=await admin.request.post(BASE+'/api/auth/login',{data:{email:process.env.QA_ADMIN_EMAIL || 'admin@karbolit.local',password:process.env.QA_ADMIN_PASSWORD || 'admin1234'}});assert.equal(login.status(),200);
   const before=(await(await admin.request.get(BASE+'/api/admin/data')).json()).db;
   const page=await admin.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE+'/admin');await page.locator('.workspaceToolbar').waitFor();await page.locator('.adminNavi').filter({hasText:/^Материалы/}).click();
   const search=page.getByRole('searchbox',{name:'Поиск материалов',exact:true}),info=before.infos.find(row=>row.text?.trim());
   for(const query of [info.name,String(info.id),info.text.trim().slice(0,20)]){await search.fill(query);assert.ok((await page.locator('.workspaceRowTitle').allTextContents()).includes(info.name));}
   await search.fill('TEST_no_matching_material');assert.equal(await page.locator('.workspaceRowTitle').count(),0);await search.fill('');assert.equal(await page.locator('.workspaceRowTitle').count(),before.infos.length);
   const after=(await(await admin.request.get(BASE+'/api/admin/data')).json()).db;assert.equal(after.revision,before.revision);
  }finally{await admin.close();}
 });
 await test('No JavaScript errors',async()=>assert.deepEqual(errors,[]));
}finally{await browser.close();writeFileSync(OUT+'/results.json',JSON.stringify({results,errors},null,2));}
if(results.some(row=>!row.passed))process.exitCode=1;
