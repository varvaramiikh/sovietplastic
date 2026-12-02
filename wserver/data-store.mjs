import { validateImage } from './image-validation.mjs';
import { calendarDate } from '../shared/calendar-date.mjs';
import { createHash } from 'node:crypto';

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const snake = key => key === 'length' ? 'lenght' : key.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
const camel = key => key === 'lenght' ? 'length' : key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const convert = row => Object.fromEntries(Object.entries(row).map(([k, v]) => [camel(k), v instanceof Date ? v.toISOString() : v]));
const specs = {
  kinds: ['kind', ['name', 'visible']],
  authors: ['author', ['name', 'text', 'sourceText', 'sourceUrl']],
  tags: ['tag', ['tagText']],
  users: ['users', ['isAdmin', 'isBlocked']],
  figures: ['figure', ['name', 'height', 'length', 'factoryName', 'kindId', 'authorId', 'originalId', 'visible', 'sourceText', 'sourceUrl', 'final', 'comment']],
  infos: ['info', ['infoDate', 'name', 'text', 'sourceText', 'sourceUrl', 'visible']],
  photos: ['photo', ['figureId', 'isMain', 'picture', 'pictureCompressed']],
  userNotes: ['user_note', ['userId', 'figureId', 'enable', 'comment1', 'comment2', 'comment3', 'price']],
  banners: ['banner', ['name', 'image', 'linkUrl', 'visible', 'sortOrder']],
};


const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const id = value => {
  if (!Number.isSafeInteger(value) || value < 1) fail(400, 'Некорректный идентификатор.');
  return value;
};
async function valueFor(field, value, images) {
  if (field === 'infoDate') { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) || !calendarDate(value.slice(0,10))) fail(400, 'Проверьте дату материала.'); const date = calendarDate(value); if (!date) fail(400, 'Проверьте дату материала.'); return date; }
  if (['height', 'length', 'price', 'sortOrder'].includes(field)) {
    if (value != null && !['number','string'].includes(typeof value)) fail(400, 'Некорректное числовое значение.');
    const n = value == null || value === '' ? 0 : Number(value);
    if (!Number.isFinite(n) || n < 0 || n * 100 > Number.MAX_SAFE_INTEGER) fail(400, 'Некорректное числовое значение.');
    if (field === 'sortOrder' && (!Number.isSafeInteger(n) || n > 1000000)) fail(400, 'Порядок баннера должен быть целым числом от 0 до 1000000.');
    return n;
  }

  if (field.endsWith('Id')) return value == null || value === '' ? null : id(value);
  if (['isAdmin', 'isBlocked', 'isMain', 'visible', 'enable', 'final'].includes(field)) {
    if (value == null && field === 'final') return null;
    if (typeof value !== 'boolean') fail(400, 'Некорректное логическое значение.');
    return value;
  }
  if (field === 'picture' || field === 'pictureCompressed' || field === 'image') {
    if (!value) return null;
    if (typeof value !== 'string' || !/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) fail(400, 'Выберите изображение JPEG, PNG, WebP или GIF.');
    const buffer = Buffer.from(value.split(',')[1], 'base64');
    if (buffer.length > 10 * 1024 * 1024) fail(413, 'Изображение больше 10 МБ.');
    if (!images.has(value)) images.set(value, validateImage(buffer, value.slice(5, value.indexOf(';'))));
    await images.get(value);
    return buffer;
  }
  if (value != null && (typeof value !== 'string' || value.length > 1000000)) fail(400, 'Некорректное текстовое значение.');
  return value ?? null;
}

