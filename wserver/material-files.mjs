import { validateImage } from './image-validation.mjs';
import { createWriteStream, createReadStream } from 'node:fs';
import { mkdtemp, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { pipeline } from 'node:stream/promises';
import { Readable, Transform } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

const chunkSize = 1024 * 1024;
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const validId = (value) => {
  if (!Number.isSafeInteger(value) || value < 1) fail(400, 'Некорректный идентификатор.');
};
export async function storeMaterialChunks(client, assetId, file) {
  let chunkNumber = 0;
  let size = 0;
  for await (const chunk of createReadStream(file, { highWaterMark: chunkSize })) {
    await client.query(
      'INSERT INTO public.material_asset_chunk (asset_id,chunk_number,content) VALUES ($1,$2,$3)',
      [assetId, chunkNumber++, chunk],
    );
    size += chunk.length;
  }
  return size;
}

async function* readMaterialChunks(client, assetId) {
  let offset = 0;
  for (;;) {
    const { rows } = await client.query(
      `SELECT chunk_number,content FROM public.material_asset_chunk
       WHERE asset_id=$1 AND chunk_number >= $2 ORDER BY chunk_number LIMIT 8`,
      [assetId, offset],
    );
    if (!rows.length) return;
    for (const row of rows) yield row.content;
    offset = rows.at(-1).chunk_number + 1;
  }
}
function mimeOf(bytes) {
  if (bytes.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg';
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString())) return 'image/gif';
  if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  fail(415, 'Поддерживаются PDF и изображения JPEG, PNG, WebP, GIF.');
}
export function createMaterialFiles(pool) {
  async function requireSchema() {
    if (!(await pool.query("SELECT to_regclass('public.material_asset') AS table_name")).rows[0].table_name)
      fail(503, 'Сначала примените обновление базы данных для загрузки файлов.');
  }
  async function upload(request, infoId, name, actor) {
    validId(infoId);
    await requireSchema();
    if (!(await pool.query('SELECT id FROM public.info WHERE id=$1', [infoId])).rowCount)
      fail(404, 'Материал не найден. Сначала сохраните материал.');
    const configured = Number(process.env.MAX_MATERIAL_FILE_MB || 1024);
    const maxBytes = (Number.isFinite(configured) && configured > 0 ? configured : 1024) * 1024 * 1024;
    if (Number(request.headers['content-length']) > maxBytes) fail(413, `Файл больше ${maxBytes / 1024 / 1024} МБ.`);
    const fileName =
      String(name || 'Файл')
        .split(/[\\/]/)
        .pop()
        .replace(/[\r\n\x00-\x1f]/g, '')
        .slice(0, 240) || 'Файл';
    const staging = await mkdtemp(join(tmpdir(), 'karbolit-upload-'));
    const temporary = join(staging, 'incoming');
    let size = 0,
      header = Buffer.alloc(0);
    const measure = new Transform({
      transform(chunk, _encoding, done) {
        size += chunk.length;
        if (size > maxBytes)
          return done(Object.assign(new Error(`Файл больше ${maxBytes / 1024 / 1024} МБ.`), { status: 413 }));
        if (header.length < 16) header = Buffer.concat([header, chunk.subarray(0, 16 - header.length)]);
        done(null, chunk);
      },
    });
    try {
      await pipeline(request, measure, createWriteStream(temporary, { flags: 'wx' }));
      if (!size) fail(400, 'Пустой файл.');
      const mime = mimeOf(header);
      if (mime.startsWith('image/')) await validateImage(temporary, mime);
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const user = (await client.query('SELECT is_admin,is_blocked FROM public.users WHERE id=$1', [actor.id])).rows[0];
        if (!user?.is_admin || user.is_blocked) fail(403, 'Требуются права активного администратора.');
        const { rows: [row] } = await client.query(
          'INSERT INTO public.material_asset (info_id,file_name,storage_key,mime,size_bytes,created_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
          [infoId, fileName, randomUUID() + '.bin', mime, size, String(actor.id)],
        );
        if (await storeMaterialChunks(client, row.id, temporary) !== size)
          fail(500, 'Не удалось полностью сохранить файл.');
        await client.query('COMMIT');
        return { id: Number(row.id), infoId, fileName, mime, sizeBytes: size, url: `/api/material-files/${row.id}` };
      } catch (e) {
        await client.query('ROLLBACK');
        if (e.code === '23503') fail(409, 'Материал был удалён во время загрузки.');
        throw e;
      } finally {
        client.release();
      }
    } finally {
      try {
        await unlink(temporary).catch(e => { if (e.code !== 'ENOENT') throw e; });
        await rmdir(staging);
      } catch (e) {
        console.error('Unable to clean temporary upload:', e.code || 'storage error');
      }
    }
  }
  async function remove(assetId) {
    validId(assetId);
    await requireSchema();
    const { rowCount } = await pool.query('DELETE FROM public.material_asset WHERE id=$1', [assetId]);
    if (!rowCount) fail(404, 'Файл не найден.');
  }
  async function serve(assetId, response, admin = false) {
    validId(assetId);
    await requireSchema();
    const client = await pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const publication = (await client.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='info' AND column_name='visible') AS ready")).rows[0].ready;
      const { rows: [row] } = await client.query(
        `SELECT a.file_name,a.mime,a.size_bytes,
          EXISTS (SELECT 1 FROM public.material_asset_chunk c WHERE c.asset_id=a.id) AS has_content
         FROM public.material_asset a JOIN public.info i ON i.id=a.info_id WHERE a.id=$1` +
          (publication && !admin ? ' AND i.visible' : ''),
        [assetId],
      );
      if (!row) fail(404, 'Файл не найден.');
      if (!row.has_content) fail(404, 'Вложение ещё не перенесено в базу данных.');
      const attachment = row.mime === 'application/pdf';
      response.writeHead(200, {
        'Content-Type': row.mime,
        'Content-Length': row.size_bytes,
        'Content-Disposition': `${attachment ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(row.file_name).replace(/'/g, '%27')}`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      });
      await pipeline(Readable.from(readMaterialChunks(client, assetId)), response);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
  return { upload, remove, serve };
}
