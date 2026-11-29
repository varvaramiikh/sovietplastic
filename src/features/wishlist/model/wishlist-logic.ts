// @ts-nocheck
import { isStaticDemo } from '@/shared/lib/urls';
import {
  collectionState,
  collectionEntry,
  setCollectionFlags,
  editCollectionNote,
  saveCollectionNote,
} from '../../collection/model/collection';
import { DCLogic } from '@/shared/lib/DCLogic';

export class WishlistLogic extends DCLogic {
  spInit() {
    var self = this;
    this.spLoad();
    this._spSync = function () {
      self.spLoad();
    };
    try {
      window.addEventListener('storage', this._spSync);
      window.addEventListener('focus', this._spSync);
      window.addEventListener('sp-collection', this._spSync);
    } catch (e) {}
  }
  componentWillUnmount() {
    window.removeEventListener('storage', this._spSync);
    window.removeEventListener('focus', this._spSync);
    window.removeEventListener('sp-collection', this._spSync);
  }
  spLoad() {
    var g = function (k) {
      try {
        return JSON.parse(window.localStorage.getItem(k) || '{}') || {};
      } catch (e) {
        return {};
      }
    };
    var pr = g('sp-profile');
    var auth = false;
    try {
      auth = window.localStorage.getItem('sp-auth') === '1';
    } catch (e) {}
    const nextOwner = auth ? pr.id : null;
    const switched = !isStaticDemo && this._spOwner !== nextOwner;
    this._spOwner = nextOwner;
    if (switched) {
      this._planSaving = false;
      this.setState({ plan: null, gate: null, planError: '', planSaving: false });
    }
    const collection = isStaticDemo ? { want: g('sp-want'), have: g('sp-have') } : collectionState();
    this.setState({ want: collection.want, have: collection.have, spAuth: auth });
  }
  async spToggle(kind, id, title) {
    if (!this.state.spAuth) {
      this.setState({ gate: kind, plan: null });
      return;
    }
    if (!isStaticDemo) {
      const toggleOwner = this._spOwner;
      const key = toggleOwner + ':' + kind + ':' + id;
      this._spToggling ||= new Set();
      if (this._spToggling.has(key)) return;
      this._spToggling.add(key);
      const on = !Object.prototype.hasOwnProperty.call(this.state[kind] || {}, id);
      try {
        await setCollectionFlags(id, { [kind]: on });
        if (this._spOwner === toggleOwner && kind === 'want' && on) {
          const entry = collectionEntry(id);
          this.setState({ plan: { id, title: title || '', note: entry.note, price: entry.price }, planError: '' });
        }
      } catch {
      } finally {
        this._spToggling.delete(key);
      }
      return;
    }
    var cur = Object.assign({}, this.state[kind] || {});
    var had = Object.prototype.hasOwnProperty.call(cur, id);
    if (had) delete cur[id];
    else cur[id] = kind === 'want' ? { note: '', price: '' } : true;
    try {
      window.localStorage.setItem(kind === 'want' ? 'sp-want' : 'sp-have', JSON.stringify(cur));
    } catch (e) {}
    var s = {};
    s[kind] = cur;
    if (kind === 'want' && !had) s.plan = { id: id, title: title || '', note: '', price: '' };
    this.setState(s);
  }
  spEntry(v) {
    return v && typeof v === 'object'
      ? { note: v.note || '', price: v.price || '' }
      : { note: typeof v === 'string' ? v : '', price: '' };
  }
  spEditPlan(id, title) {
    var e = this.spEntry((this.state.want || {})[id]);
    this.setState({ plan: { id: id, title: title || '', note: e.note, price: e.price }, planError: '' });
  }
  spSetWant(id, patch) {
    if (!isStaticDemo) {
      editCollectionNote(id, patch);
      return;
    }
    var w = Object.assign({}, this.state.want || {});
    w[id] = Object.assign(this.spEntry(w[id]), patch);
    try {
      window.localStorage.setItem('sp-want', JSON.stringify(w));
    } catch (e) {}
    this.setState({ want: w });
  }
  spGate() {
    var self = this,
      g = this.state.gate;
    return {
      open: !!g,
      text:
        g === 'have'
          ? 'Чтобы отмечать статуэтки в «Есть в каталоге», войдите в аккаунт или зарегистрируйтесь.'
          : 'Чтобы добавлять статуэтки в «Хочу купить», войдите в аккаунт или зарегистрируйтесь.',
      close: function () {
        self.setState({ gate: null });
      },
    };
  }
  spPlan() {
    var self = this,
      p = this.state.plan;
    var upd = function (k, v) {
      var q = Object.assign({}, self.state.plan);
      q[k] = v;
      self.setState({ plan: q, planError: '' });
    };
    return {
      open: !!p,
      title: p ? p.title : '',
      note: p ? p.note : '',
      price: p ? p.price : '',
      saving: !!this.state.planSaving,
      error: this.state.planError || '',
      setNote: function (e) {
        upd('note', e.target.value);
      },
      setPrice: function (e) {
        upd(
          'price',
          String(e.target.value || '')
            .replace(/[^0-9]/g, '')
            .slice(0, 9),
        );
      },
      save: async function () {
        var q = self.state.plan;
        if (!q || self._planSaving) return;
        if (!isStaticDemo) {
          const savingOwner = self._spOwner;
          self._planSaving = true;
          self.setState({ planSaving: true, planError: '' });
          try {
            await saveCollectionNote(q.id, { note: q.note, price: q.price });
            if (self._spOwner === savingOwner) self.setState({ plan: null });
          } catch (e) {
            if (self._spOwner === savingOwner) self.setState({ planError: e.message });
          } finally {
            if (self._spOwner === savingOwner) {
              self._planSaving = false;
              self.setState({ planSaving: false });
            }
          }
          return;
        }
        var w = Object.assign({}, self.state.want || {});
        w[q.id] = { note: q.note, price: q.price };
        try {
          window.localStorage.setItem('sp-want', JSON.stringify(w));
        } catch (e) {}
        self.setState({ want: w, plan: null });
      },
      skip: function () {
        if (self._planSaving) return;
        self.setState({ plan: null });
      },
    };
  }
  spMark(it) {
    var self = this,
      au = !!this.state.spAuth,
      w = au ? this.state.want || {} : {},
      h = au ? this.state.have || {} : {};
    var wo = Object.prototype.hasOwnProperty.call(w, it.id),
      ho = !!h[it.id];
    return {
      wantCls: wo ? 'isSelected' : '',
      wantPressed: wo ? 'true' : 'false',
      haveCls: ho ? 'isSelected' : '',
      havePressed: ho ? 'true' : 'false',
      toggleWant: function () {
        self.spToggle('want', it.id, it.title);
      },
      toggleHave: function () {
        self.spToggle('have', it.id);
      },
      planOn: wo,
      note: self.spEntry(w[it.id]).note,
      price: self.spEntry(w[it.id]).price,
      setNote: function (e) {
        self.spSetWant(it.id, { note: e.target.value });
      },
      setPrice: function (e) {
        self.spSetWant(it.id, {
          price: String(e.target.value || '')
            .replace(/[^0-9]/g, '')
            .slice(0, 9),
        });
      },
    };
  }
  spStore(key, val) {
    try {
      window.localStorage.setItem(key, String(val));
    } catch (e) {}
  }
}