export function createDataStore(pool) {
  async function read(client, admin = false) {
    const schema = (await client.query("SELECT to_regclass('public.banner') IS NOT NULL AND to_regclass('public.material_asset') IS NOT NULL AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='is_blocked') AS ready")).rows[0].ready;
    const publication = (await client.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='info' AND column_name='visible') AS ready")).rows[0].ready;
    const db = { v: 2, source: 'postgres', seq: 1000, figures: [], photos: [], figureTags: [], infos: [], kinds: [], authors: [], tags: [], users: [], userNotes: [], banners: [], materialFiles: [] };
    if (admin) { db.migrationRequired = !schema; db.materialPublicationAvailable = publication; }
    for (const [key, [table]] of Object.entries(specs)) {
      if (key === 'banners' && !schema) continue;
      if (!admin && ['users', 'userNotes'].includes(key)) continue;
      const select = key === 'infos' ? "*,to_char(info_date,'YYYY-MM-DD') AS info_date" : key === 'users' ? `id,name,email,is_admin,${schema ? 'is_blocked' : 'false AS is_blocked'},create_date,created_by,modify_date,modified_by` : key === 'banners' ? 'id,name,link_url,visible,sort_order,create_date,created_by,modify_date,modified_by,(image IS NOT NULL) AS has_image' : key === 'photos' ? 'p.id,p.figure_id,p.is_main,p.create_date,p.created_by,p.modify_date,p.modified_by' : key === 'figures' ? 'f.id,f.name,f.height,f.lenght,f.factory_name,f.kind_id,f.author_id,f.original_id,f.visible,f.source_text,f.source_url,f.final,f.comment,f.create_date,f.created_by,f.modify_date,f.modified_by,(f.picture_main IS NOT NULL) AS has_picture' : '*';
      let from = `public.${table}`;
      if (key === 'figures') from += ' f' + (admin ? '' : ' LEFT JOIN public.kind k ON k.id=f.kind_id');
      if (key === 'photos') from += ' p' + (admin ? '' : ' JOIN public.figure f ON f.id=p.figure_id LEFT JOIN public.kind k ON k.id=f.kind_id');
      const where = admin ? '' : key === 'figures' || key === 'photos' ? ' WHERE f.visible AND (f.kind_id IS NULL OR k.visible)' : key === 'banners' ? ' WHERE visible AND image IS NOT NULL' : key === 'kinds' || (key === 'infos' && publication) ? ' WHERE visible' : '';
      db[key] = (await client.query(`SELECT ${select} FROM ${from}${where} ORDER BY ${key === 'figures' ? 'f.' : key === 'photos' ? 'p.' : ''}id`)).rows.map(convert);
    }
    if (!publication) for (const info of db.infos) info.visible = true;
    db.figureTags = (await client.query('SELECT t.* FROM public.figure_tag t' + (admin ? '' : ' JOIN public.figure f ON f.id=t.figure_id LEFT JOIN public.kind k ON k.id=f.kind_id WHERE f.visible AND (f.kind_id IS NULL OR k.visible)') + ' ORDER BY t.figure_id,t.tag_id')).rows.map(convert);

    for (const banner of db.banners) {
      banner.image = banner.hasImage ? `/api/banners/${banner.id}/image?v=${encodeURIComponent(banner.modifyDate)}` : '';
      delete banner.hasImage;
    }
    db.banners.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
    if (schema) db.materialFiles = (await client.query('SELECT a.id,a.info_id,a.file_name,a.mime,a.size_bytes,a.create_date FROM public.material_asset a' + (!admin && publication ? ' JOIN public.info i ON i.id=a.info_id WHERE i.visible' : '') + ' ORDER BY a.id')).rows.map(row => ({ ...convert(row), id: Number(row.id), sizeBytes: Number(row.size_bytes), url: `/api/material-files/${row.id}` }));
    for (const n of db.userNotes) { n.price = Number(n.price); delete n.currency; }
    for (const p of db.photos) {
      const version = encodeURIComponent(p.modifyDate || '');
      p.picture = `/api/photos/${p.id}?v=${version}`;
      p.pictureCompressed = `/api/photos/${p.id}?small=1&v=${version}`;
      p.sort = p.id;
    }
    for (const f of db.figures) {
      f.height = Number(f.height) || null; f.length = Number(f.length) || null;
      const photos = db.photos.filter(p => p.figureId === f.id);
      const main = photos.find(p => p.isMain) || photos[0];
      f.pictureMainId = main?.id || null;
      f.pictureMainUrl = !main && f.hasPicture ? `/api/figures/${f.id}/image?v=${encodeURIComponent(f.modifyDate)}` : '';
      delete f.hasPicture;
    }
    if (admin) {
      db.lastSave = Object.keys(specs).flatMap(key => db[key].map(row => row.modifyDate || '')).sort().at(-1) || '';
      db.revision = createHash('sha256').update(JSON.stringify(db)).digest('hex');
    } else {
      for (const rows of [db.figures, db.photos, db.kinds, db.authors, db.tags, db.infos, db.figureTags]) {
        for (const row of rows) { delete row.createdBy; delete row.modifiedBy; delete row.comment; }
      }
    }
    return db;
  }
  async function snapshot(admin = false) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const db = await read(client, admin);
      await client.query('COMMIT');
      return db;
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  }
  async function save(incoming, actor) {
    if (!actor?.isAdmin) fail(403, 'Требуются права администратора.');
    const client = await pool.connect();
    const images = new Map();
    try {
      await client.query('BEGIN');
      await client.query('LOCK TABLE public.users, public.kind, public.author, public.tag, public.figure, public.info, public.photo, public.user_note, public.figure_tag IN SHARE ROW EXCLUSIVE MODE');
      const current = await read(client, true);
      if (!current.migrationRequired) await client.query('LOCK TABLE public.banner, public.material_asset IN SHARE ROW EXCLUSIVE MODE');
      if (!incoming?.revision || incoming.revision !== current.revision) fail(409, 'Данные изменены в другом окне. Обновите страницу и повторите изменение.');
      for (const key of [...Object.keys(specs), 'figureTags']) {
        if (key === 'banners' && current.migrationRequired && !incoming?.banners) incoming.banners = [];
        if (!Array.isArray(incoming[key]) || incoming[key].length > 50000) fail(400, 'Некорректная структура данных.');
        if (incoming[key].some(row => !row || typeof row !== 'object' || Array.isArray(row))) fail(400, 'Некорректная запись.');
        if (key !== 'figureTags') {
          const ids = incoming[key].map(r => r.id);
          if (new Set(ids).size !== ids.length) fail(400, 'Повтор идентификатора.');
          for (const row of incoming[key]) {
            if (key === 'photos' && row.id < 0) {
              if (!current.photos.some(p => p.id === row.id && p.virtual && p.figureId === row.figureId && p.picture === row.picture && p.pictureCompressed === row.pictureCompressed)) fail(400, 'Главное изображение из старой базы нельзя редактировать как отдельное фото. Добавьте новое фото.');
            } else id(row.id);
          }
        }
      }
      if (!incoming.users.some(u => u.isAdmin === true && !u.isBlocked)) fail(400, 'Должен остаться хотя бы один активный администратор.');
      if (!incoming.users.some(u => u.id === actor.id && u.isAdmin === true && !u.isBlocked)) fail(400, 'Нельзя заблокировать свой аккаунт или снять с себя права администратора.');
      if (incoming.users.length !== current.users.length || incoming.users.some(u => !current.users.some(old => old.id === u.id))) fail(403, 'Администратор не может создавать или удалять пользователей.');
      if (!same(incoming.userNotes, current.userNotes)) fail(403, 'Заметки пользователей доступны администратору только для просмотра.');
      if (current.migrationRequired && (incoming.banners.length || incoming.users.some(u => u.isBlocked !== current.users.find(old => old.id === u.id)?.isBlocked))) fail(503, 'Подключите базу с поддержкой баннеров и блокировки пользователей.');
      if (!current.materialPublicationAvailable && incoming.infos.some(row => !current.infos.some(old => old.id === row.id && old.visible === row.visible))) fail(503, 'Подключите базу с поддержкой публикации материалов.');
      for (const u of incoming.users) {
        const old = current.users.find(p => p.id === u.id);
        if (u.newPassword || ['email', 'name'].some(key => !same(u[key], old[key]))) fail(403, 'Можно менять только доступ к админке и блокировку пользователя.');
      }
      const previousPhotosForMain = new Map(current.photos.map(photo => [photo.id, photo]));
      const affectedMain = new Set();
      for (const photo of incoming.photos) {
        const old = previousPhotosForMain.get(photo.id);
        if (!old || old.figureId !== photo.figureId || old.isMain !== photo.isMain) { affectedMain.add(photo.figureId); if (old) affectedMain.add(old.figureId); }
      }
      for (const old of current.photos) if (!incoming.photos.some(photo => photo.id === old.id)) affectedMain.add(old.figureId);
      for (const figureId of affectedMain) {
        const photos = incoming.photos.filter(photo => photo.figureId === figureId);
        if (photos.filter(photo => photo.isMain === true).length > 1) fail(400, 'У статуэтки может быть только одно главное фото.');
        if (photos.length && !photos.some(photo => photo.isMain === true)) {
          const previous = current.figures.find(figure => figure.id === figureId)?.pictureMainId;
          (photos.find(photo => photo.id === previous) || photos.slice().sort((a,b)=>a.id-b.id)[0]).isMain = true;
        }
      }
      const oldLinks = new Map(current.figureTags.map(r => [`${r.figureId}:${r.tagId}`, r]));
      const newLinks = new Map(incoming.figureTags.map(r => [`${id(r.figureId)}:${id(r.tagId)}`, r]));
      const taggedFigures = new Set(incoming.figureTags.map(row => row.figureId));
      const previouslyTagged = new Set(current.figureTags.map(row => row.figureId));
      const oldFigures = new Map(current.figures.map(row => [row.id, row]));
      for (const figure of incoming.figures) {
        const old = oldFigures.get(figure.id);
        const changed = !old || specs.figures[1].some(field => !same(figure[field], old[field]));
        if (!taggedFigures.has(figure.id) && (changed || previouslyTagged.has(figure.id)))
          fail(400, 'У статуэтки должен быть хотя бы один тег.');
      }
      for (const [key, row] of oldLinks) if (!newLinks.has(key)) await client.query('DELETE FROM public.figure_tag WHERE figure_id=$1 AND tag_id=$2', [row.figureId, row.tagId]);
      for (const [key, [table, fields]] of Object.entries(specs)) {
        if (key === 'banners' && current.migrationRequired) continue;
        const previous = new Map(current[key].map(r => [r.id, r]));
        for (const row of incoming[key]) {
          if (key === 'photos' && row.id < 0) continue;
          const old = previous.get(row.id);
          if (key === 'banners') {
            if (!row.name?.trim() || row.name.length > 200) fail(400, 'Укажите название баннера до 200 символов.');
            if (row.linkUrl && !/^https?:\/\//i.test(row.linkUrl) && !/^\/(?!\/)/.test(row.linkUrl)) fail(400, 'Ссылка баннера должна быть адресом сайта или начинаться с /.');
            if (row.visible && !row.image) fail(400, 'Для видимого баннера загрузите изображение.');
          }
          const changed = fields.filter(field => !(key === 'infos' && field === 'visible' && !current.materialPublicationAvailable) && (!old || !same(row[field], old[field])));
          const titleField = key === 'tags' ? 'tagText' : 'name';
          if (['figures','infos','kinds','authors','tags','banners'].includes(key) && changed.includes(titleField)) {
            const maxLength = key === 'tags' ? 100 : key === 'banners' ? 200 : 500;
            if (typeof row[titleField] !== 'string' || !row[titleField].trim() || row[titleField].length > maxLength) fail(400, `Укажите название длиной от 1 до ${maxLength} символов.`);
          }
          for (const field of ['sourceUrl','linkUrl']) if (changed.includes(field) && row[field]) {
            let valid = typeof row[field] === 'string' && !/[\x00-\x20]/.test(row[field]);
            if (valid && field === 'linkUrl' && /^\/(?!\/)/.test(row[field])) continue;
            try { const url = new URL(row[field]); valid = valid && ['http:','https:'].includes(url.protocol) && !!url.hostname; } catch { valid = false; }
            if (!valid) fail(400, 'Укажите корректную ссылку HTTP/HTTPS.');
          }
          if (key === 'photos' && old && !same(row.sort, old.sort)) fail(400, 'Порядок дополнительных фото пока не поддерживается структурой базы. Главное фото можно назначить.');
          if (!changed.length) continue;
          const values = [];
          for (const field of changed) values.push(await valueFor(field, row[field], images));
          if (old) {
            await client.query(`UPDATE public.${table} SET ${changed.map((field, i) => `${snake(field)}=$${i + 1}`).join(',')},modify_date=now(),modified_by=$${values.length + 1} WHERE id=$${values.length + 2}`, [...values, String(actor.id), row.id]);
          } else {
            const max = Number((await client.query(`SELECT coalesce(max(id),0) AS id FROM public.${table}`)).rows[0].id);
            if (row.id > max + 1000) fail(400, 'Некорректный новый идентификатор.');
            let next;
            do { next = Number((await client.query("SELECT nextval(pg_get_serial_sequence($1,'id')) AS id", ['public.' + table])).rows[0].id); } while (next < row.id);
            await client.query(`INSERT INTO public.${table} (id,${changed.map(snake).join(',')},create_date,modify_date,created_by,modified_by) VALUES ($1,${values.map((_, i) => '$' + (i + 2)).join(',')},now(),now(),$${values.length + 2},$${values.length + 2})`, [row.id, ...values, String(actor.id)]);
          }
        }
      }
      for (const key of ['photos', 'figures', 'infos', 'tags', 'authors', 'kinds', 'banners']) {
        if (key === 'banners' && current.migrationRequired) continue;
        const [table] = specs[key], ids = new Set(incoming[key].map(r => r.id));
        for (const row of current[key]) if (!row.virtual && !ids.has(row.id)) await client.query(`DELETE FROM public.${table} WHERE id=$1`, [row.id]);
      }
      for (const [key, row] of newLinks) if (!oldLinks.has(key)) await client.query('INSERT INTO public.figure_tag (figure_id,tag_id,create_date,modify_date,created_by,modified_by) VALUES ($1,$2,now(),now(),$3,$3)', [row.figureId, row.tagId, String(actor.id)]);
      const photoFigures = new Set();
      const previousPhotos = new Map(current.photos.map(p => [p.id, p]));
      const nextPhotos = new Map(incoming.photos.map(p => [p.id, p]));
      for (const p of current.photos) if (!nextPhotos.has(p.id)) photoFigures.add(p.figureId);
      for (const p of incoming.photos) {
        const old = previousPhotos.get(p.id);
        if (!old || !same([p.figureId,p.isMain,p.picture,p.pictureCompressed], [old.figureId,old.isMain,old.picture,old.pictureCompressed])) {
          photoFigures.add(p.figureId); if (old) photoFigures.add(old.figureId);
        }
      }
      for (const figureId of photoFigures) {
        await client.query('UPDATE public.figure SET picture_main=(SELECT coalesce(picture,picture_compressed) FROM public.photo WHERE figure_id=$1 ORDER BY is_main DESC,id LIMIT 1),modify_date=now(),modified_by=$2 WHERE id=$1', [figureId, String(actor.id)]);
      }
      const saved = await read(client, true);
      await client.query('COMMIT');
      return saved;
    } catch (e) {
      await client.query('ROLLBACK');
      if (e.code === '23503') fail(400, 'Запись связана с другими данными. Проверьте выбранные связи.');
      if (e.code === '23505') fail(409, 'Такая запись уже существует. Обновите страницу.');
      if (e.code === '23502' && e.column === 'kind_id') fail(503, 'Подключите базу, в которой тип статуэтки необязателен.');
      if (e.code === '23502' || e.code === '22007' || e.code === '22001') fail(400, 'Проверьте обязательные поля и даты.');
      throw e;
    } finally { client.release(); }
  }
  async function image(type, imageId, small, admin) {
    id(imageId);
    if (type === 'banner' && !(await pool.query("SELECT to_regclass('public.banner') AS name")).rows[0].name) fail(404, 'Баннер не найден.');
    const result = type === 'banner' ? await pool.query('SELECT image AS bytes FROM public.banner WHERE id=$1 AND ($2 OR visible)', [imageId, !!admin]) : type === 'photo'
      ? await pool.query(`SELECT ${small ? 'coalesce(p.picture_compressed,p.picture)' : 'coalesce(p.picture,p.picture_compressed)'} AS bytes FROM public.photo p JOIN public.figure f ON f.id=p.figure_id LEFT JOIN public.kind k ON k.id=f.kind_id WHERE p.id=$1 AND ($2 OR (f.visible AND (f.kind_id IS NULL OR k.visible)))`, [imageId, !!admin])
      : await pool.query('SELECT f.picture_main AS bytes FROM public.figure f LEFT JOIN public.kind k ON k.id=f.kind_id WHERE f.id=$1 AND ($2 OR (f.visible AND (f.kind_id IS NULL OR k.visible)))', [imageId, !!admin]);
    const bytes = result.rows[0]?.bytes;
    if (!bytes) fail(404, 'Фото не найдено.');
    const typeName = bytes[0] === 0xff && bytes[1] === 0xd8 ? 'image/jpeg' : bytes.subarray(0, 4).toString('hex') === '89504e47' ? 'image/png' : bytes.subarray(0, 3).toString() === 'GIF' ? 'image/gif' : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
    if (!typeName) fail(415, 'Формат изображения не поддерживается.');
    return { bytes, type: typeName };
  }
  async function readPublicPageName(kind, requestedId) {
    const firstArticle = kind === 'article' && requestedId === null;
    const recordId = Number(requestedId);
    if (!firstArticle && (!/^[1-9]\d*$/.test(requestedId || '') || recordId > 2147483647)) return null;

    const { rows } = kind === 'figurine'
      ? await pool.query(
        'SELECT f.name FROM public.figure f LEFT JOIN public.kind k ON k.id=f.kind_id WHERE f.id=$1 AND f.visible AND (f.kind_id IS NULL OR k.visible)',
        [recordId],
      )
      : await pool.query(
        "SELECT i.name FROM public.info i WHERE coalesce((to_jsonb(i)->>'visible')::boolean, true) AND ($1::integer IS NULL OR i.id=$1) ORDER BY i.id LIMIT 1",
        [firstArticle ? null : recordId],
      );
    return rows.length ? String(rows[0].name || '').trim() || 'Без названия' : null;
  }

  async function readCatalogTypesVisibility() {
    try {
      const { rows } = await pool.query(
        'SELECT show_catalog_types FROM public.catalog_settings WHERE singleton = true',
      );
      return rows[0]?.show_catalog_types !== false;
    } catch (error) {
      if (error.code === '42P01') return true;
      throw error;
    }
  }

  async function saveCatalogTypesVisibility(showCatalogTypes) {
    try {
      await pool.query(
        `INSERT INTO public.catalog_settings (singleton, show_catalog_types)
         VALUES (true, $1)
         ON CONFLICT (singleton) DO UPDATE SET show_catalog_types = EXCLUDED.show_catalog_types`,
        [showCatalogTypes],
      );
    } catch (error) {
      if (error.code === '42P01')
        fail(503, 'Подключите базу с настройками видимости фильтров каталога.');
      throw error;
    }
  }

  return { snapshot, save, image, readPublicPageName, readCatalogTypesVisibility, saveCatalogTypesVisibility };
}
