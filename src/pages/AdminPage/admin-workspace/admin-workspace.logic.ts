// @ts-nocheck
import { calendarDate } from '../../../../shared/calendar-date.mjs';
import { useEffect, useRef, useState } from 'react';
import { ADMIN_SECTION_ROUTES, type AdminPageSection } from '@/app/routes';
import { authRequest } from '@/api/auth';
import { publicUrl } from '@/shared/lib/urls';
import { deleteMaterialFile, uploadMaterialFile } from '@/api/material-files';
import { loadServerDb, saveCatalogTypesVisibility, saveServerDb } from '@/data/serverDb';

export const names = {
  figures: 'Статуэтки',
  infos: 'Материалы',
  banners: 'Баннеры',
  kinds: 'Типы статуэток',
  authors: 'Авторы',
  tags: 'Теги',
  users: 'Пользователи',
};
export const singular = {
  figures: 'Статуэтка',
  infos: 'Материал',
  banners: 'Баннер',
  kinds: 'Тип статуэтки',
  authors: 'Автор',
  tags: 'Тег',
  users: 'Пользователь',
};
export const groups = [
  ['Основная информация', ['figures', 'infos', 'banners']],
  ['Справочники', ['kinds', 'authors', 'tags']],
  ['Администрирование', ['users']],
];
export const optionalColumns = [
  ['author', 'Автор'],
  ['factory', 'Производитель'],
  ['photos', 'Фотографии, шт.'],
  ['height', 'Высота, см'],
  ['length', 'Длина, см'],
];
const copy = (value) => structuredClone(value);
const nextId = (rows) => Math.max(0, ...rows.map((row) => row.id)) + 1;
export const date = (value) => (value ? new Date(value).toLocaleString('ru-RU') : '—');
export const size = (bytes) =>
  bytes >= 1024 ** 3
    ? (bytes / 1024 ** 3).toFixed(2) + ' ГБ'
    : bytes >= 1024 ** 2
      ? (bytes / 1024 ** 2).toFixed(1) + ' МБ'
      : Math.ceil(bytes / 1024) + ' КБ';
export const label = (row) => row?.name || row?.tagText || 'Без названия';
export const thumb = (db, figure) => {
  const photos = db.photos.filter((photo) => photo.figureId === figure.id);
  const photo =
    photos.find((photo) => photo.id === figure.pictureMainId) || photos.find((photo) => photo.isMain) || photos[0];
  return photo?.pictureCompressed || photo?.picture || figure.pictureMainUrl || '';
};
const dataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Не удалось прочитать файл.'));
    reader.readAsDataURL(file);
  });
export async function picture(file) {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type))
    throw new Error('Выберите JPEG, PNG, WebP или GIF.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Фотография больше 10 МБ.');
  return dataUrl(file);
}
function createEdit(db, section, record) {
  let draft = record ? copy(record) : { name: '', visible: false };
  if (section === 'figures')
    draft = {
      name: '',
      kindId: null,
      authorId: null,
      originalId: null,
      factoryName: '',
      height: '',
      length: '',
      sourceText: '',
      sourceUrl: '',
      final: false,
      comment: '',
      visible: true,
      ...draft,
      tagIds: record ? db.figureTags.filter((link) => link.figureId === record.id).map((link) => link.tagId) : [],
    };
  if (section === 'infos')
    draft = { infoDate: calendarDate(new Date()), text: '', sourceText: '', sourceUrl: '', ...draft };
  if (section === 'authors') draft = { text: '', sourceText: '', sourceUrl: '', ...draft };
  if (section === 'tags' && !record) draft = { tagText: '' };
  if (section === 'banners') draft = { name: '', image: '', linkUrl: '', visible: false, sortOrder: 0, ...draft };
  return { id: record?.id || null, draft, original: JSON.stringify(draft) };
}

function clearEditUrl() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('edit')) {
    url.searchParams.delete('edit');
    window.history.replaceState(window.history.state, '', url);
  }
}

