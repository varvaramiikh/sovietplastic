import { test } from 'node:test';
import { registerTestAccount } from './test-email.mjs';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { calendarDate, formatArticleDate } from '../shared/calendar-date.mjs';
test(
  'Admin validation: names, URLs, decoded images, single main photo, dates and expired session',
  { skip: !process.env.DB_HOST },
  async () => {
    process.env.NODE_ENV = 'test';
    const { server, userStore, mail } = await import('./server.mjs');
    const pool = userStore.pool;
    const prefix = 'TEST_V_' + randomBytes(6).toString('hex'),
      password = 'TestValidation1234!',
      ids = {};
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    const call = async (path, body, cookie) => {
      const r = await fetch(base + path, {
        method: body ? 'POST' : 'GET',
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] };
    };
    try {
      const account = { login: prefix, name: prefix, email: prefix.toLowerCase() + '@example.invalid', password };
      const created = await registerTestAccount(base, account, mail);
      assert.equal(created.status, 200);
      ids.user = created.data.user.id;
      await pool.query('UPDATE public.users SET is_admin=true WHERE id=$1', [ids.user]);
      const signed = await call('/api/auth/login', account),
        cookie = signed.cookie;
      ids.kind = (
        await pool.query(
          'INSERT INTO public.kind(name,visible,create_date,modify_date)VALUES($1,true,now(),now())RETURNING id',
          [prefix],
        )
      ).rows[0].id;
      ids.figure = (
        await pool.query(
          'INSERT INTO public.figure(name,kind_id,visible,height,lenght,create_date,modify_date)VALUES($1,$2,true,10,5,now(),now())RETURNING id',
          [prefix, ids.kind],
        )
      ).rows[0].id;
      ids.tag = (await pool.query('INSERT INTO public.tag(tag_text,create_date,modify_date) VALUES($1,now(),now()) RETURNING id', [prefix])).rows[0].id;
      await pool.query('INSERT INTO public.figure_tag(figure_id,tag_id,create_date,modify_date) VALUES($1,$2,now(),now())', [ids.figure, ids.tag]);
      ids.info = (
        await pool.query(
          "INSERT INTO public.info(name,text,info_date,create_date,modify_date)VALUES($1,'TEST_ text','2026-11-23',now(),now())RETURNING id",
          [prefix],
        )
      ).rows[0].id;
      ids.photos = [];
      for (const main of [true, false])
        ids.photos.push(
          (
            await pool.query(
              'INSERT INTO public.photo(figure_id,is_main,picture,picture_compressed,create_date,modify_date)VALUES($1,$2,$3,$3,now(),now())RETURNING id',
              [ids.figure, main, readFileSync(new URL('./fixtures/pixel.png', import.meta.url))],
            )
          ).rows[0].id,
        );
      const snapshot = async () => (await call('/api/admin/data', undefined, cookie)).data.db;
      const invalid = async (change, status = 400) => {
        const db = await snapshot();
        change(db);
        const r = await call('/api/admin/data', { db }, cookie);
        assert.equal(r.status, status, JSON.stringify(r.data));
      };
      for (const value of ['', '   ', null, 'x'.repeat(501)])
        await invalid((db) => (db.figures.find((x) => x.id === ids.figure).name = value));
      for (const url of [
        'javascript:alert(1)',
        'data:text/html,<script>',
        'ftp://example.invalid',
        'https://',
        ' https://example.invalid',
        '//example.invalid',
      ])
        await invalid((db) => (db.figures.find((x) => x.id === ids.figure).sourceUrl = url));
      for (const value of [-1, 1e100, true, {}])
        await invalid((db) => (db.figures.find((x) => x.id === ids.figure).height = value));
      for (const value of ['2026-02-30', 'bad', 123])
        await invalid((db) => (db.infos.find((x) => x.id === ids.info).infoDate = value));
      assert.equal((await snapshot()).infos.find((x) => x.id === ids.info).infoDate, '2026-11-23');
      assert.equal(calendarDate('2026-11-23T00:00:00+03:00'), '2026-11-23');
      assert.equal(formatArticleDate('2026-11-23T00:00:00+03:00'), '23 ноября 2026');
      await invalid((db) => {
        for (const p of db.photos.filter((x) => x.figureId === ids.figure)) p.isMain = true;
      });
      const png = readFileSync(new URL('./fixtures/pixel.png', import.meta.url)),
        jpeg = readFileSync(new URL('./fixtures/profile-avatar.jpg', import.meta.url));
      const broken = [
        ['png', Buffer.from([137, 80, 78, 71])],
        ['jpeg', jpeg.subarray(0, 60)],
        ['png', jpeg],
        [
          'png',
          Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP1sAAAAASUVORK5CYII=',
            'base64',
          ),
        ],
      ];
      for (const [type, bytes] of broken)
        await invalid(
          (db) =>
            (db.photos.find((x) => x.id === ids.photos[0]).picture =
              `data:image/${type};base64,` + bytes.toString('base64')),
          415,
        );
      for (const [type, bytes] of [
        ['png', png],
        ['jpeg', jpeg],
        ['webp', await sharp(png).webp().toBuffer()],
        ['gif', await sharp(png).gif().toBuffer()],
      ]) {
        const db = await snapshot(),
          p = db.photos.find((x) => x.id === ids.photos[0]);
        p.picture = p.pictureCompressed = `data:image/${type};base64,` + bytes.toString('base64');
        const saved = await call('/api/admin/data', { db }, cookie);
        assert.equal(saved.status, 200, JSON.stringify(saved.data));
        const stored = (await pool.query('SELECT picture FROM public.photo WHERE id=$1', [ids.photos[0]])).rows[0]
          .picture;
        assert.deepEqual(stored, bytes, 'Validation keeps original image bytes');
      }
      await pool.query("UPDATE public.figure SET name='',source_url='legacy://old-value' WHERE id=$1", [ids.figure]);
      let db = await snapshot();
      db.infos.find((x) => x.id === ids.info).text = 'TEST_ unrelated edit';
      assert.equal((await call('/api/admin/data', { db }, cookie)).status, 200);
      await pool.query('UPDATE public.figure SET name=$1,source_url=NULL WHERE id=$2', [prefix, ids.figure]);
      db = await snapshot();
      db.figures.find((x) => x.id === ids.figure).sourceUrl = 'https://example.invalid/source';
      const saved = await call('/api/admin/data', { db }, cookie);
      assert.equal(saved.status, 200, JSON.stringify(saved.data));
      db = await snapshot();
      await call('/api/auth/logout', {}, cookie);
      const expired = await call('/api/admin/data', { db }, cookie);
      assert.equal(expired.status, 401);
      assert.match(expired.data.message, /Войдите/);
    } finally {
      if (ids.photos?.length) await pool.query('DELETE FROM public.photo WHERE id=ANY($1::int[])', [ids.photos]);
      if (ids.tag) {
        await pool.query('DELETE FROM public.figure_tag WHERE tag_id=$1', [ids.tag]);
        await pool.query('DELETE FROM public.tag WHERE id=$1', [ids.tag]);
      }
      if (ids.figure) await pool.query('DELETE FROM public.figure WHERE id=$1', [ids.figure]);
      if (ids.info) await pool.query('DELETE FROM public.info WHERE id=$1', [ids.info]);
      if (ids.kind) await pool.query('DELETE FROM public.kind WHERE id=$1', [ids.kind]);
      if (ids.user) await pool.query('DELETE FROM public.users WHERE id=$1', [ids.user]);
      await new Promise((r) => server.close(r));
    }
  },
);
