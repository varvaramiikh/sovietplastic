// @ts-nocheck
import { readCatalogLocation, writeCatalogLocation } from '@/features/catalog/model/catalog-location';
import { paginationItems } from '@/features/catalog/model/pagination';
import { WishlistLogic } from '@/features/wishlist/model/wishlist-logic';
import { readFiguresFromDb } from '@/entities/figurine/model/figures-from-db';
import { demoCatalogFigures } from '@/data/demo/demoCatalogFigures';
import { loadServerDb, readServerDb } from '@/data/serverDb';
import { isStaticDemo } from '@/shared/lib/urls';
import { showPublicCategories } from '@/shared/lib/features';

export default class CatalogLogic extends WishlistLogic {
  constructor(props) {
    super(props);
    this.state = readCatalogLocation();
  }
  componentDidMount() {
    this._catalogMounted = true;
    this.spInit();
    if (!isStaticDemo) {
      this._refreshCatalog = async (event) => {
        if (event?.type === 'storage' && event.key !== 'sp-catalog-updated') return;
        if (this._catalogRefreshing) return;
        this._catalogRefreshing = true;
        try {
          await loadServerDb();
          if (this._catalogMounted) this.forceUpdate();
        } catch {
        } finally {
          this._catalogRefreshing = false;
        }
      };
      window.addEventListener('focus', this._refreshCatalog);
      window.addEventListener('storage', this._refreshCatalog);
      window.addEventListener('sp-catalog-updated', this._refreshCatalog);
    }
    try {
      var v = window.localStorage.getItem('sp-tag');
      if (v) {
        var t = {};
        t[v] = true;
        this.setState({ sel: { kind: {}, tag: t }, page: 1 });
        window.localStorage.removeItem('sp-tag');
      }
    } catch (e) {}
  }
  componentDidUpdate(_props, previous) {
    if (
      this.state.q !== previous.q ||
      this.state.sort !== previous.sort ||
      this.state.page !== previous.page ||
      this.state.sel !== previous.sel
    )
      writeCatalogLocation(this.state);
  }
  componentWillUnmount() {
    super.componentWillUnmount();
    this._catalogMounted = false;
    window.removeEventListener('focus', this._refreshCatalog);
    window.removeEventListener('storage', this._refreshCatalog);
    window.removeEventListener('sp-catalog-updated', this._refreshCatalog);
    window.removeEventListener('focus', this._spSync);
    window.removeEventListener('storage', this._spSync);
  }
  spFromDb() {
    return readFiguresFromDb();
  }
  spItems() {
    var fromDb = this.spFromDb();
    if (fromDb) return fromDb;
    return demoCatalogFigures();
  }
  plural(n, forms) {
    var a = n % 100,
      b = n % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b === 1) return forms[0];
    if (b >= 2 && b <= 4) return forms[1];
    return forms[2];
  }
  renderVals() {
    var self = this,
      st = this.state;
    var all = this.spItems();
    var valuesOf = function (it, key) {
      return key === 'tag'
        ? it.tags.map(function (t) {
            return t.label;
          })
        : [it.kind];
    };
    var q = st.q.trim().toLocaleLowerCase('ru').normalize('NFC').replace(/ё/g, 'е');
    var filtered = all.filter(function (it) {
      var keysF = showPublicCategories ? ['kind', 'tag'] : ['tag'];
      for (var f = 0; f < keysF.length; f++) {
        var s = st.sel[keysF[f]];
        var keys = Object.keys(s).filter(function (x) {
          return s[x];
        });
        if (keys.length) {
          var vals = valuesOf(it, keysF[f]);
          if (
            !vals.some(function (x) {
              return keys.indexOf(x) >= 0;
            })
          )
            return false;
        }
      }
      if (q) {
        var hay = (
          it.title +
          ' ' +
          (showPublicCategories ? it.kind : '') +
          ' ' +
          it.tags
            .map(function (t) {
              return t.label;
            })
            .join(' ')
        )
          .toLocaleLowerCase('ru')
          .normalize('NFC')
          .replace(/ё/g, 'е');
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if (st.sort === 'title')
      filtered.sort(function (a, b) {
        return a.title < b.title ? -1 : a.title > b.title ? 1 : a.id - b.id;
      });
    if (st.sort === 'added')
      filtered.sort(function (a, b) {
        return a.added < b.added ? 1 : a.added > b.added ? -1 : a.id - b.id;
      });
    var size = 12;
    var pageCount = Math.max(1, Math.ceil(filtered.length / size));
    var page = Math.min(st.page, pageCount);
    var setSel = function (field, value, on) {
      var next = { kind: Object.assign({}, st.sel.kind), tag: Object.assign({}, st.sel.tag) };
      next[field][value] = on;
      self.setState({ sel: next, page: 1 });
    };
    var optsFor = function (key, order, limit, open) {
      var counts = Object.create(null);
      if (!isStaticDemo) {
        const db = readServerDb();
        const dictionary = key === 'tag' ? db?.tags : db?.kinds;
        (dictionary || []).forEach(function (entry) {
          const label = key === 'tag' ? entry.tagText : entry.name;
          if (label) counts[label] = 0;
        });
      }
      all.forEach(function (it) {
        valuesOf(it, key).forEach(function (v) {
          counts[v] = (counts[v] || 0) + 1;
        });
      });
      var list = Object.keys(counts);
      list.sort(function (a, b) {
        return a.localeCompare(b, 'ru');
      });
      var total = list.length;
      var res = list.map(function (v) {
        var on = !!st.sel[key][v];
        return {
          label: v,
          count: counts[v],
          cls: on ? 'isActiveFilter' : '',
          pressed: on ? 'true' : 'false',
          toggle: function () {
            setSel(key, v, !on);
          },
        };
      });
      res.total = total;
      return res;
    };
    var kinds = optsFor(
      'kind',
      ['Статуэтка', 'Шкатулка', 'Животные', 'Бюст', 'Пепельница', 'Чернильный прибор'],
      4,
      !!st.kindsOpen,
    );
    var tagOpts = optsFor(
      'tag',
      [
        'Фигурное катание',
        'Балет',
        'Спорт',
        'Танец',
        'Цирк',
        'Музыка',
        'Детство',
        'Пионеры',
        'Женский образ',
        'Животные',
      ],
      6,
      !!st.tagsOpen,
    );
    var anySel = (showPublicCategories ? ['kind', 'tag'] : ['tag']).some(function (k) {
      return Object.keys(st.sel[k]).some(function (v) {
        return st.sel[k][v];
      });
    });
    var pageItems = filtered.slice((page - 1) * size, page * size).map(function (it) {
      return Object.assign(
        {},
        it,
        {
          go: function () {
            self.spStore('sp-item', it.id);
          },
          mainTag: it.tags[0] ? it.tags[0].label : '',
        },
        self.spMark(it),
      );
    });
    var pages = paginationItems(page, pageCount).map(function (n) {
      return typeof n === 'string'
        ? {
            key: n,
            gap: true,
            label:
              'Перейти на страницу ' + (n === 'before' ? Math.max(2, page - 5) : Math.min(pageCount - 1, page + 5)),
            pick: () =>
              self.setState({ page: n === 'before' ? Math.max(2, page - 5) : Math.min(pageCount - 1, page + 5) }),
          }
        : {
            key: n,
            n,
            cls: n === page ? 'isCurrentPage' : '',
            current: n === page ? 'page' : undefined,
            pick: function () {
              self.setState({ page: n });
            },
          };
    });
    var SORTS = [
      ['default', 'По порядку'],
      ['added', 'По дате добавления'],
      ['title', 'По названию'],
    ];
    return {
      q: st.q,
      setQ: function (e) {
        self.setState({ q: e.target.value, page: 1 });
      },
      sortOpen: !!st.sortOpen,
      sortExpanded: st.sortOpen ? 'true' : 'false',
      toggleSort: function () {
        self.setState({ sortOpen: !st.sortOpen });
      },
      closeSort: function () {
        self.setState({ sortOpen: false });
      },
      sortLabel: SORTS.filter(function (o) {
        return o[0] === st.sort;
      })[0][1],
      sortOptions: SORTS.map(function (o) {
        var on = st.sort === o[0];
        return {
          label: o[1],
          on: on,
          selected: on ? 'true' : 'false',
          cls: on ? 'isSelectedOption' : '',
          pick: function () {
            self.setState({ sort: o[0], page: 1, sortOpen: false }, () =>
              document.querySelector('[data-sort-control] [aria-haspopup="listbox"]')?.focus(),
            );
          },
        };
      }),
      kinds: kinds,
      tagOpts: tagOpts,
      hasFilters: anySel || !!q,
      reset: function () {
        self.setState({ q: '', sel: { kind: {}, tag: {} }, page: 1 });
      },
      foundText: filtered.length + ' ' + this.plural(filtered.length, ['предмет', 'предмета', 'предметов']),
      isEmpty: filtered.length === 0,
      plan: this.spPlan(),
      gate: this.spGate(),
      pageItems: pageItems,
      pages: pages,
      hasPages: pageCount > 1,
      pageSummary: 'Страница ' + page + ' из ' + pageCount,
      noPrev: page <= 1,
      noNext: page >= pageCount,
      prev: function () {
        self.setState({ page: Math.max(1, page - 1) });
      },
      next: function () {
        self.setState({ page: Math.min(pageCount, page + 1) });
      },
    };
  }
}
