import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
import { Readable } from 'node:stream';
import pg from 'pg';

test(
  'Migrated admin: banners, bans, read-only notes and streamed material files in temporary tables',
  { skip: !process.env.DB_HOST },
  async () => {
    const directory = mkdtempSync(join(tmpdir(), 'karbolit-admin-files-'));
    process.env.NODE_ENV = 'test';
    process.env.UPLOADS_DIR = directory;
    const client = new pg.Client({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
    await client.connect();
    let server;
    try {
      for (const table of ['users', 'kind', 'author', 'tag', 'figure', 'info', 'photo', 'user_note', 'figure_tag'])
        await client.query(`CREATE TEMP TABLE ${table} (LIKE public.${table} INCLUDING ALL)`);
      const schema = (await client.query('SELECT nspname FROM pg_namespace WHERE oid=pg_my_temp_schema()')).rows[0]
        .nspname;
      const rewrite = (sql) =>
        sql.replaceAll('public.', schema + '.').replaceAll("table_schema='public'", `table_schema='${schema}'`);
      const migration = readFileSync(
        new URL('../database/migrations/20261123_admin_workspace.sql', import.meta.url),
        'utf8',
      ).replace(/^GRANT .*;\r?$/gm, '');
      await client.query(rewrite(migration));
      await client.query(rewrite(readFileSync(new URL('../database/migrations/20261123_material_publication.sql', import.meta.url), 'utf8')));
      await client.query(rewrite(readFileSync(new URL('../database/migrations/20261129_account_fields_and_optional_figure_type.sql', import.meta.url), 'utf8')));
      const temporaryPool = {
        query: (sql, values) =>
          client.query(
            rewrite(sql),
            values?.map((value) =>
              typeof value === 'string' && value.startsWith('public.') ? value.replace('public.', schema + '.') : value,
            ),
          ),
        connect: async () => ({ query: temporaryPool.query, release() {} }),
      };
      const query = temporaryPool.query;
      const salt = randomBytes(16).toString('hex'),
        password = 'TemporaryPassword123!',
        hash = salt + ':' + scryptSync(password, salt, 64).toString('hex');
      for (const [id, admin] of [
        [1, true],
        [2, false],
      ])
        await query(
          'INSERT INTO public.users (id,name,email,password,is_admin,create_date,modify_date) VALUES ($1,$2,$3,$4,$5,now(),now())',
          [id, 'Fixture user ' + id, `fixture${id}@example.invalid`, hash, admin],
        );
      await query(
        "INSERT INTO public.kind (id,name,visible,create_date,modify_date) VALUES (1,'Fixture kind',true,now(),now())",
      );
      await query(
        "INSERT INTO public.figure (id,name,height,lenght,kind_id,visible,create_date,modify_date) VALUES (1,'Fixture figure',0,0,NULL,true,now(),now())",
      );
      await query(
        "INSERT INTO public.info (id,name,text,visible,info_date,create_date,modify_date) VALUES (1,'Fixture material','Book',true,now(),now(),now())",
      );
      await query(
        "INSERT INTO public.user_note (id,user_id,figure_id,enable,comment1,price,create_date,modify_date) VALUES (1,2,1,true,'A complete user note',0,now(),now())",
      );
      const { createDataStore } = await import('./data-store.mjs');
      const { createMaterialFiles } = await import('./material-files.mjs');
      const module = await import('./server.mjs');
      server = module.server;
      Object.assign(module.dataStore, createDataStore(temporaryPool));
      const files = createMaterialFiles(temporaryPool);
      Object.assign(module.materialFiles, files);
      const user = (row) =>
        row && {
          id: row.id,
          email: row.email,
          name: row.name,
          password: row.password,
          isAdmin: row.is_admin,
          isBlocked: row.is_blocked,
        };
      module.userStore.findById = async (id) =>
        user((await query('SELECT * FROM public.users WHERE id=$1', [id])).rows[0]);
      module.userStore.findByEmail = async (email) =>
        user((await query('SELECT * FROM public.users WHERE lower(email)=$1', [email])).rows[0]);
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
      const base = `http://127.0.0.1:${server.address().port}`;
      const call = async (path, body, cookie, method) => {
        const response = await fetch(base + path, {
          method: method || (body ? 'POST' : 'GET'),
          headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
          body: body ? JSON.stringify(body) : undefined,
        });
        return {
          status: response.status,
          data: response.headers.get('content-type')?.includes('application/json')
            ? await response.json()
            : Buffer.from(await response.arrayBuffer()),
          cookie: response.headers.get('set-cookie')?.split(';')[0],
        };
      };
      const sign = (id) => call('/api/auth/login', { email: `fixture${id}@example.invalid`, password });
      const catalog = await call('/api/catalog');
      assert.equal(catalog.data.db.figures.find(figure => figure.id === 1)?.kindId, null);
      const admin = await sign(1),
        ordinary = await sign(2);
      assert.equal(admin.status, 200);
      assert.equal(ordinary.status, 200);
      let db = (await call('/api/admin/data', undefined, admin.cookie)).data.db;
      assert.equal(db.migrationRequired, false);
      assert.equal(db.materialPublicationAvailable, true);
      assert.equal(db.userNotes.length, 1);
      const png = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEklEQVQImWNYufPSyp2XGCAUAD0aCNHd1B7EAAAAAElFTkSuQmCC',
        'base64',
      );
      db.banners.push({
        id: 1,
        name: 'Fixture banner',
        image: 'data:image/png;base64,' + png.toString('base64'),
        linkUrl: '/catalog',
        sortOrder: 0,
        visible: true,
      });
      let saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200, saved.data.message);
      db = saved.data.db;
      assert.equal((await call('/api/catalog')).data.db.banners[0].name, 'Fixture banner');
      assert.deepEqual((await call('/api/banners/1/image')).data, png);
      db.banners[0].visible = false;
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200);
      db = saved.data.db;
      assert.equal((await call('/api/banners/1/image')).status, 404);
      assert.equal((await call('/api/banners/1/image', undefined, admin.cookie)).status, 200);
      const forbidden = structuredClone(db);
      forbidden.users[1].email = 'changed@example.invalid';
      assert.equal((await call('/api/admin/data', { db: forbidden }, admin.cookie)).status, 403);
      const notes = structuredClone(db);
      notes.userNotes[0].comment1 = 'Forbidden note edit';
      assert.equal((await call('/api/admin/data', { db: notes }, admin.cookie)).status, 403);
      db.users.find((row) => row.id === 2).isBlocked = true;
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200);
      db = saved.data.db;
      assert.equal((await sign(2)).status, 403);
      assert.equal((await call('/api/auth/me', undefined, ordinary.cookie)).status, 401);
      const selfBan = structuredClone(db);
      selfBan.users.find((row) => row.id === 1).isBlocked = true;
      assert.equal((await call('/api/admin/data', { db: selfBan }, admin.cookie)).status, 400);
      db.users.find((row) => row.id === 2).isBlocked = false;
      db.users.find((row) => row.id === 2).isAdmin = true;
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200);
      assert.equal((await sign(2)).data.user.isAdmin, true);
      const pdf = Buffer.alloc(5 * 1024 * 1024);
      pdf.write('%PDF-1.7\n');
      const uploaded = await fetch(base + '/api/admin/materials/1/files?name=' + encodeURIComponent('Книга.pdf'), {
        method: 'POST',
        headers: { Cookie: admin.cookie },
        body: pdf,
      });
      assert.equal(uploaded.status, 201);
      const asset = (await uploaded.json()).file;
      assert.equal(asset.sizeBytes, pdf.length);
      const downloaded = await fetch(base + asset.url);
      assert.equal(downloaded.headers.get('content-type'), 'application/pdf');
      assert.match(downloaded.headers.get('content-disposition'), /^attachment;/);
      assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), pdf);
      db = (await call('/api/admin/data', undefined, admin.cookie)).data.db;
      db.infos[0].visible = false;
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200, saved.data.message);
      const hiddenCatalog = (await call('/api/catalog')).data.db;
      assert.equal(hiddenCatalog.infos.length, 0);
      assert.equal(hiddenCatalog.materialFiles.length, 0);
      assert.equal((await call(asset.url)).status, 404);
      assert.equal((await call(asset.url, undefined, admin.cookie)).status, 200);
      db = saved.data.db;
      db.infos[0].visible = true;
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200, saved.data.message);
      assert.equal((await call('/api/catalog')).data.db.infos.length, 1);
      assert.equal((await call(asset.url)).status, 200);
      const imageUpload = await fetch(base + '/api/admin/materials/1/files?name=photo.png', {
        method: 'POST',
        headers: { Cookie: admin.cookie },
        body: png,
      });
      assert.equal(imageUpload.status, 201);
      const fake = Readable.from([Buffer.from('<svg>invalid</svg>')]);
      fake.headers = {};
      await assert.rejects(
        files.upload(fake, 1, 'bad.svg', { id: 1, login: 'fixture1' }),
        (error) => error.status === 415,
      );
      process.env.MAX_MATERIAL_FILE_MB = '1';
      const oversized = Readable.from([Buffer.alloc(700000), Buffer.alloc(700000)]);
      oversized.headers = {};
      await assert.rejects(
        files.upload(oversized, 1, 'oversized.pdf', { id: 1, login: 'fixture1' }),
        (error) => error.status === 413,
      );
      delete process.env.MAX_MATERIAL_FILE_MB;
      assert.equal(readdirSync(directory).filter((name) => name.endsWith('.upload')).length, 0);
      assert.equal(
        (await call('/api/admin/material-files/' + asset.id, undefined, admin.cookie, 'DELETE')).status,
        200,
      );
      db = (await call('/api/admin/data', undefined, admin.cookie)).data.db;
      db.infos = [];
      saved = await call('/api/admin/data', { db }, admin.cookie);
      assert.equal(saved.status, 200, saved.data.message);
      assert.equal(saved.data.db.materialFiles.length, 0);
      assert.equal(readdirSync(directory).length, 0, 'Deleting a material cleans its attachment files');
    } finally {
      if (server?.listening) await new Promise((resolve) => server.close(resolve));
      await client.end();
      rmSync(directory, { recursive: true, force: true });
    }
  },
);
