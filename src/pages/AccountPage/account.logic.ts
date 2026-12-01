// @ts-nocheck
import { authRequest } from '@/api/auth';
import { cacheUser, signOut as serverSignOut } from '@/features/auth/model/auth';
import { isStaticDemo } from '@/shared/lib/urls';
import { collectionState, setCollectionFlags, editCollectionNote } from '@/features/collection/model/collection';
import { DCLogic } from '@/shared/lib/DCLogic';
import { readFiguresFromDb } from '@/entities/figurine/model/figures-from-db';
import { demoAccountFigures } from '@/data/demo/demoAccountFigures';

export default class AccountLogic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      auth: null,
      prof: {},
      want: {},
      have: {},
      tab: 'want',
      edit: null,
      draft: {},
      currentPassword: '',
      pass: '',
      pass2: '',
      error: '',
      toast: '',
      saving: false,
      avatarLoading: false,
    };
  }
  componentDidMount() {
    var self = this;
    this.spLoad();
    this._sync = function () {
      self.spLoad();
    };
    try {
      window.addEventListener('storage', this._sync);
      window.addEventListener('sp-collection', this._sync);
    } catch (e) {}
  }
  componentWillUnmount() {
    this._avatarReadToken = (this._avatarReadToken || 0) + 1;
    try {
      window.removeEventListener('storage', this._sync);
      window.removeEventListener('sp-collection', this._sync);
    } catch (e) {}
    if (this._t) clearTimeout(this._t);
  }
  spGet(k) {
    try {
      return JSON.parse(window.localStorage.getItem(k) || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  spLoad() {
    var auth = isStaticDemo ? null : false;
    try {
      auth = window.localStorage.getItem('sp-auth') === '1' ? true : isStaticDemo ? null : false;
    } catch (e) {}
    const collection = isStaticDemo ? { want: this.spGet('sp-want'), have: this.spGet('sp-have') } : collectionState();
    var want = collection.want,
      have = collection.have;
    var demo = true;
    try {
      demo = window.localStorage.getItem('sp-want') === null && window.localStorage.getItem('sp-have') === null;
    } catch (e) {}
    if (demo && isStaticDemo) {
      want = {
        3: { note: 'Барахолка на Удельной', price: '3500' },
        8: { note: '', price: '' },
        14: { note: 'Авито, продавец из Твери', price: '5200' },
      };
      have = { 1: true, 5: true, 11: true, 20: true };
    }
    var prof = this.spGet('sp-profile'),
      adminId = '';
    if (!isStaticDemo) {
      if (auth && prof.isAdmin === true) adminId = prof.id;
    } else
      try {
        var sdb = JSON.parse(window.localStorage.getItem('sp-db') || 'null');
        var em = String(prof.email || '').toLowerCase();
        var au =
          sdb && sdb.users
            ? sdb.users.filter(function (u) {
                return em && String(u.email).toLowerCase() === em && u.isAdmin && u.status !== 'blocked';
              })[0]
            : null;
        if (au && auth) adminId = au.id;
      } catch (e) {}
    const nextOwner = auth ? prof.id : null;
    if (!isStaticDemo && this._spOwner !== nextOwner) {
      this._avatarReadToken = (this._avatarReadToken || 0) + 1;
      this._profileSaving = false;
      this._profileSaveToken = null;
      this.setState({
        edit: false,
        draft: {},
        currentPassword: '',
        pass: '',
        pass2: '',
        error: '',
        toast: '',
        saving: false,
        avatarLoading: false,
      });
    }
    this._spOwner = nextOwner;
    this.setState({ auth: auth, prof: prof, want: want, have: have, adminId: adminId });
  }
  spSave(k, v) {
    try {
      window.localStorage.setItem(k, JSON.stringify(v));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {}
  }
  spFromDb() {
    return readFiguresFromDb();
  }
  spItems() {
    var fromDb = this.spFromDb();
    if (fromDb) return fromDb;
    return demoAccountFigures();
  }
  wantEntry(v) {
    return v && typeof v === 'object'
      ? { note: v.note || '', price: v.price || '' }
      : { note: typeof v === 'string' ? v : '', price: '' };
  }
  setWant(id, patch) {
    if (!isStaticDemo) {
      editCollectionNote(id, patch);
      return;
    }
    var w = Object.assign({}, this.state.want);
    w[id] = Object.assign(this.wantEntry(w[id]), patch);
    this.spSave('sp-want', w);
    this.setState({ want: w });
  }
  async spToggle(kind, id) {
    if (!isStaticDemo) {
      this._collectionToggling ||= new Set();
      const key = this._spOwner + ':' + kind + ':' + id;
      if (this._collectionToggling.has(key)) return;
      this._collectionToggling.add(key);
      try {
        await setCollectionFlags(id, { [kind]: !Object.prototype.hasOwnProperty.call(this.state[kind] || {}, id) });
      } catch {
      } finally {
        this._collectionToggling.delete(key);
      }
      return;
    }
    var cur = Object.assign({}, this.state[kind]);
    if (Object.prototype.hasOwnProperty.call(cur, id)) delete cur[id];
    else cur[id] = kind === 'want' ? { note: '', price: '' } : true;
    var s = {};
    s[kind] = cur;
    this.spSave('sp-want', kind === 'want' ? cur : this.state.want);
    this.spSave('sp-have', kind === 'have' ? cur : this.state.have);
    this.setState(s);
  }
  flash(text) {
    var self = this;
    if (this._t) clearTimeout(this._t);
    this.setState({ toast: text });
    this._t = setTimeout(function () {
      self.setState({ toast: '' });
    }, 2600);
  }
  pickAvatar(e) {
    if (this._profileSaving) return;
    const file = e?.target?.files?.[0];
    if (!file) return;
    const token = (this._avatarReadToken = (this._avatarReadToken || 0) + 1);
    const error = (message) => {
      if (token === this._avatarReadToken) this.setState({ avatarLoading: false, error: message });
    };
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      error('Выберите фотографию JPEG, PNG, WebP или GIF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      error('Фотография больше 10 МБ.');
      return;
    }
    this.setState({ avatarLoading: true, error: '' });
    const reader = new FileReader();
    reader.onerror = () => error('Не удалось прочитать фотографию.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => error('Не удалось открыть фотографию. Выберите другой файл.');
      image.onload = () => {
        if (token !== this._avatarReadToken) return;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 240;
          const side = Math.min(image.width, image.height);
          canvas
            .getContext('2d')
            .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 240, 240);
          this.setState({
            avatarLoading: false,
            draft: { ...this.state.draft, avatar: canvas.toDataURL('image/jpeg', 0.85) },
          });
        } catch {
          error('Не удалось подготовить фотографию.');
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  renderVals() {
    var self = this,
      st = this.state;
    var signed = st.auth === null ? !!this.props.signedIn : st.auth;
    var p = st.prof || {};
    var name = p.name || p.firstName || '';
    var editOpen = st.edit === null ? !!this.props.editOpen : st.edit;
    var d = Object.assign({ name: name, avatar: p.avatar || '' }, st.draft);
    var setD = function (k) {
      return function (e) {
        var x = Object.assign({}, self.state.draft);
        x[k] = e.target.value;
        self.setState({ draft: x, error: '' });
      };
    };
    var all = this.spItems();
    var has = function (o, id) {
      return Object.prototype.hasOwnProperty.call(o, id);
    };
    var wantList = all.filter(function (it) {
      return has(st.want, it.id);
    });
    var haveList = all.filter(function (it) {
      return !!st.have[it.id];
    });
    var budget = wantList.reduce(function (s, it) {
      var v = parseFloat(self.wantEntry(st.want[it.id]).price);
      return s + (isFinite(v) ? v : 0);
    }, 0);
    var isWant = st.tab === 'want';
    var shown = (isWant ? wantList : haveList).map(function (it) {
      var w = has(st.want, it.id),
        h = !!st.have[it.id],
        we = self.wantEntry(st.want[it.id]);
      return Object.assign({}, it, {
        wantCls: w ? 'isSelected' : '',
        wantPressed: w ? 'true' : 'false',
        haveCls: h ? 'isSelected' : '',
        havePressed: h ? 'true' : 'false',
        toggleWant: function () {
          self.spToggle('want', it.id);
        },
        toggleHave: function () {
          self.spToggle('have', it.id);
        },
        go: function () {
          try {
            window.localStorage.setItem('sp-item', String(it.id));
          } catch (e) {}
        },
        showNote: isWant,
        note: we.note,
        price: we.price,
        setNote: function (e) {
          self.setWant(it.id, { note: e.target.value });
        },
        setPrice: function (e) {
          self.setWant(it.id, {
            price: String(e.target.value || '')
              .replace(/[^0-9]/g, '')
              .slice(0, 9),
          });
        },
      });
    });
    var plural = function (n, f) {
      var a = n % 100,
        b = n % 10;
      if (a > 10 && a < 20) return f[2];
      if (b === 1) return f[0];
      if (b >= 2 && b <= 4) return f[1];
      return f[2];
    };
    return {
      signed: signed,
      guest: !signed,
      isAdmin: !!st.adminId,
      goAdmin: function () {
        try {
          window.localStorage.setItem('sp-admin', st.adminId);
        } catch (e) {}
      },
      greeting: name ? 'Здравствуйте, ' + name : 'Личный кабинет',
      displayName: name || 'Без имени',
      displayEmail: p.email || '',
      avatar: p.avatar || '',
      hasAvatar: !!p.avatar,
      noAvatar: !p.avatar,
      openEdit: function () {
        if (self._profileSaving) return;
        self._avatarReadToken = (self._avatarReadToken || 0) + 1;
        self.setState({ edit: true, draft: {}, currentPassword: '', pass: '', pass2: '', error: '', avatarLoading: false, toast: '' });
      },
      closeEdit: function () {
        if (self._profileSaving) return;
        self._avatarReadToken = (self._avatarReadToken || 0) + 1;
        self.setState({ edit: false, draft: {}, currentPassword: '', pass: '', pass2: '', error: '', avatarLoading: false });
      },
      editOpen: editOpen,
      saving: st.saving,
      saveDisabled: st.saving || st.avatarLoading,
      saveLabel: st.saving ? 'Сохранение…' : st.avatarLoading ? 'Подготовка фото…' : 'Сохранить',
      draft: d,

      setName: setD('name'),

      dAvatar: d.avatar,
      dHasAvatar: !!d.avatar,
      dNoAvatar: !d.avatar,
      avatarLabel: d.avatar ? 'Заменить фото' : 'Загрузить фото',
      pickAvatar: function (e) {
        self.pickAvatar(e);
      },
      dropAvatar: function () {
        if (self._profileSaving) return;
        self._avatarReadToken = (self._avatarReadToken || 0) + 1;
        self.setState({ avatarLoading: false, draft: Object.assign({}, self.state.draft, { avatar: '' }) });
      },
      currentPassword: st.currentPassword,
      setCurrentPassword: function (e) {
        self.setState({ currentPassword: e.target.value, error: '' });
      },
      pass: st.pass,
      pass2: st.pass2,
      setPass: function (e) {
        self.setState({ pass: e.target.value, error: '' });
      },
      setPass2: function (e) {
        self.setState({ pass2: e.target.value, error: '' });
      },
      hasError: !!st.error,
      error: st.error,
      save: async function () {
        if (self._profileSaving || self.state.avatarLoading) return;
        const profile = { name: String(d.name || '').trim() };
        const changingPassword = !isStaticDemo && Boolean(st.pass || st.pass2);
        let error = '';
        if (!profile.name || profile.name.length > 100) error = 'Имя должно содержать от 1 до 100 символов.';
        else if (changingPassword) {
          if (!st.currentPassword) error = 'Введите текущий пароль.';
          else if (st.pass.length < 8 || st.pass.length > 128) error = 'Новый пароль должен содержать от 8 до 128 символов.';
          else if (st.pass !== st.pass2) error = 'Новые пароли не совпадают.';
        }
        if (error) {
          self.setState({ error });
          return;
        }
        const savingOwner = self._spOwner,
          saveToken = {};
        self._profileSaveToken = saveToken;
        self._profileSaving = true;
        self.setState({ saving: true, error: '', toast: '' });
        try {
          if (isStaticDemo) {
            const local = { ...self.state.prof, ...profile, avatar: d.avatar || '' };
            self.spSave('sp-profile', local);
            self.setState({ prof: local });
          } else {
            if (Object.prototype.hasOwnProperty.call(self.state.draft, 'avatar'))
              profile.avatar = self.state.draft.avatar;
            const passwordChange = changingPassword ? { currentPassword: st.currentPassword, newPassword: st.pass } : {};
            const { user } = await authRequest('profile', { ...profile, ...passwordChange, ownerId: savingOwner });
            if (self._spOwner !== savingOwner || self._profileSaveToken !== saveToken) return;
            cacheUser(user);
            window.dispatchEvent(new Event('storage'));
            self.setState({ prof: user });
          }
          self.setState({ edit: false, draft: {}, currentPassword: '', pass: '', pass2: '' });
          self.flash(changingPassword ? 'Пароль изменён' : 'Профиль обновлён');
        } catch (e) {
          if (self._profileSaveToken === saveToken)
            self.setState({ error: e.message || 'Не удалось сохранить профиль. Попробуйте ещё раз.' });
        } finally {
          if (self._profileSaveToken === saveToken) {
            self._profileSaving = false;
            self.setState({ saving: false });
          }
        }
      },
      signOut: function () {
        serverSignOut().catch(() => alert('Не удалось выйти. Проверьте сервер и повторите.'));
      },
      toast: !!st.toast,
      toastText: st.toast,
      wantTabCls: isWant ? 'siteStatOn' : '',
      haveTabCls: isWant ? '' : 'siteStatOn',
      wantSel: isWant ? 'true' : 'false',
      haveSel: isWant ? 'false' : 'true',
      toWant: function () {
        self.setState({ tab: 'want' });
      },
      toHave: function () {
        self.setState({ tab: 'have' });
      },
      wantCount: wantList.length,
      haveCount: haveList.length,
      budgetText:
        budget > 0
          ? 'Примерный бюджет: ' + budget.toLocaleString('ru-RU')
          : 'Укажите цены, чтобы посчитать примерный бюджет',
      haveText: haveList.length
        ? haveList.length + ' ' + plural(haveList.length, ['предмет', 'предмета', 'предметов']) + ' на ваших полках'
        : 'Отмечайте галочкой то, что уже есть',
      shown: shown,
      isEmpty: shown.length === 0,
      emptyTitle: isWant ? 'Здесь пока пусто' : 'Каталог пока пуст',
      emptyText: isWant
        ? 'Нажмите на закладку на карточке статуэтки, чтобы добавить её в «Хочу купить».'
        : 'Нажмите на галочку на карточке статуэтки, чтобы отметить, что она уже есть у вас.',
    };
  }
}
