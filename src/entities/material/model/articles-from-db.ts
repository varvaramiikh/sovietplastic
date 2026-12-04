// @ts-nocheck
import { formatArticleDate } from '../../../../shared/calendar-date.mjs';
import { isStaticDemo } from '@/shared/lib/urls';
import { readServerDb } from '@/data/serverDb';
export function readArticlesFromDb() {
  var db = null;
  try {
    db = isStaticDemo ? JSON.parse(window.localStorage.getItem('sp-db') || 'null') : readServerDb();
  } catch (e) {
    db = null;
  }
  var fd = formatArticleDate;
  if (db && db.v === 2 && db.infos) {
    var first = function (t) {
      var ps = String(t || '')
        .split(/\n\s*\n/)
        .map(function (x) {
          return x.trim();
        })
        .filter(function (x) {
          return x && !/^(#|-|>)/.test(x);
        });
      return (ps[0] || '')
        .replace(/\*\*|__|\*|_/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .slice(0, 220);
    };
    return db.infos
      .filter(function (info) { return info.visible !== false; })
      .slice()
      .sort(function (a, b) {
        return (a.infoDate || '') < (b.infoDate || '') ? 1 : -1;
      })
      .map(function (a, n) {
        return {
          id: a.id,
          href: '/article?id=' + a.id,
          type: '',
          title: a.name,
          text: first(a.text),
          searchText: [a.name, a.text, a.sourceText].join(' '),
          date: fd(a.infoDate),
          cover: (db.materialFiles || []).find(function (file) {
            return file.infoId === a.id && file.mime?.startsWith('image/');
          })?.url || '',
          bg: n % 2 ? '#C9D5E5' : '#DBE2EA',
          h: '82%',
          mb: '-6px',
        };
      });
  }
  if (!db || !db.articles) return null;
  return db.articles
    .filter(function (a) {
      return a.status === 'published';
    })
    .sort(function (a, b) {
      return (a.date || '') < (b.date || '') ? 1 : -1;
    })
    .map(function (a, n) {
      return {
        type: '',
        title: a.title,
        text: a.summary || '',
        date: fd(a.date),
        cover: a.images && a.images[0] ? a.images[0].src : '',
        bg: n % 2 ? '#C9D5E5' : '#DBE2EA',
        h: '82%',
        mb: '-6px',
      };
    });
}
