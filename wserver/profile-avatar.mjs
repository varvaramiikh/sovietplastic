import { mkdir, readFile, writeFile, rename, unlink, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const directory = () =>
  join(process.env.UPLOADS_DIR || fileURLToPath(new URL('./uploads/', import.meta.url)), 'avatars');
const pathFor = (id) => {
  if (!/^(?:[1-9][0-9]*|[a-f0-9]{32})$/.test(String(id))) throw new Error('Invalid avatar owner');
  return join(directory(), String(id) + '.jpg');
};
export function validateAvatar(value) {
  if (value === undefined || value === '') return;
  if (typeof value !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))
    throw Object.assign(new Error('Выберите фотографию для аватара заново.'), { status: 400 });
  const bytes = Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
  if (bytes.length > 512 * 1024) throw Object.assign(new Error('Аватар больше 512 КБ.'), { status: 413 });
  if (
    bytes.length < 128 ||
    bytes[0] !== 255 ||
    bytes[1] !== 216 ||
    bytes[2] !== 255 ||
    bytes.at(-2) !== 255 ||
    bytes.at(-1) !== 217
  )
    throw Object.assign(new Error('Не удалось прочитать фотографию аватара.'), { status: 400 });
}
export async function avatarUrl(id) {
  try {
    const file = await stat(pathFor(id));
    return `/api/auth/avatar?v=${id}-${file.mtimeMs}`;
  } catch (e) {
    if (e.code === 'ENOENT') return '';
    throw e;
  }
}
export async function avatarBytes(id) {
  return readFile(pathFor(id));
}
async function replace(id, bytes) {
  const target = pathFor(id);
  if (bytes === null) {
    try {
      await unlink(target);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
    return;
  }
  await mkdir(directory(), { recursive: true });
  const temporary = target + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, bytes, { flag: 'wx', mode: 0o600 });
    await rename(temporary, target);
  } finally {
    try {
      await unlink(temporary);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
}
export async function changeAvatar(id, value) {
  if (value === undefined) return async () => {};
  validateAvatar(value);
  let previous = null;
  try {
    previous = await avatarBytes(id);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const bytes = value === '' ? null : Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
  await replace(id, bytes);
  return () => replace(id, previous);
}
export async function withAvatar(user) {
  return user ? { ...user, avatar: await avatarUrl(user.id) } : user;
}
