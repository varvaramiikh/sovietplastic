// @ts-nocheck
import { requestCollection } from '@/api/collection';
import { isStaticDemo } from '@/shared/lib/urls';
let owner = null,
  entries = {},
  drafts = {},
  flags = {},
  pending = 0,
  error = '',
  generation = 0,
  revision = 0;
let queue = Promise.resolve(),
  loading = null,
  journalFailed = false;
const timers = new Map();
const empty = () => ({ want: false, have: false, note: '', price: '' });
const emit = () => window.dispatchEvent(new Event('sp-collection'));
const key = () => 'sp-collection-drafts:' + owner;
const journal = () => {
  try {
    if (owner != null) {
      if (Object.keys(drafts).length || Object.keys(flags).length)
        localStorage.setItem(key(), JSON.stringify({ notes: drafts, flags }));
      else localStorage.removeItem(key());
    }
    journalFailed = false;
  } catch {
    journalFailed = true;
    error = 'Черновик не удалось сохранить в браузере. Дождитесь сохранения на сервере.';
  }
};
function currentId() {
  try {
    return localStorage.getItem('sp-auth') === '1' ? JSON.parse(localStorage.getItem('sp-profile') || '{}').id : null;
  } catch {
    return null;
  }
}
export function collectionEntry(id) {
  return { ...empty(), ...entries[id], ...drafts[id] };
}
export function collectionState() {
  if (String(currentId()) !== String(owner) || owner == null)
    return { want: {}, have: {}, pending: 0, dirty: false, error: '' };
  const want = {},
    have = {};
  for (const [id, entry] of Object.entries(entries)) {
    const value = { ...empty(), ...entry, ...drafts[id] };
    if (value.want) want[id] = { note: value.note, price: value.price };
    if (value.have) have[id] = true;
  }
  return { want, have, pending, dirty: !!(pending || Object.keys(drafts).length || Object.keys(flags).length), error };
}
function apply(value, expected, token) {
  if (String(value.userId) !== String(expected)) throw new Error('Аккаунт изменился. Обновите страницу.');
  if (owner !== expected || generation !== token) return;
  entries = value.entries;
  emit();
}
function schedule(action) {
  const expected = owner,
    token = generation;
  pending++;
  revision++;
  error = '';
  emit();
  const task = queue
    .catch(() => {})
    .then(async () => {
      if (owner !== expected || token !== generation || String(currentId()) !== String(expected))
        throw new Error('Аккаунт изменился. Обновите страницу.');
      try {
        return await action(expected, token);
      } catch (e) {
        if (owner === expected && generation === token) error = e.message;
        throw e;
      } finally {
        if (owner === expected && generation === token) {
          pending--;
          emit();
        }
      }
    });
  queue = task;
  return task;
}
function clearMatching(map, id, patch) {
  for (const [field, value] of Object.entries(patch)) if (map[id]?.[field] === value) delete map[id][field];
  if (map[id] && !Object.keys(map[id]).length) delete map[id];
  journal();
  try {
    localStorage.setItem('sp-collection-updated', String(Date.now()) + Math.random());
  } catch {}
  emit();
}
export function setCollectionFlags(id, patch) {
  if (owner == null) return Promise.reject(new Error('Войдите в аккаунт.'));
  flags[id] = { ...flags[id], ...patch };
  journal();
  return schedule(async (expected, token) => {
    const value = await requestCollection('collection', { ownerId: expected, figureId: Number(id), ...patch });
    if (owner === expected && token === generation) {
      apply(value, expected, token);
      clearMatching(flags, id, patch);
    }
  });
}
export function editCollectionNote(id, patch) {
  if (owner == null) return;
  drafts[id] = { ...drafts[id], ...patch };
  journal();
  error = '';
  emit();
  clearTimeout(timers.get(String(id)));
  timers.set(
    String(id),
    setTimeout(() => {
      timers.delete(String(id));
      persistNote(id).catch(() => {});
    }, 350),
  );
}
function persistNote(id) {
  clearTimeout(timers.get(String(id)));
  timers.delete(String(id));
  const patch = { ...drafts[id] };
  if (!Object.keys(patch).length) return queue.catch(() => {});
  return schedule(async (expected, token) => {
    const value = await requestCollection('notes', { ownerId: expected, figureId: Number(id), ...patch });
    if (owner === expected && generation === token) {
      apply(value, expected, token);
      clearMatching(drafts, id, patch);
    }
  });
}
export function saveCollectionNote(id, patch) {
  drafts[id] = { ...drafts[id], ...patch };
  journal();
  emit();
  return persistNote(id);
}
export async function flushCollection() {
  if (isStaticDemo || owner == null) return;
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  for (const [id, patch] of Object.entries({ ...flags })) await setCollectionFlags(id, patch);
  for (const id of Object.keys(drafts)) await persistNote(id);
  await queue;
  error = '';
  emit();
}
export function clearCollection() {
  generation++;
  owner = null;
  entries = {};
  drafts = {};
  flags = {};
  pending = 0;
  error = '';
  loading = null;
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  emit();
}
export async function loadCollection(userId = currentId()) {
  if (isStaticDemo) return;
  if (userId == null) {
    clearCollection();
    return;
  }
  if (owner !== userId) {
    generation++;
    owner = userId;
    entries = {};
    drafts = {};
    flags = {};
    pending = 0;
    error = '';
    loading = null;
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    try {
      const stored = JSON.parse(localStorage.getItem(key()) || '{}');
      drafts = stored.notes || {};
      flags = stored.flags || {};
    } catch {}
    emit();
  }
  if (loading) return loading;
  const expected = owner,
    token = generation,
    before = revision;
  const task = (async () => {
    try {
      const value = await requestCollection('collection');
      if (owner !== expected || generation !== token) return;
      if (before === revision) apply(value, expected, token);
      const migrationKey = 'sp-collection-migrated:' + expected;
      if (!localStorage.getItem(migrationKey)) {
        let want = {},
          have = {};
        try {
          want = JSON.parse(localStorage.getItem('sp-want') || '{}');
          have = JSON.parse(localStorage.getItem('sp-have') || '{}');
        } catch {}
        localStorage.setItem('sp-collection-legacy:' + expected, JSON.stringify({ want, have }));
        if (value.canImportLegacy) {
          for (const id of new Set([...Object.keys(want), ...Object.keys(have)])) {
            if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) > 2147483647) continue;
            try {
              await setCollectionFlags(id, { want: !!want[id], have: !!have[id] });
              const previous = typeof want[id] === 'string' ? { note: want[id], price: '' } : want[id];
              if (previous && typeof previous === 'object' && (previous.note || previous.price))
                await saveCollectionNote(id, {
                  note: previous.note || '',
                  price: String(previous.price || ''),

                });
            } catch (e) {
              if (e.status !== 404) throw e;
              delete flags[id];
              journal();
            }
          }
        }
        localStorage.setItem(migrationKey, '1');
      }
      if (Object.keys(drafts).length || Object.keys(flags).length) await flushCollection();
      error = '';
      emit();
    } catch (e) {
      if (owner === expected && generation === token) {
        error = e.message;
        emit();
      }
      throw e;
    }
  })();
  loading = task;
  try {
    return await task;
  } finally {
    if (loading === task) loading = null;
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    if (!isStaticDemo && currentId() != null) loadCollection().catch(() => {});
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'sp-auth' || event.key === 'sp-profile' || event.key === 'sp-collection-updated')
      loadCollection().catch(() => {});
  });
  window.addEventListener('beforeunload', (event) => {
    if (collectionState().dirty && journalFailed) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
}
