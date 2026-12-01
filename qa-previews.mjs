import { chromium } from './.qa-tools/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const BASE = 'http://localhost:5173', OUT = '.qa-tools/reports/qa-2026-11-25/previews';
mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({headless:true,executablePath:process.env.QA_CHROMIUM || 'C:/Users/varva/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe'});
const context = await browser.newContext({viewport:{width:1440,height:1000}});
const p = await context.newPage(), errors=[], mutations=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('request',r=>{if(r.method()==='POST' && /\/api\/(admin\/data|material-files)/.test(r.url()))mutations.push(r.url());});
const results=[];
async function test(name,run){try{await run();results.push({name,passed:true});console.log('PASS',name);}catch(e){results.push({name,passed:false,error:e.message});console.log('FAIL',name,e.message);await p.screenshot({path:OUT+'/failure-'+results.length+'.png',fullPage:true});}}
async function section(name){await p.locator('.adminNavi').filter({hasText:new RegExp('^'+name)}).click();const discard=p.getByRole('button',{name:'Выйти без сохранения',exact:true});if(await discard.count())await discard.click();await p.locator('.workspaceToolbar').waitFor();}
const frame = ()=>p.frameLocator('iframe.workspaceSitePreview');
try{
 const login=await context.request.post(BASE+'/api/auth/login',{data:{email:process.env.QA_ADMIN_EMAIL || 'admin@karbolit.local',password:process.env.QA_ADMIN_PASSWORD || 'admin1234'}});assert.equal(login.status(),200);
 const before=(await(await context.request.get(BASE+'/api/admin/data')).json()).db;
 const figure=before.figures.find(f=>f.visible && f.authorId && f.height) || before.figures.find(f=>f.visible && f.authorId);
 await p.goto(BASE+'/admin/figures');await p.locator('.workspaceToolbar').waitFor();
 await test('Existing database characteristics appear on public figure page',async()=>{
  const publicPage=await context.newPage();try{
   await publicPage.goto(BASE+'/figurine?id='+figure.id);await publicPage.locator('h1').waitFor();
   const text=await publicPage.locator('main').innerText();
   const author=before.authors.find(a=>a.id===figure.authorId);assert.ok(text.includes(author.name));
   if(figure.factoryName)assert.ok(text.includes(figure.factoryName));
   for(const key of ['height','length'])if(figure[key])assert.ok(text.includes(String(figure[key]).replace('.',',')+' см'));
  }finally{await publicPage.close();}
 });
 await test('Unsaved figure page and catalog card use current title and characteristics',async()=>{
  await section('Статуэтки');await p.getByRole('searchbox').fill(figure.name);await p.locator('.workspaceRowTitle').first().click();
  await p.getByLabel('Название *',{exact:true}).fill('TEST_PREVIEW_statue');
  await p.getByLabel('Производитель',{exact:true}).fill('TEST_PREVIEW_factory');
  await p.getByLabel('Высота, см',{exact:true}).fill('25,5');
  await p.getByRole('tab',{name:'Источники и связи',exact:true}).click();
  await p.getByLabel('Источник',{exact:true}).fill('TEST_PREVIEW_source');
  await p.getByLabel('Ссылка на источник',{exact:true}).fill('https://example.invalid/source');
  await p.getByRole('tab',{name:'Предпросмотр',exact:true}).click();
  await frame().getByRole('heading',{name:'TEST_PREVIEW_statue',exact:true}).waitFor();
  assert.ok((await frame().locator('main').innerText()).includes('TEST_PREVIEW_factory'));
  assert.ok((await frame().locator('main').innerText()).includes('25,5 см'));
  assert.equal(await frame().getByRole('link',{name:'TEST_PREVIEW_source',exact:true}).getAttribute('href'),'https://example.invalid/source');
  await p.getByRole('button',{name:'Карточка в каталоге',exact:true}).click();
  await frame().locator('.figureCard').waitFor();assert.equal(await frame().locator('.figureCardTitle').innerText(),'TEST_PREVIEW_statue');
  assert.equal(await frame().locator('header').count(),0);
  await frame().locator('img').first().evaluate(img=>img.decode());
  await p.locator('iframe').screenshot({path:OUT+'/figure-card.png'});
  await p.getByRole('button',{name:'Страница статуэтки',exact:true}).click();await frame().locator('h1').waitFor();
 });
 await test('Material keeps full article and adds identical list card',async()=>{
  await section('Материалы');await p.locator('.workspaceRowTitle').first().click();
  await p.getByLabel('Название *',{exact:true}).fill('TEST_PREVIEW_material');
  await p.getByRole('tab',{name:'Предпросмотр',exact:true}).click();
  await frame().getByRole('heading',{name:'TEST_PREVIEW_material',exact:true}).waitFor();
  await p.getByRole('button',{name:'Карточка в материалах',exact:true}).click();
  await frame().getByRole('heading',{name:'TEST_PREVIEW_material',exact:true}).waitFor();
  assert.equal(await frame().locator('a.contentRow').count(),1);
  await p.locator('iframe').screenshot({path:OUT+'/material-card.png'});
  await p.getByRole('button',{name:'Страница материала',exact:true}).click();await frame().locator('h1').waitFor();
 });
 await test('New unsaved banner has public slide preview',async()=>{
  await section('Баннеры');await p.getByRole('button',{name:/Добавить/}).click();
  await p.getByLabel('Название *',{exact:true}).fill('TEST_PREVIEW_banner');
  await p.getByLabel('Ссылка при нажатии',{exact:true}).fill('/catalog');
  await p.getByLabel('Изображение баннера',{exact:true}).setInputFiles({name:'TEST_banner.png',mimeType:'image/png',buffer:readFileSync('wserver/fixtures/pixel.png')});
  await p.getByRole('tab',{name:'Предпросмотр',exact:true}).click();
  await frame().locator('.isBanner').waitFor();assert.equal(await frame().locator('.homeSlideTitle').innerText(),'TEST_PREVIEW_banner');
  await frame().locator('img').first().evaluate(img=>img.decode());
  assert.equal(await frame().getByRole('link',{name:'Подробнее',exact:true}).getAttribute('href'),'/catalog');
  await p.locator('iframe').screenshot({path:OUT+'/banner.png'});
 });
 await test('Previews never save records and have no runtime errors',async()=>{
  const after=(await(await context.request.get(BASE+'/api/admin/data')).json()).db;
  assert.equal(after.revision,before.revision);assert.deepEqual(mutations,[]);assert.deepEqual(errors,[]);
 });
}finally{await browser.close();writeFileSync(OUT+'/results.json',JSON.stringify({results,errors,mutations},null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
