import { test } from 'node:test';
import { registerTestAccount } from './test-email.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { randomBytes } from 'node:crypto';
test(
  'Collection and notes: durable flags, SQL notes, isolation, parallel patches and logout',
  { skip: !process.env.DB_HOST },
  async () => {
    process.env.NODE_ENV = 'test';
    const directory = mkdtempSync(join(tmpdir(), 'karbolit-collection-'));
    process.env.COLLECTIONS_DIR = directory;
    const { server, userStore, mail } = await import('./server.mjs');
    const { createCollectionStore } = await import('./collection-store.mjs');
    const pool = userStore.pool,
      suffix = randomBytes(6).toString('hex'),
      prefix = 'TEST_C_' + suffix,
      password = 'TestCollection1234!';
    let kind, figure;
    const ids = [];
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
      const accounts = ['A', 'B'].map((v) => ({
        email: prefix.toLowerCase() + v.toLowerCase() + '@example.invalid',
        login: prefix + v,
        name: 'TEST_ Collection ' + v,
        password,
      }));
      const a = await registerTestAccount(base, accounts[0], mail),
        b = await registerTestAccount(base, accounts[1], mail);
      assert.equal(a.status, 200);
      assert.equal(b.status, 200);
      ids.push(a.data.user.id, b.data.user.id);
      kind = (
        await pool.query(
          'INSERT INTO public.kind(name,visible,create_date,modify_date)VALUES($1,true,now(),now())RETURNING id',
          [prefix],
        )
      ).rows[0].id;
      figure = (
        await pool.query(
          'INSERT INTO public.figure(name,kind_id,visible,height,lenght,create_date,modify_date)VALUES($1,$2,true,0,0,now(),now())RETURNING id',
          [prefix, kind],
        )
      ).rows[0].id;
      const flags = { ownerId: ids[0], figureId: figure };
      const note = { ...flags, note: 'TEST_ Private note', price: '1234' };
      assert.equal((await call('/api/account/collection')).status, 401);
      assert.equal((await call('/api/account/notes', note)).status, 401);
      const initial = await call('/api/account/collection', undefined, a.cookie);
      assert.equal(initial.status, 200);
      assert.equal(initial.data.collection.canImportLegacy, true);
      const parallel = await Promise.all([
        call('/api/account/collection', { ...flags, want: true }, a.cookie),
        call('/api/account/collection', { ...flags, have: true }, a.cookie),
      ]);
      assert.ok(parallel.every((r) => r.status === 200));
      assert.equal((await call('/api/account/notes', note, a.cookie)).status, 200);
      let entry = (await call('/api/account/collection', undefined, a.cookie)).data.collection.entries[figure];
      assert.equal(entry.want, true);
      assert.equal(entry.have, true);
      assert.equal(entry.note, note.note);
      assert.equal(entry.price, '1234');
      assert.equal(entry.currency, undefined);
      assert.deepEqual((await call('/api/account/collection', undefined, b.cookie)).data.collection.entries, {});
      assert.equal((await call('/api/account/notes', note, b.cookie)).status, 403);
      assert.equal((await call('/api/account/collection', { ...flags, have: false }, b.cookie)).status, 403);
      assert.equal((await call('/api/account/notes', { ...note, userId: ids[1] }, a.cookie)).status, 400);
      assert.equal((await call('/api/account/collection', { ...flags, want: 'true' }, a.cookie)).status, 400);
      for (const patch of [
        { note: 'a'.repeat(5001) },
        { price: '-1' },
        { price: '1.234' },
        { price: '1000000000' },
        { price: null },
        { currency: 'BTC' },
      ])
        assert.equal((await call('/api/account/notes', { ...note, ...patch }, a.cookie)).status, 400);
      assert.equal(
        (await call('/api/account/collection', { ...flags, figureId: 2147483647, want: true }, a.cookie)).status,
        404,
      );
      assert.equal((await call('/api/account/notes', { ...note, figureId: 2147483647 }, a.cookie)).status, 404);
      const edits = await Promise.all([
        call('/api/account/notes', { ...flags, note: 'TEST_ Parallel note' }, a.cookie),
        call('/api/account/notes', { ...flags, price: '5678' }, a.cookie),
      ]);
      assert.ok(edits.every((r) => r.status === 200));
      const rows = (
        await pool.query('SELECT * FROM public.user_note WHERE user_id=$1 AND figure_id=$2', [ids[0], figure])
      ).rows;
      assert.equal(rows.length, 1);
      assert.equal(rows[0].comment1, 'TEST_ Parallel note');
      assert.equal(Number(rows[0].price), 5678);
      const restarted = createCollectionStore(pool);
      const user = await userStore.findById(ids[0]);
      const durable = await restarted.read(user);
      assert.equal(durable.entries[figure].want, true);
      assert.equal(durable.entries[figure].have, true);
      assert.equal(durable.entries[figure].note, 'TEST_ Parallel note');
      assert.equal((await call('/api/auth/logout', {}, a.cookie)).status, 200);
      assert.equal((await call('/api/account/collection', undefined, a.cookie)).status, 401);
      const signed = await call('/api/auth/login', accounts[0]);
      assert.equal(signed.status, 200);
      entry = (await call('/api/account/collection', undefined, signed.cookie)).data.collection.entries[figure];
      assert.equal(entry.want, true);
      assert.equal(entry.have, true);
      assert.equal(entry.price, '5678');
      await call('/api/account/collection', { ...flags, want: false, have: false }, signed.cookie);
      entry = (await call('/api/account/collection', undefined, signed.cookie)).data.collection.entries[figure];
      assert.equal(entry.want, false);
      assert.equal(entry.have, false);
      assert.equal(entry.note, 'TEST_ Parallel note');
      await call(
        '/api/account/notes',
        { ownerId: ids[1], figureId: figure, note: 'TEST_ B only', price: '0' },
        b.cookie,
      );
      assert.equal(
        (await call('/api/account/collection', undefined, b.cookie)).data.collection.entries[figure].note,
        'TEST_ B only',
      );
      assert.equal(
        (await call('/api/account/collection', undefined, signed.cookie)).data.collection.entries[figure].note,
        'TEST_ Parallel note',
      );
      assert.equal((await call('/api/catalog')).data.db.userNotes.length, 0);
      assert.equal((await call('/api/admin/data', undefined, b.cookie)).status, 403);
    } finally {
      if (ids.length) await pool.query('DELETE FROM public.user_note WHERE user_id=ANY($1::int[])', [ids]);
      if (figure) await pool.query('DELETE FROM public.figure WHERE id=$1', [figure]);
      if (kind) await pool.query('DELETE FROM public.kind WHERE id=$1', [kind]);
      if (ids.length) await pool.query('DELETE FROM public.users WHERE id=ANY($1::int[])', [ids]);
      await new Promise((r) => server.close(r));
      if (!resolve(directory).startsWith(resolve(tmpdir()) + sep + 'karbolit-collection-'))
        throw Error('Unsafe fixture directory');
      rmSync(directory, { recursive: true, force: true });
    }
  },
);
