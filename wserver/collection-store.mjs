import { mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};

export function createCollectionStore(pool) {
  const directory = process.env.COLLECTIONS_DIR || fileURLToPath(new URL('./data/collections/', import.meta.url));
  const queues = new Map();
  const path = (userId) => {
    if (!Number.isSafeInteger(userId) || userId < 1) fail(400, 'Некорректный аккаунт.');
    return join(directory, userId + '.json');
  };
  async function flags(userId) {
    try {
      return { exists: true, entries: JSON.parse(await readFile(path(userId), 'utf8')) };
    } catch (e) {
      if (e.code === 'ENOENT') return { exists: false, entries: {} };
      throw e;
    }
  }
  async function write(userId, entries) {
    await mkdir(directory, { recursive: true });
    const target = path(userId),
      temporary = target + '.' + randomUUID() + '.tmp';
    try {
      await writeFile(temporary, JSON.stringify(entries), { flag: 'wx', mode: 0o600 });
      await rename(temporary, target);
    } finally {
      try {
        await unlink(temporary);
      } catch (e) {
        if (e.code !== 'ENOENT') throw e;
      }
    }
  }
  async function serialized(userId, action) {
    const previous = queues.get(userId) || Promise.resolve();
    const current = previous.catch(() => {}).then(action);
    queues.set(userId, current);
    try {
      return await current;
    } finally {
      if (queues.get(userId) === current) queues.delete(userId);
    }
  }
  const validate = (body, user, allowed) => {
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((k) => !allowed.includes(k)))
      fail(400, 'Некорректные поля коллекции.');
    if (String(body.ownerId) !== String(user.id)) fail(403, 'Аккаунт изменился. Обновите страницу перед сохранением.');
    if (!Number.isSafeInteger(body.figureId) || body.figureId < 1) fail(400, 'Некорректная статуэтка.');
  };
  async function read(user) {
    if (queues.has(user.id)) await queues.get(user.id).catch(() => {});
    const stored = await flags(user.id);
    const rows = (
      await pool.query(
        'SELECT figure_id,comment1,price FROM public.user_note WHERE user_id=$1 ORDER BY modify_date,id',
        [user.id],
      )
    ).rows;
    const entries = {};
    for (const [id, value] of Object.entries(stored.entries))
      entries[id] = { want: !!value.want, have: !!value.have, note: '', price: '' };
    for (const row of rows)
      entries[row.figure_id] = {
        want: false,
        have: false,
        ...entries[row.figure_id],
        note: row.comment1 || '',
        price: Number(row.price) ? String(Number(row.price)) : '',

      };
    return { userId: user.id, entries, canImportLegacy: !stored.exists && rows.length === 0 };
  }
  async function setFlags(body, user) {
    validate(body, user, ['ownerId', 'figureId', 'want', 'have']);
    const fields = ['want', 'have'].filter((k) => k in body);
    if (!fields.length || fields.some((k) => typeof body[k] !== 'boolean'))
      fail(400, 'Отметки должны быть логическими значениями.');
    await serialized(user.id, async () => {
      if (
        fields.some((k) => body[k]) &&
        !(
          await pool.query(
            'SELECT 1 FROM public.figure f LEFT JOIN public.kind k ON k.id=f.kind_id WHERE f.id=$1 AND f.visible AND (f.kind_id IS NULL OR k.visible)',
            [body.figureId],
          )
        ).rowCount
      )
        fail(404, 'Статуэтка недоступна.');
      const stored = await flags(user.id);
      const entry = { want: false, have: false, ...stored.entries[body.figureId] };
      for (const field of fields) entry[field] = body[field];
      if (entry.want || entry.have) stored.entries[body.figureId] = entry;
      else delete stored.entries[body.figureId];
      await write(user.id, stored.entries);
    });
    return read(user);
  }
  async function setNote(body, user) {
    validate(body, user, ['ownerId', 'figureId', 'note', 'price']);
    if (!['note', 'price'].some((k) => k in body)) fail(400, 'Нет изменений заметки.');
    if ('note' in body && (typeof body.note !== 'string' || body.note.length > 5000))
      fail(400, 'Заметка должна быть не длиннее 5000 символов.');
    if (
      'price' in body &&
      (!['number', 'string'].includes(typeof body.price) ||
        !/^(?:[0-9]{1,9}(?:\.[0-9]{1,2})?)?$/.test(String(body.price)) ||
        !Number.isFinite(Number(body.price)))
    )
      fail(400, 'Цена: от 0 до 999999999,99.');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const actor = (await client.query('SELECT * FROM public.users WHERE id=$1 FOR UPDATE', [user.id])).rows[0];
      if (!actor || actor.is_blocked) fail(401, 'Войдите в аккаунт.');
      const existing = (
        await client.query(
          'SELECT * FROM public.user_note WHERE user_id=$1 AND figure_id=$2 ORDER BY modify_date DESC,id DESC LIMIT 1',
          [user.id, body.figureId],
        )
      ).rows[0];
      if (
        !existing &&
        !(
          await client.query(
            'SELECT 1 FROM public.figure f LEFT JOIN public.kind k ON k.id=f.kind_id WHERE f.id=$1 AND f.visible AND (f.kind_id IS NULL OR k.visible)',
            [body.figureId],
          )
        ).rowCount
      )
        fail(404, 'Статуэтка недоступна.');
      const note = body.note ?? existing?.comment1 ?? '';
      const price = 'price' in body ? Number(body.price || 0) : (existing?.price ?? 0);
      if (existing) {
        await client.query(
          'UPDATE public.user_note SET comment1=$1,price=$2,enable=true,modify_date=now(),modified_by=$3 WHERE id=$4',
          [note, price, String(user.id), existing.id],
        );
      } else {
        const legacy = (await client.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_note' AND column_name='currency') AS present")).rows[0].present;
        await client.query(
          `INSERT INTO public.user_note (user_id,figure_id,enable,comment1,price,create_date,modify_date,created_by,modified_by${legacy ? ',currency' : ''}) VALUES ($1,$2,true,$3,$4,now(),now(),$5,$5${legacy ? ',0' : ''})`,
          [user.id, body.figureId, note, price, String(user.id)],
        );
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    return read(user);
  }
  return { read, setFlags, setNote };
}
