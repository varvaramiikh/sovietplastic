const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};

export function createCollectionStore(pool) {
  const validate = (body, user, allowed) => {
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((k) => !allowed.includes(k)))
      fail(400, 'Некорректные поля коллекции.');
    if (String(body.ownerId) !== String(user.id)) fail(403, 'Аккаунт изменился. Обновите страницу перед сохранением.');
    if (!Number.isSafeInteger(body.figureId) || body.figureId < 1) fail(400, 'Некорректная статуэтка.');
  };
  async function read(user) {
    const { rows: collection } = await pool.query(
      `SELECT u.collection_initialized, f.figure_id, f.want, f.have
       FROM public.users u LEFT JOIN public.user_collection_flag f ON f.user_id=u.id
       WHERE u.id=$1`,
      [user.id],
    );
    const rows = (
      await pool.query(
        'SELECT figure_id,comment1,price FROM public.user_note WHERE user_id=$1 ORDER BY modify_date,id',
        [user.id],
      )
    ).rows;
    const entries = {};
    for (const flag of collection) {
      if (flag.figure_id !== null)
        entries[flag.figure_id] = { want: flag.want, have: flag.have, note: '', price: '' };
    }
    for (const row of rows)
      entries[row.figure_id] = {
        want: false,
        have: false,
        ...entries[row.figure_id],
        note: row.comment1 || '',
        price: Number(row.price) ? String(Number(row.price)) : '',

      };
    return { userId: user.id, entries, canImportLegacy: collection[0]?.collection_initialized === false && rows.length === 0 };
  }
  async function setFlags(body, user) {
    validate(body, user, ['ownerId', 'figureId', 'want', 'have']);
    const fields = ['want', 'have'].filter((k) => k in body);
    if (!fields.length || fields.some((k) => typeof body[k] !== 'boolean'))
      fail(400, 'Отметки должны быть логическими значениями.');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const account = await client.query(
        'UPDATE public.users SET collection_initialized=true WHERE id=$1 AND NOT is_blocked RETURNING id',
        [user.id],
      );
      if (!account.rowCount) fail(401, 'Войдите в аккаунт.');
      const values = [user.id, body.figureId, body.want ?? null, body.have ?? null];
      if (body.want === true || body.have === true) {
        const saved = await client.query(
          `INSERT INTO public.user_collection_flag AS flags (user_id,figure_id,want,have)
           SELECT $1,f.id,coalesce($3,false),coalesce($4,false)
           FROM public.figure f LEFT JOIN public.kind k ON k.id=f.kind_id
           WHERE f.id=$2 AND f.visible AND (f.kind_id IS NULL OR k.visible)
           ON CONFLICT (user_id,figure_id) DO UPDATE
           SET want=coalesce($3,flags.want),have=coalesce($4,flags.have)`,
          values,
        );
        if (!saved.rowCount) fail(404, 'Статуэтка недоступна.');
      } else {
        await client.query(
          `UPDATE public.user_collection_flag SET want=coalesce($3,want),have=coalesce($4,have)
           WHERE user_id=$1 AND figure_id=$2`,
          values,
        );
        await client.query(
          'DELETE FROM public.user_collection_flag WHERE user_id=$1 AND figure_id=$2 AND NOT want AND NOT have',
          values.slice(0, 2),
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      if (error.code === '23503') fail(404, 'Статуэтка недоступна.');
      throw error;
    } finally {
      client.release();
    }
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
