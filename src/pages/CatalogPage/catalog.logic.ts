// @ts-nocheck
import { readCatalogLocation, writeCatalogLocation } from '@/features/catalog/model/catalog-location';
import { WishlistLogic } from '@/features/wishlist/model/wishlist-logic';
import { readFiguresFromDb } from '@/entities/figurine/model/figures-from-db';
import { demoCatalogFigures } from '@/data/demo/demoCatalogFigures';
import { loadServerDb, readServerDb } from '@/data/serverDb';
import { isStaticDemo } from '@/shared/lib/urls';
import { formatRussianCount } from '@/shared/lib/russian-count';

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
      if (v && !Object.keys(this.state.sel.tag).length) {
        var t = {};
        t[v] = true;
        this.setState({ sel: { kind: {}, tag: t }, page: 1 });
      }
      if (v) window.localStorage.removeItem('sp-tag');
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
  renderVals() {
    var self = this,
      st = this.state;
    const showCatalogTypes = readServerDb()?.showCatalogTypes !== false;
    const filterFields = showCatalogTypes ? ['kind', 'tag'] : ['tag'];
    var all = this.spItems();
    var valuesOf = function (it, key) {
      return key === 'tag'
        ? it.tags.map(function (t) {
            return t.label;
          })
        : it.kind ? [it.kind] : [];
    };
    var q = st.q.trim().toLocaleLowerCase('ru').normalize('NFC').replace(/ё/g, 'е');
    var filtered = all.filter(function (it) {
      for (var field of filterFields) {
        var s = st.sel[field];
        var keys = Object.keys(s).filter(function (x) {
          return s[x];
        });
        if (keys.length) {
          var vals = valuesOf(it, field);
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
          it.kind +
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
    var optsFor = function (key) {
      var counts = Object.create(null);
      if (!isStaticDemo) {
        const db = readServerDb();
        const dictionary = key === 'tag' ? db?.tags : db?.kinds;
        (dictionary || []).forEach(function (entry) {
          if (key === 'kind' && entry.visible === false) return;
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
    var kinds = showCatalogTypes ? optsFor('kind') : [];
    var tagOpts = optsFor('tag');
    var anySel = filterFields.some(function (k) {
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
      foundText: `Найдено ${formatRussianCount(filtered.length, ['статуэтка', 'статуэтки', 'статуэток'])}`,
      isEmpty: filtered.length === 0,
      plan: this.spPlan(),
      gate: this.spGate(),
      pageItems: pageItems,
      page,
      pageCount,
      setPage: function (target) {
        self.setState({ page: target });
      },
    };
  }
}