export function useAdminWorkspace(section: AdminPageSection) {
  const [db, setDb] = useState(null),
    [me, setMe] = useState(null),
    [error, setError] = useState('');
  const [edit, setEdit] = useState(null),
    [tab, setTab] = useState('main');
  const [q, setQ] = useState(''),
    [page, setPage] = useState(1),
    [sort, setSort] = useState({ key: 'id', direction: -1 });
  const [columns, setColumns] = useState(() => {
      try {
        const value = JSON.parse(localStorage.getItem('siteAdminColumnsV2') || '[]');
        return Array.isArray(value) ? value.filter((key) => optionalColumns.some(([allowed]) => allowed === key)) : [];
      } catch {
        return [];
      }
    }),
    [kindFilter, setKindFilter] = useState(''),
    [visibility, setVisibility] = useState('');
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [confirmation, setConfirmation] = useState(null),
    [viewer, setViewer] = useState(null);
  const [progress, setProgress] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const writing = useRef(false),
    uploadRequest = useRef(null);
  const leaving = useRef(false);
  const dirty = edit && JSON.stringify(edit.draft) !== edit.original;
  useEffect(() => {
    try {
      localStorage.setItem('siteAdminColumnsV2', JSON.stringify(columns));
    } catch {}
  }, [columns]);
  useEffect(() => {
    let current = true;
    document.title = `${section === 'overview' ? 'Обзор' : names[section]} — админ-панель «Советский пластик»`;
    const editId = new URLSearchParams(window.location.search).get('edit');
    (async () => {
      try {
        const { user } = await authRequest('admin');
        const data = await loadServerDb(true);
        if (current) {
          setMe(user);
          setDb(data);
          const record = section !== 'overview' && editId && data[section].find((row) => String(row.id) === editId);
          if (record) setEdit(createEdit(data, section, record));
        }
      } catch (e) {
        if (current) setError(e.message);
      }
    })();
    return () => {
      current = false;
      uploadRequest.current?.abort();
    };
  }, [section]);
  useEffect(() => {
    const refresh = (event) => {
      if (event.persisted) {
        leaving.current = true;
        window.location.reload();
      }
    };
    window.addEventListener('pageshow', refresh);
    return () => window.removeEventListener('pageshow', refresh);
  }, []);
  useEffect(() => {
    if (!dirty && !busy) return;
    const before = (event) => {
      if (!leaving.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', before);
    return () => window.removeEventListener('beforeunload', before);
  }, [dirty, busy]);
  const patch = (values) => setEdit((current) => ({ ...current, draft: { ...current.draft, ...values } }));
  function guarded(action) {
    if (busy) return;
    if (dirty)
      setConfirmation({
        title: 'Есть несохранённые изменения',
        text: 'Выйти без сохранения?',
        action,
        button: 'Выйти без сохранения',
      });
    else action();
  }
  function navigate() {
    guarded(() => {
      clearEditUrl();
      setEdit(null);
      setQ('');
      setPage(1);
      setKindFilter('');
      setVisibility('');
      setTab('main');
      setError('');
      setMessage('');
    });
  }
  function leave(url) {
    leaving.current = true;
    window.location.assign(url);
  }
  function followSectionLink(event, key) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    setNavOpen(false);
    const url = event.currentTarget.href;
    if (key === section) navigate();
    else guarded(() => leave(url));
  }
  function open(key, record = null, targetTab = 'main') {
    guarded(() => {
      if (key !== section) {
        leave(publicUrl(`${ADMIN_SECTION_ROUTES[key]}?edit=${record.id}`));
        return;
      }
      setEdit(createEdit(db, section, record));
      setTab(targetTab);
      setError('');
      setMessage('');
    });
  }
  async function saveChanges(write, success) {
    if (writing.current) throw new Error('Дождитесь завершения сохранения.');
    writing.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const saved = await write();
      setDb(saved);
      setMessage(success);
      return saved;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  function persist(next, success = 'Изменения сохранены') {
    return saveChanges(() => saveServerDb(next), success);
  }
  async function changeCatalogTypesVisibility(showCatalogTypes) {
    if (busy || writing.current) return;
    try {
      await saveChanges(
        async () => ({ ...db, showCatalogTypes: await saveCatalogTypesVisibility(showCatalogTypes) }),
        showCatalogTypes ? 'Фильтр «Типы» включён' : 'Фильтр «Типы» скрыт',
      );
    } catch {}
  }
  async function save(event) {
    event?.preventDefault();
    if (busy || !edit) return;
    try {
      const next = copy(db),
        draft = copy(edit.draft);
      const recordId = edit.id || nextId(next[section]);
      if (section === 'users') {
        const user = next.users.find((row) => row.id === edit.id);
        user.isAdmin = !!draft.isAdmin;
        user.isBlocked = !!draft.isBlocked;
      } else {
        if (section === 'tags') draft.tagText = String(draft.tagText || '').trim();
        else draft.name = String(draft.name || '').trim();
        if (!(section === 'tags' ? draft.tagText : draft.name)) throw new Error('Заполните название.');
        if (section === 'figures') {
          if (!draft.tagIds?.length) throw new Error('Выберите хотя бы один тег.');
          for (const field of ['height', 'length']) {
            const value = String(draft[field] ?? '').replace(',', '.');
            if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) throw new Error('Проверьте размеры.');
            draft[field] = value ? Number(value) : null;
          }
          next.figureTags = next.figureTags
            .filter((link) => link.figureId !== recordId)
            .concat(draft.tagIds.map((tagId) => ({ figureId: recordId, tagId })));
          delete draft.tagIds;
        }
        for (const field of ['sourceUrl', 'linkUrl'])
          if (
            draft[field] &&
            !/^https?:\/\//i.test(draft[field]) &&
            !(field === 'linkUrl' && /^\/(?!\/)/.test(draft[field]))
          )
            throw new Error('Проверьте ссылку: используйте http:// или https://.');
        if (
          ['kinds', 'authors', 'tags'].includes(section) &&
          next[section].some(
            (row) => row.id !== recordId && label(row).trim().toLowerCase() === label(draft).toLowerCase(),
          )
        )
          throw new Error('Такое значение уже есть в справочнике.');
        const row = { ...draft, id: recordId };
        const index = next[section].findIndex((item) => item.id === recordId);
        if (index < 0) next[section].push(row);
        else next[section][index] = row;
      }
      const saved = await persist(next);
      const fresh = copy(saved[section].find((row) => row.id === recordId));
      if (section === 'figures')
        fresh.tagIds = saved.figureTags.filter((link) => link.figureId === recordId).map((link) => link.tagId);
      setEdit({ id: recordId, draft: fresh, original: JSON.stringify(fresh) });
    } catch (e) {
      setError(e.message);
    }
  }
  function askDelete() {
    if (!edit?.id || section === 'users') return;
    setConfirmation({
      title: section === 'figures' ? 'Удалить статуэтку?' : 'Удалить запись?',
      text: `«${label(edit.draft)}» будет удалена. Если запись нужна для истории, отключите показ на сайте.`,
      button: 'Удалить',
      action: async () => {
        try {
          const next = copy(db),
            recordId = edit.id;
          if (section === 'figures') {
            if (next.userNotes.some((note) => note.figureId === recordId))
              throw new Error('У статуэтки есть заметки пользователей. Сохраните запись и отключите показ на сайте.');
            next.photos = next.photos.filter((photo) => photo.figureId !== recordId);
            next.figureTags = next.figureTags.filter((link) => link.figureId !== recordId);
            next.figures.forEach((figure) => {
              if (figure.originalId === recordId) figure.originalId = null;
            });
          }
          if (section === 'kinds' && next.figures.some((figure) => figure.kindId === recordId))
            throw new Error('Этот тип используется. Сначала назначьте другой тип связанным статуэткам.');
          if (section === 'authors')
            next.figures.forEach((figure) => {
              if (figure.authorId === recordId) figure.authorId = null;
            });
          if (section === 'tags') next.figureTags = next.figureTags.filter((link) => link.tagId !== recordId);
          next[section] = next[section].filter((row) => row.id !== recordId);
          await persist(next, 'Запись удалена');
          clearEditUrl();
          setEdit(null);
          requestAnimationFrame(() => {
            if (document.activeElement === document.body)
              document.getElementById('workspace-main')?.focus();
          });
        } catch (e) {
          setError(e.message);
        }
      },
    });
  }
  async function addPhotos(files, replaceId = null) {
    if (!edit.id || busy) return;
    let current = db;
    try {
      for (const file of Array.from(files || [])) {
        setBusy(true);
        const image = await picture(file),
          next = copy(current),
          photoId = replaceId || nextId(next.photos);
        const existing = next.photos.find((photo) => photo.id === photoId);
        if (existing) {
          existing.picture = image;
          existing.pictureCompressed = image;
        } else
          next.photos.push({
            id: photoId,
            figureId: edit.id,
            isMain: !next.photos.some((photo) => photo.figureId === edit.id),
            picture: image,
            pictureCompressed: image,
            sort: photoId,
          });
        current = await persist(next, 'Фото сохранено');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function mainPhoto(photo) {
    const next = copy(db);
    next.photos.forEach((row) => {
      if (row.figureId === edit.id) row.isMain = row.id === photo.id;
    });
    try {
      await persist(next, 'Главное фото назначено');
    } catch {}
  }
  function deletePhoto(photo) {
    setConfirmation({
      title: 'Удалить фотографию?',
      text: 'Остальные фотографии статуэтки сохранятся.',
      button: 'Удалить',
      action: async () => {
        const next = copy(db);
        next.photos = next.photos.filter((row) => row.id !== photo.id);
        const remaining = next.photos.filter((row) => row.figureId === edit.id);
        if (photo.isMain && remaining[0]) remaining[0].isMain = true;
        try {
          await persist(next, 'Фотография удалена');
        } catch {}
      },
    });
  }
  async function attachFiles(files) {
    if (!edit.id || busy || db.migrationRequired) return;
    setBusy(true);
    writing.current = true;
    setError('');
    try {
      for (const file of Array.from(files || [])) {
        if (file.size > 1024 ** 3) throw new Error('Файл больше 1 ГиБ.');
        const request = new XMLHttpRequest();
        uploadRequest.current = request;
        setProgress({ name: file.name, percent: 0 });
        await uploadMaterialFile(request, edit.id, file, (percent) => setProgress({ name: file.name, percent }));
        setDb(await loadServerDb(true));
      }
      setMessage('Файлы загружены');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      writing.current = false;
      uploadRequest.current = null;
      setProgress(null);
    }
  }
  function deleteFile(file) {
    setConfirmation({
      title: 'Удалить файл материала?',
      text: file.fileName,
      button: 'Удалить',
      action: async () => {
        setBusy(true);
        try {
          await deleteMaterialFile(file.id);
          setDb(await loadServerDb(true));
          setMessage('Файл удалён');
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      },
    });
  }
  const chooseSort = (key) => {
    setSort((current) => ({ key, direction: current.key === key ? -current.direction : 1 }));
    setPage(1);
  };
  return {
    db,
    me,
    error,
    setError,
    edit,
    tab,
    setTab,
    q,
    setQ,
    page,
    setPage,
    sort,
    columns,
    setColumns,
    kindFilter,
    setKindFilter,
    visibility,
    setVisibility,
    busy,
    setBusy,
    message,
    confirmation,
    setConfirmation,
    viewer,
    setViewer,
    progress,
    navOpen,
    setNavOpen,
    uploadRequest,
    dirty,
    guarded,
    navigate,
    followSectionLink,
    open,
    changeCatalogTypesVisibility,
    save,
    askDelete,
    addPhotos,
    mainPhoto,
    deletePhoto,
    attachFiles,
    deleteFile,
    patch,
    chooseSort,
  };
}

export function getWorkspaceRecords({ db, section, edit, q, kindFilter, visibility, sort, page }) {
  const draft = edit?.draft,
    record = edit?.id ? db[section].find((row) => row.id === edit.id) : null;
  const photos =
    edit && section === 'figures'
      ? db.photos
          .filter((photo) => photo.figureId === edit.id)
          .sort((a, b) => Number(b.isMain) - Number(a.isMain) || a.id - b.id)
      : [];
  const attached = edit && section === 'infos' ? db.materialFiles.filter((file) => file.infoId === edit.id) : [];
  let rows = (section === 'overview' ? [] : db[section]).filter((row) =>
    [row.name, row.tagText, row.email, row.id, ...(section === 'infos' ? [row.text, row.sourceText, row.infoDate] : [])]
      .join(' ')
      .toLocaleLowerCase('ru')
      .replace(/ё/g, 'е')
      .includes(q.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е')),
  );
  if (section === 'figures')
    rows = rows.filter(
      (row) =>
        (!kindFilter || row.kindId === Number(kindFilter)) && (!visibility || row.visible === (visibility === 'yes')),
    );
  const sortValue = (row) => (sort.key === 'name' ? label(row).toLocaleLowerCase('ru') : row[sort.key]);
  rows.sort((a, b) => {
    const left = sortValue(a),
      right = sortValue(b);
    return (
      (typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left ?? '').localeCompare(String(right ?? ''), 'ru')) * sort.direction
    );
  });
  const rowsPerPage = 25;
  const pageCount = Math.max(1, Math.ceil(rows.length / rowsPerPage)),
    currentPage = Math.min(page, pageCount),
    shown = rows.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const references = section === 'kinds' || section === 'authors' || section === 'tags';
  const usage = (row) =>
    section === 'tags'
      ? db.figureTags.filter((link) => link.tagId === row.id).length
      : db.figures.filter((figure) => figure[section === 'kinds' ? 'kindId' : 'authorId'] === row.id).length;
  return { draft, record, photos, attached, rows, pageCount, currentPage, shown, references, usage };
}
