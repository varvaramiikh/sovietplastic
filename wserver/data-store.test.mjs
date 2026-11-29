import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import pg from 'pg';

test('PostgreSQL catalog, private admin data, CRUD, images and stale writes', { skip: !process.env.DB_HOST }, async () => {
  process.env.NODE_ENV = 'test';
  const { server } = await import('./server.mjs');
  const pool = new pg.Pool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
  const credentials = readFileSync(new URL('../database/import/prototype-accounts.txt', import.meta.url), 'utf8');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, cookie) => {
    const response = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const data = response.headers.get('content-type')?.includes('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer());
    return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0], type: response.headers.get('content-type') };
  };
  const login = async name => {
    const block = credentials.split(/\r?\n\r?\n/).find(b => b.split(/\r?\n/).includes('Логин: ' + name));
    const result = await call('/api/auth/login', { email: block.match(/^Почта: (.+)$/m)[1], password: block.match(/^Пароль: (.+)$/m)[1] });
    assert.equal(result.status, 200); return result.cookie;
  };
  const nextId = rows => Math.max(0, ...rows.map(r => r.id)) + 1;
  const suffix = randomBytes(8).toString('hex');
  const ids = {};
  try {
    const cookie = await login('admin_demo'), ordinary = await login('user_demo');
    assert.equal((await call('/api/admin/data')).status, 401);
    assert.equal((await call('/api/admin/data', undefined, ordinary)).status, 403);
    assert.equal((await call('/api/admin/data', { db: {} }, ordinary)).status, 403);
    const publicDb = (await call('/api/catalog')).data.db;
    assert.equal(publicDb.source, 'postgres');
    assert.equal(publicDb.users.length, 0); assert.equal(publicDb.userNotes.length, 0);
    assert.equal(publicDb.revision, undefined);
    let db = (await call('/api/admin/data', undefined, cookie)).data.db;
    assert.equal(db.figures.length, Number((await pool.query('SELECT count(*) FROM public.figure')).rows[0].count));
    assert.ok(db.users.every(u => !('password' in u) && !('pass' in u)));
    const changedUser = structuredClone(db); changedUser.users[0].name = 'Forbidden administrator edit';
    assert.equal((await call('/api/admin/data', {db: changedUser}, cookie)).status, 403);
    const changedNotes = structuredClone(db); changedNotes.userNotes.push({id:999999,userId:db.users[0].id,figureId:db.figures[0].id,enable:true});
    assert.equal((await call('/api/admin/data', {db: changedNotes}, cookie)).status, 403);
    const originalRevision = db.revision;
    const insert = (key, row) => { const value = { id: nextId(db[key]), ...row }; ids[key] = value.id; db[key].push(value); return value; };
    insert('kinds', { name: 'TEST_Integration ' + suffix, visible: true });
    insert('authors', { name: 'TEST_Integration ' + suffix, text: '', sourceText: '', sourceUrl: '' });
    insert('tags', { tagText: 'TEST_Integration ' + suffix });
    insert('figures', { name: 'TEST_Integration ' + suffix, kindId: ids.kinds, authorId: ids.authors, originalId: null, visible: true, height: 12, length: 6, factoryName: '', sourceText: '', sourceUrl: '', final: false, comment: '' });
    if (db.materialPublicationAvailable) insert('infos', { visible: false, name: 'TEST_Integration ' + suffix, text: 'Temporary integration test', infoDate: new Date().toISOString(), sourceText: '', sourceUrl: '' });
    const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEklEQVQImWNYufPSyp2XGCAUAD0aCNHd1B7EAAAAAElFTkSuQmCC';
    insert('photos', { figureId: ids.figures, isMain: true, picture: image, pictureCompressed: image, sort: 1 });
    db.figureTags.push({ figureId: ids.figures, tagId: ids.tags });
    let saved = await call('/api/admin/data', { db }, cookie);
    assert.equal(saved.status, 200, saved.data.message);
    db = saved.data.db;
    assert.notEqual(db.revision, originalRevision);
    const withoutTag = structuredClone(db);
    withoutTag.figureTags = withoutTag.figureTags.filter(link => link.figureId !== ids.figures);
    const rejected = await call('/api/admin/data', { db: withoutTag }, cookie);
    assert.equal(rejected.status, 400);
    assert.match(rejected.data.message, /хотя бы один тег/);
    assert.ok(db.users.every(user => user.newPassword === undefined));
    assert.equal((await pool.query('SELECT name FROM public.figure WHERE id=$1', [ids.figures])).rows[0].name, 'TEST_Integration ' + suffix);
    const photo = await call('/api/photos/' + ids.photos);
    assert.equal(photo.status, 200); assert.equal(photo.type, 'image/png');
    assert.deepEqual(photo.data, Buffer.from(image.split(',')[1], 'base64'));
    assert.ok((await call('/api/catalog')).data.db.figures.some(f => f.id === ids.figures));
    const stale = structuredClone(db);
    db.figures.find(f => f.id === ids.figures).name = 'TEST_Updated ' + suffix;
    saved = await call('/api/admin/data', { db }, cookie);
    assert.equal(saved.status, 200, saved.data.message); db = saved.data.db;
    assert.equal((await call('/api/admin/data', { db: stale }, cookie)).status, 409);
    assert.equal((await call('/api/admin/data', undefined, cookie)).data.db.figures.find(f => f.id === ids.figures).name, 'TEST_Updated ' + suffix);
    const bad = structuredClone(db); bad.figures.find(f => f.id === ids.figures).kindId = 2147483647;
    assert.equal((await call('/api/admin/data', { db: bad }, cookie)).status, 400);
    assert.equal((await pool.query('SELECT kind_id FROM public.figure WHERE id=$1', [ids.figures])).rows[0].kind_id, ids.kinds, 'Invalid writes roll back');
    db.figures.find(f => f.id === ids.figures).visible = false;
    saved = await call('/api/admin/data', { db }, cookie); assert.equal(saved.status, 200, saved.data.message); db = saved.data.db;
    assert.ok(!(await call('/api/catalog')).data.db.figures.some(f => f.id === ids.figures));
    assert.equal((await call('/api/photos/' + ids.photos)).status, 404);
    assert.equal((await call('/api/photos/' + ids.photos, undefined, ordinary)).status, 404);
    assert.equal((await call('/api/photos/' + ids.photos, undefined, cookie)).status, 200);
    const replacement = db.kinds.find(k => k.id !== ids.kinds).id;
    db.figures.find(f => f.id === ids.figures).kindId = replacement;
    db.kinds = db.kinds.filter(k => k.id !== ids.kinds);
    saved = await call('/api/admin/data', { db }, cookie); assert.equal(saved.status, 200, saved.data.message); db = saved.data.db;
    for (const key of Object.keys(ids)) db[key] = db[key].filter(r => r.id !== ids[key]);
    db.figureTags = db.figureTags.filter(r => r.figureId !== ids.figures);
    saved = await call('/api/admin/data', { db }, cookie); assert.equal(saved.status, 200, saved.data.message);
    assert.equal((await pool.query('SELECT id FROM public.figure WHERE id=$1', [ids.figures])).rowCount, 0);
  } finally {
    if (ids.figures && (await pool.query('SELECT id FROM public.figure WHERE id=$1 AND name LIKE $2', [ids.figures, '%' + suffix])).rowCount) {
      await pool.query('DELETE FROM public.figure_tag WHERE figure_id=$1', [ids.figures]);
      await pool.query('DELETE FROM public.user_note WHERE figure_id=$1', [ids.figures]);
      await pool.query('DELETE FROM public.photo WHERE figure_id=$1', [ids.figures]);
      await pool.query('DELETE FROM public.figure WHERE id=$1', [ids.figures]);
    }
    for (const [key, table, field] of [['infos','info','name'],['users','users','login'],['tags','tag','tag_text'],['authors','author','name'],['kinds','kind','name']]) {
      if (ids[key]) await pool.query(`DELETE FROM public.${table} WHERE id=$1 AND ${field} LIKE $2`, [ids[key], '%' + suffix]);
    }
    await pool.end(); await new Promise(resolve => server.close(resolve));
  }
});
