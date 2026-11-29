import { validateImage } from './image-validation.mjs';
import { createWriteStream, createReadStream } from 'node:fs';
import { mkdir, rename, unlink, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const uploadsDirectory = process.env.UPLOADS_DIR || fileURLToPath(new URL('./uploads/', import.meta.url));
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const validId = (value) => {
  if (!Number.isSafeInteger(value) || value < 1) fail(400, 'Некорректный идентификатор.');
};
function filePath(key) {
  if (!/^[a-f0-9-]{36}\.bin$/.test(key)) fail(500, 'Некорректное имя файла хранилища.');
  return join(uploadsDirectory, key);
}
export async function removeStoredFile(key) {
  try {
    await unlink(filePath(key));
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('Unable to remove material file:', e.code || 'storage error');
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
    await mkdir(uploadsDirectory, { recursive: true });
    const key = randomUUID() + '.bin',
      target = filePath(key),
      temporary = target + '.upload';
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
      const user = (await pool.query('SELECT is_admin,is_blocked FROM public.users WHERE id=$1', [actor.id])).rows[0];
      if (!user?.is_admin || user.is_blocked) fail(403, 'Требуются права активного администратора.');
      await rename(temporary, target);
      const row = (
        await pool.query(
          'INSERT INTO public.material_asset (info_id,file_name,storage_key,mime,size_bytes,created_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
          [infoId, fileName, key, mime, size, String(actor.id)],
        )
      ).rows[0];
      return { id: Number(row.id), infoId, fileName, mime, sizeBytes: size, url: `/api/material-files/${row.id}` };
    } catch (e) {
      for (const path of [temporary, target]) {
        try {
          await unlink(path);
        } catch {}
      }
      if (e.code === '23503') fail(409, 'Материал был удалён во время загрузки.');
      throw e;
    }
  }
  async function remove(assetId) {
    validId(assetId);
    await requireSchema();
    const row = (await pool.query('DELETE FROM public.material_asset WHERE id=$1 RETURNING storage_key', [assetId]))
      .rows[0];
    if (!row) fail(404, 'Файл не найден.');
    await removeStoredFile(row.storage_key);
  }
  async function serve(assetId, response, admin = false) {
    validId(assetId);
    await requireSchema();
    const publication = (await pool.query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='info' AND column_name='visible') AS ready")).rows[0].ready;
    const row = (
      await pool.query('SELECT a.* FROM public.material_asset a JOIN public.info i ON i.id=a.info_id WHERE a.id=$1' + (publication && !admin ? ' AND i.visible' : ''), [
        assetId,
      ])
    ).rows[0];
    if (!row) fail(404, 'Файл не найден.');
    const path = filePath(row.storage_key);
    let information;
    try {
      information = await stat(path);
    } catch (e) {
      if (e.code === 'ENOENT') fail(404, 'Файл отсутствует в хранилище.');
      throw e;
    }
    const attachment = row.mime === 'application/pdf';
    response.writeHead(200, {
      'Content-Type': row.mime,
      'Content-Length': information.size,
      'Content-Disposition': `${attachment ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(row.file_name).replace(/'/g, '%27')}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    });
    await pipeline(createReadStream(path), response);
  }
  return { upload, remove, serve };
}
